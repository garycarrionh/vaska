import { useLocalStorage } from './useLocalStorage';

// VASKA Location: Centro Comercial Cardenas, Restaurante Manigordo
export const VASKA_LOCATION = {
  lat: 8.98568,
  lng: -79.57534,
  name: 'Centro Comercial Cardenas, Restaurante Manigordo',
  hours: '4:00 PM - 10:00 PM'
};

// Delivery constants
export const FREE_DELIVERY_THRESHOLD = 35; // $35 minimum for free delivery
export const FREE_DELIVERY_MAX_DISTANCE = 15; // km - free delivery only up to 15km
export const MAX_FREE_DELIVERY_DISTANCE = 16; // km - beyond this, delivery is never free
export const PRICE_PER_KM = 0.50; // $0.50 per km

export interface DeliveryZone {
  id: string;
  name: string;
  basePrice: number;
  pricePerKm: number;
  freeDeliveryThreshold: number;
  freeDeliveryMaxDistance: number;
  maxFreeDeliveryDistance: number;
  centerLat: number;
  centerLng: number;
}

export interface DeliveryAddress {
  id: string;
  address: string;
  lat: number;
  lng: number;
  distance: number;
  price: number;
}

const DEFAULT_ZONE: DeliveryZone = {
  id: 'default',
  name: 'Zona de Entrega',
  basePrice: 0,
  pricePerKm: PRICE_PER_KM,
  freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  freeDeliveryMaxDistance: FREE_DELIVERY_MAX_DISTANCE,
  maxFreeDeliveryDistance: MAX_FREE_DELIVERY_DISTANCE,
  centerLat: VASKA_LOCATION.lat,
  centerLng: VASKA_LOCATION.lng,
};

export function useDelivery() {
  const [zone, setZone] = useLocalStorage<DeliveryZone>('vaska-delivery-zone', DEFAULT_ZONE);
  const [savedAddresses, setSavedAddresses] = useLocalStorage<DeliveryAddress[]>('vaska-delivery-addresses', []);

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const calculateDeliveryPrice = (distance: number, orderTotal: number = 0): { price: number; isFree: boolean; reason: string } => {
    // If distance exceeds 16km, delivery is NEVER free
    if (distance > MAX_FREE_DELIVERY_DISTANCE) {
      const price = Math.max(distance * PRICE_PER_KM, 2);
      return {
        price,
        isFree: false,
        reason: `Distancia mayor a ${MAX_FREE_DELIVERY_DISTANCE}km`
      };
    }
    
    // Check if order qualifies for free delivery (min $35 AND within 15km)
    const qualifiesForFree = orderTotal >= FREE_DELIVERY_THRESHOLD && distance <= FREE_DELIVERY_MAX_DISTANCE;
    
    if (qualifiesForFree) {
      return {
        price: 0,
        isFree: true,
        reason: `Pedido mayor a $${FREE_DELIVERY_THRESHOLD} y distancia menor a ${FREE_DELIVERY_MAX_DISTANCE}km`
      };
    }
    
    // Calculate regular delivery price
    const price = Math.max(distance * PRICE_PER_KM, 2); // Minimum $2
    
    if (orderTotal >= FREE_DELIVERY_THRESHOLD && distance > FREE_DELIVERY_MAX_DISTANCE) {
      return {
        price,
        isFree: false,
        reason: `Pedido mayor a $${FREE_DELIVERY_THRESHOLD} pero distancia mayor a ${FREE_DELIVERY_MAX_DISTANCE}km`
      };
    }
    
    return {
      price,
      isFree: false,
      reason: `Pedido menor a $${FREE_DELIVERY_THRESHOLD}`
    };
  };

  const updateZone = (updates: Partial<DeliveryZone>) => {
    setZone({ ...zone, ...updates });
  };

  const saveAddress = (address: Omit<DeliveryAddress, 'id'>): DeliveryAddress => {
    const newAddress: DeliveryAddress = {
      ...address,
      id: Date.now().toString(),
    };
    setSavedAddresses([...savedAddresses, newAddress]);
    return newAddress;
  };

  const deleteAddress = (id: string) => {
    setSavedAddresses(savedAddresses.filter(a => a.id !== id));
  };

  return {
    zone,
    savedAddresses,
    calculateDistance,
    calculateDeliveryPrice,
    updateZone,
    saveAddress,
    deleteAddress,
    vaskaLocation: VASKA_LOCATION,
  };
}
