import { useLocalStorage } from './useLocalStorage';
import type { Coupon } from '@/types';

export function useCoupons() {
  const [coupons, setCoupons] = useLocalStorage<Coupon[]>('vaska-coupons', []);

  const addCoupon = (coupon: Omit<Coupon, 'id' | 'usageCount'>) => {
    const newCoupon: Coupon = {
      ...coupon,
      id: Date.now().toString(),
      usageCount: 0,
    };
    setCoupons([...coupons, newCoupon]);
    return newCoupon;
  };

  const validateCoupon = (code: string): { valid: boolean; coupon?: Coupon; message?: string } => {
    const coupon = coupons.find(c => c.code.toLowerCase() === code.toLowerCase());
    
    if (!coupon) {
      return { valid: false, message: 'Cupón no encontrado' };
    }

    if (!coupon.isActive) {
      return { valid: false, message: 'Cupón inactivo' };
    }

    const now = new Date();
    if (coupon.validFrom && new Date(coupon.validFrom) > now) {
      return { valid: false, message: 'Cupón aún no válido' };
    }

    if (new Date(coupon.validUntil) < now) {
      return { valid: false, message: 'Cupón expirado' };
    }

    if (coupon.usageCount >= coupon.usageLimit) {
      return { valid: false, message: 'Límite de usos alcanzado' };
    }

    return { valid: true, coupon };
  };

  const useCoupon = (code: string) => {
    setCoupons(coupons.map(c => 
      c.code.toLowerCase() === code.toLowerCase() 
        ? { ...c, usageCount: c.usageCount + 1 } 
        : c
    ));
  };

  const deleteCoupon = (id: string) => {
    setCoupons(coupons.filter(c => c.id !== id));
  };

  const toggleCouponStatus = (id: string) => {
    setCoupons(coupons.map(c => 
      c.id === id ? { ...c, isActive: !c.isActive } : c
    ));
  };

  return {
    coupons,
    addCoupon,
    validateCoupon,
    useCoupon,
    deleteCoupon,
    toggleCouponStatus,
  };
}
