import { useState, useEffect, useCallback, useRef } from 'react';

// Custom event for same-tab communication
const SYNC_EVENT_NAME = 'vaska-sync';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);

  // Read from localStorage on mount and set up sync
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const readFromStorage = () => {
      try {
        const item = window.localStorage.getItem(key);
        if (item) {
          setStoredValue(JSON.parse(item));
        }
      } catch (error) {
        console.error('Error reading from localStorage:', error);
      }
    };

    readFromStorage();

    // Setup BroadcastChannel for cross-tab communication
    try {
      broadcastChannelRef.current = new BroadcastChannel(`vaska-${key}`);
      broadcastChannelRef.current.onmessage = (event) => {
        if (event.data) {
          setStoredValue(event.data);
        }
      };
    } catch {
      // BroadcastChannel not supported
    }

    // Listen for custom sync events (same tab)
    const handleSyncEvent = (event: CustomEvent) => {
      if (event.detail?.key === key && event.detail?.value) {
        setStoredValue(event.detail.value);
      }
    };

    // Listen for storage changes from other tabs
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue) {
        try {
          setStoredValue(JSON.parse(event.newValue));
        } catch (error) {
          console.error('Error parsing storage change:', error);
        }
      }
    };

    // Re-read from localStorage when page becomes visible (critical for mobile)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        readFromStorage();
      }
    };

    // Listen for focus events (when user returns to the page)
    const handleFocus = () => {
      readFromStorage();
    };

    window.addEventListener(SYNC_EVENT_NAME as any, handleSyncEvent as any);
    window.addEventListener('storage', handleStorageChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    
    // Periodic sync for mobile (every 2 seconds when visible)
    const syncInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        readFromStorage();
      }
    }, 2000);
    
    return () => {
      window.removeEventListener(SYNC_EVENT_NAME as any, handleSyncEvent as any);
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      clearInterval(syncInterval);
      broadcastChannelRef.current?.close();
    };
  }, [key]);

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        const serialized = JSON.stringify(valueToStore);
        window.localStorage.setItem(key, serialized);
        
        // Broadcast to other tabs via BroadcastChannel
        broadcastChannelRef.current?.postMessage(valueToStore);
        
        // Dispatch custom event for same-tab communication
        window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, {
          detail: { key, value: valueToStore }
        }));
        
        // Dispatch storage event for cross-tab (fallback)
        window.dispatchEvent(new StorageEvent('storage', {
          key,
          newValue: serialized,
          oldValue: JSON.stringify(storedValue),
          storageArea: window.localStorage
        }));
      }
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
}
