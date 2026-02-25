import { useState } from 'react';
import { X, Plus, Minus, ShoppingBag, MessageCircle, Store, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCoupons } from '@/hooks/useCoupons';
import type { CartItem } from '@/types';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (productId: string, sizeId: string, quantity: number) => void;
  onRemove: (productId: string, sizeId: string) => void;
  onClear: () => void;
  whatsappNumber: string;
}

export function Cart({ items, onUpdateQuantity, onRemove, onClear, whatsappNumber }: CartProps) {
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; type: 'percentage' | 'fixed' } | null>(null);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const { validateCoupon, useCoupon } = useCoupons();

  const subtotal = items.reduce((total, item) => {
    return total + item.size.price * item.quantity;
  }, 0);

  const discount = appliedCoupon 
    ? appliedCoupon.type === 'percentage' 
      ? subtotal * (appliedCoupon.discount / 100)
      : appliedCoupon.discount
    : 0;

  const total = Math.max(0, subtotal - discount);

  const applyCoupon = () => {
    const result = validateCoupon(couponCode);
    if (result.valid && result.coupon) {
      setAppliedCoupon({
        code: result.coupon.code,
        discount: result.coupon.discount,
        type: result.coupon.discountType,
      });
      setCouponError('');
      useCoupon(couponCode);
    } else {
      setCouponError(result.message || 'Cupón inválido');
      setAppliedCoupon(null);
    }
  };

  const generateWhatsAppLink = () => {
    const itemsText = items.map(item => 
      `- ${item.product.name} (${item.size.size}): $${item.size.price.toFixed(2)} x ${item.quantity}`
    ).join('\n');
    
    const discountText = appliedCoupon ? `\nDescuento (${appliedCoupon.code}): -$${discount.toFixed(2)}` : '';
    const notesText = additionalNotes ? `\nNotas adicionales: ${additionalNotes}` : '';
    const pickupText = '\nRetiro en: Manigordo, Centro Comercial Cardenas';
    
    const message = `¡Hola! Quiero hacer un pedido de VASKA BAKING:\n\n${itemsText}${discountText}${pickupText}${notesText}\n\nTotal: $${total.toFixed(2)}\n\n¿Cómo puedo completar mi pedido?`;
    
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="relative h-12 w-12">
            <ShoppingBag className="h-7 w-7" />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-black text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="w-full sm:max-w-xl flex flex-col overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Tu Carrito ({itemCount})
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 py-4">
            {items.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>Tu carrito está vacío</p>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={`${item.product.id}-${item.size.id}`} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-16 aspect-[2/3] flex-shrink-0">
                      <img 
                        src={item.product.images?.[0] || '/placeholder.png'} 
                        alt={item.product.name}
                        className="w-full h-full object-cover rounded-md"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{item.product.name}</h4>
                      <p className="text-xs text-gray-500">{item.size.size}</p>
                      <p className="text-sm font-semibold">${item.size.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-7 w-7"
                        onClick={() => onUpdateQuantity(item.product.id, item.size.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-7 w-7"
                        onClick={() => onUpdateQuantity(item.product.id, item.size.id, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 text-red-500"
                      onClick={() => onRemove(item.product.id, item.size.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="border-t pt-4 space-y-4">
              {/* Pickup Info - Única opción disponible */}
              <div className="bg-black text-white rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Store className="h-5 w-5" />
                  <span className="font-medium">Retiro en Local</span>
                </div>
                <p className="text-white/80 text-sm">
                  Manigordo, Centro Comercial Cardenas
                </p>
                <p className="text-white/60 text-sm mt-1">
                  Horario: 4:00 PM - 10:00 PM
                </p>
              </div>

              {/* Delivery Info Text */}
              <p className="text-xs text-gray-500 text-center">
                ¿Necesitas delivery? Escríbenos a WhatsApp.
              </p>
              
              {/* Additional Notes */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Datos adicionales (opcional)</Label>
                <textarea
                  placeholder="Ej: Número de casa, edificio, apartamento, referencias..."
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 min-h-[60px] text-sm"
                />
              </div>

              {/* Coupon Section */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="Código de cupón"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1"
                  />
                  <Button variant="outline" onClick={applyCoupon}>
                    Aplicar
                  </Button>
                </div>
                {couponError && <p className="text-xs text-red-500">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-xs text-green-600">
                    Cupón "{appliedCoupon.code}" aplicado: {appliedCoupon.type === 'percentage' ? `${appliedCoupon.discount}%` : `$${appliedCoupon.discount}`} de descuento
                  </p>
                )}
              </div>

              {/* Payment Method - Solo YAPPY */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Método de pago</Label>
                <div className="bg-black text-white rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="h-5 w-5" />
                    <span className="font-medium">YAPPY</span>
                  </div>
                  <p className="text-white/80 text-sm">
                    Búscanos en el directorio como Vaska Baking. Paga únicamente después de que confirmemos tu pedido en whatsapp o requieras añadir delivery.
                  </p>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Descuento:</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-blue-600">
                  <span>Retiro:</span>
                  <span>En local</span>
                </div>
                <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={() => window.open(generateWhatsAppLink(), '_blank')}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Pedir por WhatsApp
                </Button>
                <Button variant="outline" className="w-full" onClick={onClear}>
                  Vaciar carrito
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
