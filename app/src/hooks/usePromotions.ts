import { useLocalStorage } from './useLocalStorage';
import type { PromotionBanner } from '@/types';

const BANNER_WIDTH = 1200;
const BANNER_HEIGHT = 200;

export function usePromotions() {
  const [promotions, setPromotions] = useLocalStorage<PromotionBanner[]>('vaska-promotions', []);

  const addPromotion = (imageUrl: string): PromotionBanner => {
    const newPromotion: PromotionBanner = {
      id: Date.now().toString(),
      imageUrl,
      width: BANNER_WIDTH,
      height: BANNER_HEIGHT,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    setPromotions([newPromotion, ...promotions]);
    return newPromotion;
  };

  const updatePromotion = (id: string, updates: Partial<PromotionBanner>) => {
    setPromotions(promotions.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePromotion = (id: string) => {
    setPromotions(promotions.filter(p => p.id !== id));
  };

  const togglePromotionStatus = (id: string) => {
    setPromotions(promotions.map(p => 
      p.id === id ? { ...p, isActive: !p.isActive } : p
    ));
  };

  const getActivePromotion = (): PromotionBanner | undefined => {
    return promotions.find(p => p.isActive);
  };

  return {
    promotions,
    bannerDimensions: { width: BANNER_WIDTH, height: BANNER_HEIGHT },
    addPromotion,
    updatePromotion,
    deletePromotion,
    togglePromotionStatus,
    getActivePromotion,
  };
}
