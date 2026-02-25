import { useState, useEffect } from 'react';
import { CheeseBackground } from '@/components/CheeseBackground';
import { ProductCardHorizontal } from '@/components/ProductCardHorizontal';
import { Cart } from '@/components/Cart';
import { AdminPanel } from '@/components/AdminPanel';
import { LoyaltyRegistration } from './components/LoyaltyRegistration';
import { PromotionBannerComponent } from './components/PromotionBanner';
import { useProducts } from '@/hooks/useProducts';
import { useCart } from '@/hooks/useCart';
import { useSettings } from '@/hooks/useSettings';
import { useAuth } from '@/hooks/useAuth';
import { usePromotions } from '@/hooks/usePromotions';
import { useDelivery } from '@/hooks/useDelivery';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Crown, Instagram, MapPin, Clock, MessageCircle } from 'lucide-react';

function App() {
  const { products } = useProducts();
  const { cartItems, addToCart, removeFromCart, updateQuantity, clearCart } = useCart();
  const { settings } = useSettings();
  const { isAuthenticated } = useAuth();
  const { getActivePromotion } = usePromotions();
  useDelivery(); // Initialize delivery settings
  const [showAdmin, setShowAdmin] = useState(false);
  const [showLoyalty, setShowLoyalty] = useState(false);

  const activePromotion = getActivePromotion();

  // Filter only visible and in-stock products
  const availableProducts = products.filter(p => p.inStock && p.isVisible !== false);

  // Check URL for loyalty page on mount
  useEffect(() => {
    if (window.location.pathname === '/loyalty') {
      setShowLoyalty(true);
    }
  }, []);

  // Apply selected font family
  useEffect(() => {
    const fontClasses = ['font-montserrat', 'font-poppins', 'font-roboto', 'font-serif', 'font-sans'];
    document.body.classList.remove(...fontClasses);
    
    switch (settings.fontFamily) {
      case 'montserrat':
        document.body.classList.add('font-montserrat');
        break;
      case 'poppins':
        document.body.classList.add('font-poppins');
        break;
      case 'roboto':
        document.body.classList.add('font-roboto');
        break;
      case 'serif':
        document.body.classList.add('font-serif');
        break;
      default:
        document.body.classList.add('font-sans');
    }
  }, [settings.fontFamily]);

  if (showAdmin || isAuthenticated) {
    return <AdminPanel onClose={() => setShowAdmin(false)} />;
  }

  if (showLoyalty) {
    return <LoyaltyRegistration onBack={() => setShowLoyalty(false)} />;
  }

  return (
    <div className="min-h-screen bg-white relative">
      <CheeseBackground />
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <img 
                src={settings.logoUrl || '/logo_vaska_vaca_circular.png'} 
                alt="VASKA"
                className="h-12 w-12 object-contain"
              />
              <div>
                <h1 className="text-xl font-bold tracking-tight">{settings.businessName || 'VASKA BAKING'}</h1>
                <p className="text-xs text-gray-500">{settings.tagline || 'Tartas Vascas'}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Loyalty Card Button - Desktop */}
              <Button 
                variant="outline"
                className="gap-2 hidden sm:flex border-black hover:bg-black hover:text-white transition-colors"
                onClick={() => setShowLoyalty(true)}
              >
                <Crown className="h-4 w-4" style={{ color: '#B8860B' }} />
                <span className="font-semibold">Loyalty Card</span>
              </Button>
              
              {/* Loyalty Card Button - Mobile (Icon only) */}
              <Button 
                variant="outline"
                size="icon"
                className="sm:hidden border-black hover:bg-black hover:text-white transition-colors"
                onClick={() => setShowLoyalty(true)}
                title="Loyalty Card"
              >
                <Crown className="h-5 w-5" style={{ color: '#B8860B' }} />
              </Button>
              
              <Cart 
                items={cartItems}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
                onClear={clearCart}
                whatsappNumber={settings.whatsappNumber}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Encargo Banner */}
      <div className="bg-black text-white py-2 text-center">
        <div className="flex items-center justify-center">
          <span className="text-sm font-medium px-4">
            Trabajamos por encargo: pedidos con 24 horas de anticipación | Solo en Manigordo encontrarás siempre nuestra vasca tradicional de 4".
          </span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge 
            className="mb-4 px-4 py-1 border-black text-black rounded-sm"
            variant="outline"
          >
            Hecho en Panamá
          </Badge>
          <h2 className="text-4xl sm:text-6xl font-bold tracking-tight mb-2">
            {settings.heroTitle || 'VASKA BAKING'}
          </h2>
          <p className="text-lg text-gray-500 mb-8 tracking-widest uppercase">
            {settings.heroSubtitle || 'Tartas Vascas'}
          </p>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            {settings.heroDescription || 'Cremosas por dentro y doradas por fuera, así son nuestras deliciosas tartas de queso'}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              className="gap-2 bg-green-500/80 hover:bg-green-600/80 text-white backdrop-blur-sm"
              onClick={() => window.open(`https://wa.me/${settings.whatsappNumber}`, '_blank')}
            >
              <MessageCircle className="h-5 w-5" />
              Contáctanos
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="gap-2 border-black hover:bg-black hover:text-white"
              onClick={() => window.open(`https://instagram.com/${settings.instagramHandle}`, '_blank')}
            >
              <Instagram className="h-5 w-5" />
              Síguenos
            </Button>
          </div>
        </div>
      </section>

      {/* Promotion Banner - Primero */}
      {activePromotion && (
        <section className="py-8">
          <PromotionBannerComponent promotion={activePromotion} />
        </section>
      )}

      {/* Features Section - Después de banner, más interactivo */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center group cursor-pointer hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-gray-800 transition-colors">
                <Crown className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">{settings.featureLoyaltyTitle || 'Loyalty Card'}</h3>
              <p className="text-gray-600 text-sm">
                {settings.featureLoyaltyText || 'Gift: por la compra de 9 tartas recibe una tarta vasca tradicional de 4" gratis.'}
              </p>
            </div>
            <div className="text-center group cursor-pointer hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-gray-800 transition-colors">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">{settings.featureFreshTitle || 'Horneado Fresco'}</h3>
              <p className="text-gray-600 text-sm">
                {settings.featureFreshText || 'Las tartas son horneadas el día antes su entrega.'}
              </p>
            </div>
            <div className="text-center group cursor-pointer hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-gray-800 transition-colors">
                <MessageCircle className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2">{settings.featureOrderTitle || 'Pedido Fácil'}</h3>
              <p className="text-gray-600 text-sm">
                {settings.featureOrderText || 'Ordena directamente por WhatsApp.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section - Al final */}
      <section id="productos" className="py-12 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-8">Nuestros Productos</h2>
          
          <div className="space-y-6">
            {availableProducts.map((product) => (
              <ProductCardHorizontal 
                key={product.id} 
                product={product} 
                onAddToCart={addToCart}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img 
                  src="/vaska-logo-white.png" 
                  alt="VASKA"
                  className="h-12 w-12 object-contain"
                />
                <h3 className="font-bold text-xl">{settings.businessName || 'VASKA BAKING'}</h3>
              </div>
              <p className="text-gray-400 text-sm">
                {settings.footerText}
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contacto</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Av Omar Torrijos Herrera, Panamá
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Lun - Dom: 4:30 PM - 10:00 PM
                </p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Síguenos</h4>
              <div className="flex gap-4">
                <a 
                  href={`https://instagram.com/${settings.instagramHandle}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Instagram className="h-5 w-5" />
                </a>
                <a 
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              &copy; 2024 {settings.businessName || 'VASKA BAKING'}. {settings.tagline || 'Tartas Vascas'}. Todos los derechos reservados.
            </p>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowAdmin(true)}
              className="text-gray-500 hover:text-white"
            >
              PA
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
