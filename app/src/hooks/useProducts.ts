import { useLocalStorage } from './useLocalStorage';
import type { Product } from '@/types';

// Productos del menú de VASKA
const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Tarta Vasca Tradicional',
    description: 'Nuestra clásica tarta vasca de queso, horneada a alta temperatura para lograr su exterior caramelizado y su centro cremoso y suave. Sabor intenso a queso, textura sedosa y ese toque tostado que la hace simplemente perfecta. Un clásico que nunca falla.',
    category: 'tradicionales',
    images: ['/product-tradicional-1.jpg', '/product-tradicional-2.jpg'],
    inStock: true,
    isVisible: true,
    sizes: [
      { id: '1-4', size: '4 pulgadas', price: 7.95, servings: '1-2 personas' },
      { id: '1-6', size: '6 pulgadas', price: 20.95, servings: '4-5 personas' },
      { id: '1-8', size: '8 pulgadas', price: 32.95, servings: '8 personas' },
      { id: '1-10', size: '10 pulgadas', price: 49.95, servings: '16 personas' },
    ],
  },
  {
    id: '2',
    name: 'Promocion de Temporada',
    description: '3 Tartas Vascas tradicionales de 4 pulgadas por solo $20.',
    category: 'promociones',
    images: ['/product-promo-1.jpg', '/product-promo-2.jpg'],
    inStock: true,
    isVisible: true,
    sizes: [
      { id: '2-promo', size: '4 pulgadas', price: 20, servings: '3-6 personas' },
    ],
    isSpecial: true,
  },
  {
    id: '3',
    name: 'Vasca Lotus Biscoff',
    description: 'Una combinación adictiva. Base cremosa de tarta vasca fusionada con la suavidad especiada de Lotus Biscoff, coronada con crema y trocitos de galleta caramelizada. Dulce, cremosa y con el balance perfecto entre intensidad y suavidad.',
    category: 'especiales',
    images: ['/product-lotus-1.jpg', '/product-lotus-2.jpg', '/product-lotus-3.jpg'],
    inStock: true,
    isVisible: true,
    sizes: [
      { id: '3-4', size: '4 pulgadas', price: 9.95, servings: '1-2 personas' },
      { id: '3-6', size: '6 pulgadas', price: 24.95, servings: '6 personas' },
      { id: '3-8', size: '8 pulgadas', price: 39.95, servings: '8-10 personas' },
      { id: '3-10', size: '10 pulgadas', price: 59.95, servings: '14-16 personas' },
    ],
  },
  {
    id: '4',
    name: 'Vasca Pistacho',
    description: 'Elegante y diferente. Cremosa tarta vasca infusionada con pistacho natural, de sabor delicado pero profundo. Cada bocado es suave, ligeramente tostado por fuera y con un corazón cremoso que resalta el sabor auténtico del pistacho.',
    category: 'especiales',
    images: ['/product-pistacho-1.jpg', '/product-pistacho-2.jpg'],
    inStock: true,
    isVisible: true,
    sizes: [
      { id: '4-4', size: '4 pulgadas', price: 9.95, servings: '1-2 personas' },
      { id: '4-6', size: '6 pulgadas', price: 24.95, servings: '6 personas' },
      { id: '4-8', size: '8 pulgadas', price: 39.95, servings: '10 personas' },
      { id: '4-10', size: '10 pulgadas', price: 59.95, servings: '16 personas' },
    ],
  },
  {
    id: '5',
    name: 'Vasca Brownie',
    description: 'La mezcla perfecta entre dos mundos. Base intensa de brownie de chocolate húmedo y fudgy, cubierta con una capa cremosa de tarta de queso horneada al estilo vasco. Densa, cremosa y absolutamente irresistible.',
    category: 'especiales',
    images: ['/product-brownie.jpg'],
    inStock: true,
    isVisible: true,
    sizes: [
      { id: '5-brownie', size: '500 gramos', price: 12.95, servings: '2 personas, 500g' },
    ],
  },
  {
    id: '6',
    name: 'Vasca Lemon Blueberry',
    description: 'Fresca y vibrante. La cremosidad clásica de nuestra tarta vasca combinada con el toque cítrico del limón y el contraste dulce-ácido del blueberry. Refrescante, equilibrada y perfecta para quienes aman los sabores frutales.',
    category: 'especiales',
    images: ['/product-lemon-1.jpg'],
    inStock: true,
    isVisible: true,
    sizes: [
      { id: '6-4', size: '4 pulgadas', price: 9.95, servings: '1-2 personas' },
      { id: '6-6', size: '6 pulgadas', price: 24.95, servings: '6 personas' },
      { id: '6-8', size: '8 pulgadas', price: 39.95, servings: '8-10 personas' },
    ],
  },
];

export function useProducts() {
  const [products, setProducts] = useLocalStorage<Product[]>('vaska-products', initialProducts);

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
    };
    setProducts([...products, newProduct]);
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(products.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const updateProductImages = (id: string, images: string[]) => {
    setProducts(products.map(p => p.id === id ? { ...p, images } : p));
  };

  const addProductImage = (id: string, imageUrl: string) => {
    setProducts(products.map(p => {
      if (p.id === id) {
        const newImages = [...p.images, imageUrl].slice(0, 3); // Máximo 3 imágenes
        return { ...p, images: newImages };
      }
      return p;
    }));
  };

  const removeProductImage = (id: string, imageIndex: number) => {
    setProducts(products.map(p => {
      if (p.id === id) {
        const newImages = p.images.filter((_, i) => i !== imageIndex);
        return { ...p, images: newImages };
      }
      return p;
    }));
  };

  const toggleStockStatus = (id: string) => {
    setProducts(products.map(p => p.id === id ? { ...p, inStock: !p.inStock } : p));
  };

  const toggleVisibility = (id: string) => {
    setProducts(products.map(p => p.id === id ? { ...p, isVisible: !p.isVisible } : p));
  };

  const addSize = (productId: string, size: { size: string; price: number; servings: string }) => {
    const newSize = {
      id: `${productId}-${Date.now()}`,
      ...size,
    };
    setProducts(products.map(p => 
      p.id === productId 
        ? { ...p, sizes: [...p.sizes, newSize] } 
        : p
    ));
  };

  const removeSize = (productId: string, sizeId: string) => {
    setProducts(products.map(p => 
      p.id === productId 
        ? { ...p, sizes: p.sizes.filter(s => s.id !== sizeId) } 
        : p
    ));
  };

  return {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    updateProductImages,
    addProductImage,
    removeProductImage,
    toggleStockStatus,
    toggleVisibility,
    addSize,
    removeSize,
  };
}
