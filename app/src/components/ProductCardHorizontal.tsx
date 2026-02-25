import { useState } from 'react';
import type { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Minus, Check, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface ProductCardHorizontalProps {
  product: Product;
  onAddToCart: (product: Product, size: any, quantity: number) => void;
}

export function ProductCardHorizontal({ product, onAddToCart }: ProductCardHorizontalProps) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleAddToCart = () => {
    onAddToCart(product, selectedSize, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  if (!product.inStock) {
    return null;
  }

  const currentImage = product.images?.[currentImageIndex] || product.images?.[0] || '/placeholder.png';

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200">
      <div className="flex flex-col md:flex-row">
        {/* Image - Formato 2:3 vertical */}
        <div className="md:w-1/3 relative">
          <div className="aspect-[2/3] relative">
            <img
              src={currentImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.isSpecial && (
              <Badge className="absolute top-3 left-3 bg-black text-white">
                Especial
              </Badge>
            )}
            
            {/* Image Navigation */}
            {product.images?.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                  {product.images?.map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${i === currentImageIndex ? 'bg-white' : 'bg-white/50'}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="md:w-2/3 p-5">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xl font-bold text-gray-900">{product.name}</h3>
            <span className="text-2xl font-bold text-black">
              ${selectedSize.price.toFixed(2)}
            </span>
          </div>

          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {product.description}
          </p>

          {/* Size Selection */}
          <div className="mb-4">
            <label className="text-xs font-medium text-gray-500 mb-2 block">
              Selecciona tamaño:
            </label>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size.id}
                  onClick={() => setSelectedSize(size)}
                  className={`
                    px-3 py-1.5 text-sm rounded-lg border-2 transition-all
                    ${selectedSize.id === size.id
                      ? 'border-black bg-black text-white'
                      : 'border-gray-200 text-gray-700 hover:border-gray-400'
                    }
                  `}
                >
                  {size.size}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">{selectedSize.servings}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Quantity */}
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center font-medium">{quantity}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Add to Cart */}
            <Dialog>
              <DialogTrigger asChild>
                <Button className="flex-1 bg-black hover:bg-gray-800">
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Agregar al carrito
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{product.name}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  {/* Image Carousel in Modal */}
                  <div className="aspect-[2/3] max-h-64 relative rounded-lg overflow-hidden">
                    <img
                      src={currentImage}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    {product.images?.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          onClick={nextImage}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                  <p className="text-gray-600">{product.description}</p>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Selecciona tamaño:</label>
                    <div className="grid grid-cols-2 gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size.id}
                          onClick={() => setSelectedSize(size)}
                          className={`
                            p-3 text-left rounded-lg border-2 transition-all
                            ${selectedSize.id === size.id
                              ? 'border-black bg-black text-white'
                              : 'border-gray-200 text-gray-700 hover:border-gray-400'
                            }
                          `}
                        >
                          <div className="font-medium">{size.size}</div>
                          <div className="text-sm opacity-80">{size.servings}</div>
                          <div className="font-bold mt-1">${size.price}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-10 text-center font-medium text-lg">{quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10"
                        onClick={() => setQuantity(quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button 
                      className="flex-1 h-12 text-lg bg-black hover:bg-gray-800"
                      onClick={handleAddToCart}
                    >
                      {added ? (
                        <>
                          <Check className="h-5 w-5 mr-2" />
                          Agregado
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-5 w-5 mr-2" />
                          Agregar - ${selectedSize.price * quantity}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  );
}
