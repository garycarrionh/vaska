import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useProducts } from '@/hooks/useProducts';
import { useUsers } from '@/hooks/useUsers';
import { useCoupons } from '@/hooks/useCoupons';
import { useSettings } from '@/hooks/useSettings';
import { useInvoices } from '@/hooks/useInvoices';
import { usePromotions } from '@/hooks/usePromotions';
import { useDelivery } from '@/hooks/useDelivery';
import type { Product, SizeOption, Invoice } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { LoyaltyCard } from './LoyaltyCard';
import { ImageUpload } from './ImageUpload';
import { generateSalesReportPDF, downloadInvoicePDF } from '@/utils/pdfGenerator';
import { 
  LogOut, 
  Users, 
  ShoppingBag, 
  Tag, 
  Settings, 
  Plus, 
  Trash2, 
  Stamp,
  Receipt,
  DollarSign,
  Calendar,
  Image as ImageIcon,
  Type,
  Palette,
  Truck,
  Download,
  Send,
  Save,
  TrendingUp,
  ChevronLeft
} from 'lucide-react';

interface AdminPanelProps {
  onClose?: () => void;
}

// Invoice Cart Component
function InvoiceCart({ 
  products, 
  onCreateInvoice 
}: { 
  products: Product[]; 
  onCreateInvoice: (invoice: Invoice, whatsappNumber: string) => void;
}) {
  const [cartItems, setCartItems] = useState<{product: Product, size: SizeOption, quantity: number}[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [generatedInvoice, setGeneratedInvoice] = useState<Invoice | null>(null);
  
  // Delivery options for invoice
  const [includeDelivery, setIncludeDelivery] = useState(false);
  const [deliveryPrice, setDeliveryPrice] = useState(0);

  const addToCart = (product: Product, size: SizeOption) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.size.id === size.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id && item.size.id === size.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string, sizeId: string) => {
    setCartItems(prev => prev.filter(item => !(item.product.id === productId && item.size.id === sizeId)));
  };

  const updateQuantity = (productId: string, sizeId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, sizeId);
      return;
    }
    setCartItems(prev => prev.map(item => 
      item.product.id === productId && item.size.id === sizeId
        ? { ...item, quantity }
        : item
    ));
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.size.price * item.quantity), 0);
  const total = subtotal + (includeDelivery ? deliveryPrice : 0);

  const handleGenerateInvoice = () => {
    const items = cartItems.map(item => ({
      productId: item.product.id,
      productName: item.product.name,
      size: item.size.size,
      price: item.size.price,
      quantity: item.quantity,
      total: item.size.price * item.quantity,
    }));

    // Add delivery as an item if included
    if (includeDelivery && deliveryPrice > 0) {
      items.push({
        productId: 'delivery',
        productName: 'Delivery',
        size: 'Servicio',
        price: deliveryPrice,
        quantity: 1,
        total: deliveryPrice,
      });
    }

    const invoice: Invoice = {
      id: Date.now().toString(),
      invoiceNumber: `VSK-${new Date().getFullYear().toString().slice(-2)}${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      customerName,
      customerPhone,
      items,
      subtotal,
      discount: 0,
      total,
      createdAt: new Date().toISOString(),
    };

    setGeneratedInvoice(invoice);
    setShowPdfPreview(true);
  };

  const handleConfirmInvoice = () => {
    if (generatedInvoice) {
      onCreateInvoice(generatedInvoice, whatsappNumber);
      setCartItems([]);
      setCustomerName('');
      setCustomerPhone('');
      setWhatsappNumber('');
      setIncludeDelivery(false);
      setDeliveryPrice(0);
      setShowPdfPreview(false);
      setGeneratedInvoice(null);
    }
  };

  const handleDownloadPDF = () => {
    if (generatedInvoice) {
      downloadInvoicePDF(generatedInvoice);
    }
  };

  const handleSendWhatsApp = () => {
    if (generatedInvoice && whatsappNumber) {
      const message = `¡Hola! Aquí está tu factura de VASKA BAKING:\n\nFactura: ${generatedInvoice.invoiceNumber}\nTotal: $${generatedInvoice.total.toFixed(2)}\n\n¡Gracias por tu compra!`;
      window.open(`https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  return (
    <div className="space-y-6">
      {!showPdfPreview ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Products Selection */}
          <div className="space-y-4">
            <h3 className="font-semibold">Seleccionar Productos</h3>
            <div className="grid grid-cols-1 gap-3 max-h-[500px] overflow-auto">
              {products.filter(p => p.inStock).map((product) => (
                <Card key={product.id} className="p-3">
                  <div className="flex items-center gap-3">
                    <img src={product.images?.[0] || '/placeholder.png'} alt={product.name} className="w-16 h-16 object-cover rounded" />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{product.name}</h4>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {product.sizes.map((size) => (
                          <Button
                            key={size.id}
                            size="sm"
                            variant="outline"
                            className="text-xs h-7"
                            onClick={() => addToCart(product, size)}
                          >
                            {size.size} (${size.price})
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Cart & Invoice */}
          <div className="space-y-4">
            <h3 className="font-semibold">Carrito de Venta</h3>
            
            <div className="space-y-2">
              <Input 
                placeholder="Nombre del cliente"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <Input 
                placeholder="Teléfono del cliente"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            <div className="border rounded-lg p-4 space-y-2 max-h-[300px] overflow-auto">
              {cartItems.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Carrito vacío</p>
              ) : (
                cartItems.map((item) => (
                  <div key={`${item.product.id}-${item.size.id}`} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <div>
                      <p className="font-medium text-sm">{item.product.name}</p>
                      <p className="text-xs text-gray-500">{item.size.size}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.size.id, item.quantity - 1)}>-</Button>
                      <span className="text-sm">{item.quantity}</span>
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateQuantity(item.product.id, item.size.id, item.quantity + 1)}>+</Button>
                      <span className="text-sm font-medium w-16 text-right">${item.size.price * item.quantity}</span>
                      <Button size="icon" variant="ghost" className="h-6 w-6 text-red-500" onClick={() => removeFromCart(item.product.id, item.size.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Delivery Option */}
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="includeDelivery"
                  checked={includeDelivery}
                  onChange={(e) => setIncludeDelivery(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="includeDelivery" className="cursor-pointer">Incluir Delivery</Label>
              </div>
              
              {includeDelivery && (
                <div className="space-y-2">
                  <Label htmlFor="deliveryPrice">Precio del delivery ($)</Label>
                  <Input
                    id="deliveryPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={deliveryPrice}
                    onChange={(e) => setDeliveryPrice(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-2 border-t">
              <span className="font-semibold">Subtotal:</span>
              <span className="text-lg font-medium">${subtotal.toFixed(2)}</span>
            </div>
            
            {includeDelivery && deliveryPrice > 0 && (
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-600">Delivery:</span>
                <span className="text-lg font-medium">${deliveryPrice.toFixed(2)}</span>
              </div>
            )}
            
            <div className="flex justify-between items-center pt-2 border-t border-black">
              <span className="font-bold text-lg">Total:</span>
              <span className="text-2xl font-bold text-black">${total.toFixed(2)}</span>
            </div>

            <Button 
              className="w-full bg-black hover:bg-gray-800"
              disabled={cartItems.length === 0 || !customerName}
              onClick={handleGenerateInvoice}
            >
              <Receipt className="h-4 w-4 mr-2" />
              Generar Factura
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Button variant="outline" size="sm" onClick={() => setShowPdfPreview(false)}>
              <ChevronLeft className="h-4 w-4 mr-1" />
              Volver
            </Button>
            <h3 className="font-semibold">Vista previa de la factura</h3>
          </div>

          <Card className="p-4">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Factura</p>
                  <p className="font-bold">{generatedInvoice?.invoiceNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Total</p>
                  <p className="text-2xl font-bold">${generatedInvoice?.total.toFixed(2)}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <Label>Enviar factura por WhatsApp (opcional)</Label>
                <div className="flex gap-2 mt-2">
                  <Input 
                    placeholder="Número de WhatsApp (ej: 50768048792)"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                  />
                  <Button 
                    variant="outline"
                    onClick={handleSendWhatsApp}
                    disabled={!whatsappNumber}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={handleDownloadPDF}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Descargar PDF
                </Button>
                <Button 
                  className="flex-1 bg-black hover:bg-gray-800"
                  onClick={handleConfirmInvoice}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Guardar Factura
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export function AdminPanel({ onClose }: AdminPanelProps) {
  const { logout, isAuthenticated } = useAuth();
  const { products, addProduct, updateProduct, deleteProduct, toggleStockStatus, toggleVisibility, addSize, removeSize } = useProducts();
  const { addStamp, setStamps, deleteUser, getUserStats, getUsersSortedByName } = useUsers();
  const { coupons, addCoupon, deleteCoupon, toggleCouponStatus } = useCoupons();
  const { settings, updateSettings, updateColors, updateLogo, updateWhatsapp, updateTexts, updateHeader, updateTypography, updateFeatureTexts } = useSettings();
  const { invoices, createInvoice, deleteInvoice, getTotalSales, getTodaySales, getSalesByDateRange } = useInvoices();
  const { promotions, bannerDimensions, addPromotion, deletePromotion, togglePromotionStatus } = usePromotions();
  const { zone, updateZone } = useDelivery();
  
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);
  const { login } = useAuth();
  
  // Forms
  const [newProduct, setNewProduct] = useState({ name: '', description: '', images: [] as string[], category: 'tradicionales', inStock: true, isVisible: true, sizes: [] as SizeOption[] });
  const [newCoupon, setNewCoupon] = useState({ code: '', discount: 10, discountType: 'percentage' as const, validFrom: '', validUntil: '', usageLimit: 100 });
  const [newSize, setNewSize] = useState({ productId: '', size: '', price: 0, servings: '' });
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [editedProduct, setEditedProduct] = useState<Partial<Product>>({});

  // Settings
  const [primaryColor, setPrimaryColor] = useState(settings.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(settings.secondaryColor);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [heroTitle, setHeroTitle] = useState(settings.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.heroSubtitle);
  const [heroDescription, setHeroDescription] = useState(settings.heroDescription);
  const [footerText, setFooterText] = useState(settings.footerText);
  const [businessName, setBusinessName] = useState(settings.businessName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [fontFamily, setFontFamily] = useState(settings.fontFamily);
  const [fontSize, setFontSize] = useState(settings.fontSize);
  const [instagramHandle, setInstagramHandle] = useState(settings.instagramHandle);
  // Feature texts
  const [featureLoyaltyTitle, setFeatureLoyaltyTitle] = useState(settings.featureLoyaltyTitle);
  const [featureLoyaltyText, setFeatureLoyaltyText] = useState(settings.featureLoyaltyText);
  const [featureFreshTitle, setFeatureFreshTitle] = useState(settings.featureFreshTitle);
  const [featureFreshText, setFeatureFreshText] = useState(settings.featureFreshText);
  const [featureOrderTitle, setFeatureOrderTitle] = useState(settings.featureOrderTitle);
  const [featureOrderText, setFeatureOrderText] = useState(settings.featureOrderText);

  // Delivery settings
  const [pricePerKm, setPricePerKm] = useState(zone.pricePerKm);
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(zone.freeDeliveryThreshold);

  // Sales reports
  const [reportPeriod, setReportPeriod] = useState<'week' | 'month'>('week');

  useEffect(() => {
    if (isAuthenticated) {
      setPrimaryColor(settings.primaryColor);
      setSecondaryColor(settings.secondaryColor);
      setWhatsappNumber(settings.whatsappNumber);
      setHeroTitle(settings.heroTitle);
      setHeroSubtitle(settings.heroSubtitle);
      setHeroDescription(settings.heroDescription);
      setFooterText(settings.footerText);
      setBusinessName(settings.businessName);
      setTagline(settings.tagline);
      setFontFamily(settings.fontFamily);
      setFontSize(settings.fontSize);
      setInstagramHandle(settings.instagramHandle);
      setFeatureLoyaltyTitle(settings.featureLoyaltyTitle);
      setFeatureLoyaltyText(settings.featureLoyaltyText);
      setFeatureFreshTitle(settings.featureFreshTitle);
      setFeatureFreshText(settings.featureFreshText);
      setFeatureOrderTitle(settings.featureOrderTitle);
      setFeatureOrderText(settings.featureOrderText);
    }
  }, [settings, isAuthenticated]);

  const handleLogout = () => {
    logout();
    if (onClose) {
      onClose();
    }
    window.location.href = '/';
  };

  const handleSaveSettings = () => {
    updateColors(primaryColor, secondaryColor, '#000000');
    updateWhatsapp(whatsappNumber);
    updateTexts(heroTitle, heroSubtitle, heroDescription, footerText);
    updateHeader(businessName, tagline);
    updateTypography(fontFamily, fontSize);
    updateSettings({ instagramHandle });
    updateFeatureTexts(featureLoyaltyTitle, featureLoyaltyText, featureFreshTitle, featureFreshText, featureOrderTitle, featureOrderText);
    
    // Sync with BroadcastChannel for better cross-tab communication
    try {
      const bc = new BroadcastChannel('vaska-settings');
      bc.postMessage({
        primaryColor, secondaryColor, accentColor: '#000000',
        whatsappNumber, heroTitle, heroSubtitle, heroDescription, footerText,
        businessName, tagline, fontFamily, fontSize, instagramHandle,
        featureLoyaltyTitle, featureLoyaltyText, featureFreshTitle, featureFreshText,
        featureOrderTitle, featureOrderText
      });
      bc.close();
    } catch {
      // BroadcastChannel not supported
    }
    
    alert('✓ Configuración guardada correctamente. Los cambios se reflejarán al volver a la página principal.');
  };

  const handleSaveDelivery = () => {
    updateZone({
      pricePerKm,
      freeDeliveryThreshold,
    });
    alert('Configuración de envíos guardada correctamente');
  };

  const handleAddCoupon = () => {
    addCoupon({ ...newCoupon, isActive: true });
    setNewCoupon({ code: '', discount: 10, discountType: 'percentage', validFrom: '', validUntil: '', usageLimit: 100 });
  };

  const handleAddPromotion = (imageUrl: string) => {
    addPromotion(imageUrl);
  };

  const handleCreateInvoice = (invoice: Invoice, _whatsappNumber: string) => {
    createInvoice(
      invoice.customerName,
      invoice.customerPhone,
      invoice.items,
      invoice.subtotal,
      invoice.discount,
      invoice.total,
      undefined,
      ''
    );
  };

  const handleGenerateSalesReport = () => {
    const now = new Date();
    let startDate: Date;
    let title: string;
    let period: string;

    if (reportPeriod === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      title = 'Reporte Semanal de Ventas';
      period = `Del ${startDate.toLocaleDateString('es-ES')} al ${now.toLocaleDateString('es-ES')}`;
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      title = 'Reporte Mensual de Ventas';
      period = `${now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}`;
    }

    const sales = getSalesByDateRange(startDate, now);
    const reportInvoices = invoices
      .filter(inv => new Date(inv.createdAt) >= startDate && new Date(inv.createdAt) <= now)
      .map(inv => ({
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.customerName,
        total: inv.total,
        date: new Date(inv.createdAt).toLocaleDateString('es-ES'),
      }));

    const doc = generateSalesReportPDF(title, period, sales, reportInvoices);
    doc.save(`reporte-${reportPeriod}-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handleSaveProduct = (productId: string) => {
    // Get current product data
    const currentProduct = products.find(p => p.id === productId);
    if (!currentProduct) return;

    // Merge edited product with current product data
    const updatedProduct = { 
      ...currentProduct, 
      ...editedProduct,
      // Ensure images are properly merged
      images: editedProduct.images || currentProduct.images || []
    };

    updateProduct(productId, updatedProduct);
    setEditingProduct(null);
    setEditedProduct({});
    alert('✓ Producto guardado correctamente');
  };

  if (!isAuthenticated && !loginSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Panel de Administrador</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded text-sm">
                {loginError}
              </div>
            )}
            <Input
              placeholder="Usuario"
              value={loginData.username}
              onChange={(e) => {
                setLoginData({ ...loginData, username: e.target.value });
                setLoginError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const result = login(loginData.username, loginData.password);
                  if (result) {
                    setLoginSuccess(true);
                  } else {
                    setLoginError('Usuario o contraseña incorrectos');
                  }
                }
              }}
            />
            <Input
              type="password"
              placeholder="Contraseña"
              value={loginData.password}
              onChange={(e) => {
                setLoginData({ ...loginData, password: e.target.value });
                setLoginError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const result = login(loginData.username, loginData.password);
                  if (result) {
                    setLoginSuccess(true);
                  } else {
                    setLoginError('Usuario o contraseña incorrectos');
                  }
                }
              }}
            />
            <Button 
              className="w-full bg-black hover:bg-gray-800" 
              onClick={() => {
                const result = login(loginData.username, loginData.password);
                if (result) {
                  setLoginSuccess(true);
                } else {
                  setLoginError('Usuario o contraseña incorrectos');
                }
              }}
            >
              Iniciar Sesión
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const userStats = getUserStats();
  const totalSales = getTotalSales();
  const todaySales = getTodaySales();

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-6 w-6" />
          <h1 className="text-xl font-bold">VASKA Admin</h1>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Cerrar Sesión
        </Button>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <Tabs defaultValue="invoices" className="space-y-6">
          <TabsList className="grid grid-cols-8 w-full">
            <TabsTrigger value="invoices">
              <Receipt className="h-4 w-4 mr-1" />
              Facturación
            </TabsTrigger>
            <TabsTrigger value="products">
              <ShoppingBag className="h-4 w-4 mr-1" />
              Productos
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-1" />
              Usuarios
            </TabsTrigger>
            <TabsTrigger value="coupons">
              <Tag className="h-4 w-4 mr-1" />
              Cupones
            </TabsTrigger>
            <TabsTrigger value="promotions">
              <ImageIcon className="h-4 w-4 mr-1" />
              Promos
            </TabsTrigger>
            <TabsTrigger value="delivery">
              <Truck className="h-4 w-4 mr-1" />
              Envíos
            </TabsTrigger>
            <TabsTrigger value="reports">
              <TrendingUp className="h-4 w-4 mr-1" />
              Reportes
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="h-4 w-4 mr-1" />
              Config
            </TabsTrigger>
          </TabsList>

          {/* Invoices Tab */}
          <TabsContent value="invoices" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ventas Totales</p>
                    <p className="text-2xl font-bold">${totalSales.toFixed(2)}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ventas Hoy</p>
                    <p className="text-2xl font-bold">${todaySales.toFixed(2)}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center">
                    <Receipt className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Facturas</p>
                    <p className="text-2xl font-bold">{invoices.length}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <InvoiceCart products={products} onCreateInvoice={handleCreateInvoice} />

            {/* Invoices List */}
            <div className="mt-8">
              <h3 className="font-semibold mb-4">Historial de Facturas</h3>
              <div className="space-y-2">
                {invoices.map((invoice) => (
                  <Card key={invoice.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{invoice.invoiceNumber}</p>
                          <p className="text-sm text-gray-500">{invoice.customerName}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(invoice.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right flex items-center gap-4">
                          <div>
                            <p className="text-xl font-bold text-black">
                              ${invoice.total.toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-500">{invoice.items.length} items</p>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => downloadInvoicePDF(invoice)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-500"
                            onClick={() => deleteInvoice(invoice.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-2xl font-bold">Gestión de Productos</h2>
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={() => {
                    window.location.href = '/';
                  }}
                >
                  ← Volver a la página
                </Button>
                <Button 
                  onClick={() => {
                    // Sync with BroadcastChannel for better cross-tab communication
                    try {
                      const bc = new BroadcastChannel('vaska-products');
                      bc.postMessage(products);
                      bc.close();
                    } catch {
                      // BroadcastChannel not supported
                    }
                    // Also trigger storage event as fallback
                    window.dispatchEvent(new StorageEvent('storage', {
                      key: 'vaska-products',
                      newValue: JSON.stringify(products)
                    }));
                    alert('✓ Cambios guardados correctamente. Los cambios se reflejarán al volver a la página principal.');
                  }}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Guardar todos los cambios
                </Button>
              </div>
            </div>
            
            {/* Add Product Form */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4">Nuevo Producto</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    placeholder="Nombre"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  />
                  <Input 
                    placeholder="Descripción"
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  />
                  <div className="md:col-span-2">
                    <ImageUpload 
                      onImageUpload={(url) => setNewProduct({ ...newProduct, images: [...(newProduct.images || []), url].slice(0, 3) })}
                      onImagesUpload={(images) => setNewProduct({ ...newProduct, images })}
                      currentImages={newProduct.images || []}
                      label="Subir imágenes del producto (máx. 3)"
                      maxImages={3}
                      aspectRatio="2:3"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button 
                      onClick={() => {
                        if (!newProduct.name) {
                          alert('Por favor ingresa un nombre para el producto');
                          return;
                        }
                        addProduct(newProduct);
                        setNewProduct({ name: '', description: '', images: [], category: 'tradicionales', inStock: true, isVisible: true, sizes: [] });
                        alert('✓ Producto agregado correctamente');
                      }}
                      disabled={!newProduct.name}
                      className="bg-black hover:bg-gray-800"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Producto
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Products List */}
            <div className="grid grid-cols-1 gap-4">
              {products.map((product) => (
                <Card key={product.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="flex gap-2">
                        {product.images?.map((img, idx) => (
                          <img 
                            key={idx}
                            src={img} 
                            alt={`${product.name} ${idx + 1}`}
                            className="w-20 h-30 object-cover rounded-lg"
                            style={{ aspectRatio: '2/3' }}
                          />
                        ))}
                      </div>
                      <div className="flex-1">
                        {editingProduct === product.id ? (
                          <div className="space-y-3">
                            <Input 
                              value={editedProduct.name || product.name}
                              onChange={(e) => setEditedProduct({ ...editedProduct, name: e.target.value })}
                              placeholder="Nombre"
                            />
                            <Input 
                              value={editedProduct.description || product.description}
                              onChange={(e) => setEditedProduct({ ...editedProduct, description: e.target.value })}
                              placeholder="Descripción"
                            />
                            <ImageUpload 
                              currentImages={editedProduct.images || []}
                              onImageUpload={(url) => {
                                const currentImages = editedProduct.images || [];
                                setEditedProduct({ 
                                  ...editedProduct, 
                                  images: [...currentImages, url].slice(0, 3) 
                                });
                              }}
                              onImagesUpload={(images) => setEditedProduct({ ...editedProduct, images })}
                              label="Agregar/eliminar imágenes (máx. 3)"
                              maxImages={3}
                              aspectRatio="2:3"
                            />
                            <div className="flex gap-2">
                              <Button 
                                size="sm"
                                onClick={() => handleSaveProduct(product.id)}
                                className="bg-black hover:bg-gray-800"
                              >
                                <Save className="h-4 w-4 mr-1" />
                                Guardar
                              </Button>
                              <Button 
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingProduct(null);
                                  setEditedProduct({});
                                }}
                              >
                                Cancelar
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold">{product.name}</h3>
                                <p className="text-sm text-gray-600">{product.description}</p>
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2">
                                  <Switch 
                                    checked={product.inStock}
                                    onCheckedChange={() => toggleStockStatus(product.id)}
                                  />
                                  <span className="text-sm">{product.inStock ? 'En stock' : 'Sin stock'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Switch 
                                    checked={product.isVisible !== false}
                                    onCheckedChange={() => toggleVisibility(product.id)}
                                  />
                                  <span className="text-sm">{product.isVisible !== false ? 'Visible' : 'Oculto'}</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Sizes */}
                            <div className="mt-3">
                              <p className="text-sm font-medium mb-2">Tamaños:</p>
                              <div className="flex flex-wrap gap-2">
                                {product.sizes.map((size) => (
                                  <Badge key={size.id} variant="outline" className="flex items-center gap-2">
                                    {size.size} - ${size.price}
                                    <button 
                                      onClick={() => removeSize(product.id, size.id)}
                                      className="text-red-500 hover:text-red-700"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* Add Size */}
                            <div className="flex gap-2 mt-3">
                              <Input 
                                placeholder="Tamaño"
                                className="w-32"
                                onChange={(e) => setNewSize({ ...newSize, productId: product.id, size: e.target.value })}
                              />
                              <Input 
                                type="number"
                                placeholder="Precio"
                                className="w-24"
                                onChange={(e) => setNewSize({ ...newSize, price: parseFloat(e.target.value) })}
                              />
                              <Input 
                                placeholder="Porciones"
                                className="w-32"
                                onChange={(e) => setNewSize({ ...newSize, servings: e.target.value })}
                              />
                              <Button 
                                size="sm"
                                onClick={() => {
                                  if (newSize.productId === product.id) {
                                    addSize(product.id, { size: newSize.size, price: newSize.price, servings: newSize.servings });
                                  }
                                }}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 mt-3">
                              <Button 
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingProduct(product.id);
                                  // Initialize editedProduct with current product data
                                  setEditedProduct({
                                    name: product.name,
                                    description: product.description,
                                    images: [...(product.images || [])]
                                  });
                                }}
                              >
                                <Palette className="h-4 w-4 mr-1" />
                                Editar
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => deleteProduct(product.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Eliminar
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Loyalty Cards</h2>
              <div className="flex gap-4 text-sm">
                <Badge variant="secondary">Total: {userStats.totalUsers}</Badge>
                <Badge className="bg-black">Con tarta gratis: {userStats.usersWithFreeCake}</Badge>
              </div>
            </div>
            
            {/* Sort Options */}
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {}}
              >
                Ordenar por Nombre
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {}}
              >
                Ordenar por Fecha
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getUsersSortedByName().map((user) => (
                <div key={user.id}>
                  <p className="font-semibold text-center mb-2">{user.name}</p>
                  <LoyaltyCard user={user} />
                  <div className="flex gap-2 mt-3 justify-center">
                    <Button 
                      size="sm" 
                      className="bg-black hover:bg-gray-800"
                      onClick={() => addStamp(user.id)}
                    >
                      <Stamp className="h-4 w-4 mr-1" />
                      + Sello
                    </Button>
                    <Input 
                      type="number" 
                      placeholder="Set"
                      className="w-20"
                      onChange={(e) => setStamps(user.id, parseInt(e.target.value) || 0)}
                    />
                    <Button 
                      variant="destructive" 
                      size="icon"
                      onClick={() => deleteUser(user.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Coupons Tab */}
          <TabsContent value="coupons" className="space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Cupones</h2>
            
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4">Nuevo Cupón</h3>
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                  <Input 
                    placeholder="Código"
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                  />
                  <Input 
                    type="number"
                    placeholder="Descuento"
                    value={newCoupon.discount}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discount: parseInt(e.target.value) })}
                  />
                  <select 
                    className="border rounded-md px-3"
                    value={newCoupon.discountType}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as any })}
                  >
                    <option value="percentage">Porcentaje (%)</option>
                    <option value="fixed">Fijo ($)</option>
                  </select>
                  <Input 
                    type="date"
                    placeholder="Válido desde"
                    value={newCoupon.validFrom}
                    onChange={(e) => setNewCoupon({ ...newCoupon, validFrom: e.target.value })}
                  />
                  <Input 
                    type="date"
                    placeholder="Válido hasta"
                    value={newCoupon.validUntil}
                    onChange={(e) => setNewCoupon({ ...newCoupon, validUntil: e.target.value })}
                  />
                  <Button onClick={handleAddCoupon} className="bg-black hover:bg-gray-800">
                    <Plus className="h-4 w-4 mr-2" />
                    Crear
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.map((coupon) => (
                <Card key={coupon.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg">{coupon.code}</h3>
                        <p className="text-sm text-gray-600">
                          {coupon.discountType === 'percentage' 
                            ? `${coupon.discount}%` 
                            : `$${coupon.discount}`} de descuento
                        </p>
                      </div>
                      <Switch 
                        checked={coupon.isActive}
                        onCheckedChange={() => toggleCouponStatus(coupon.id)}
                      />
                    </div>
                    <div className="mt-3 text-sm text-gray-600">
                      <p>Válido desde: {coupon.validFrom ? new Date(coupon.validFrom).toLocaleDateString() : 'N/A'}</p>
                      <p>Válido hasta: {new Date(coupon.validUntil).toLocaleDateString()}</p>
                      <p>Usos: {coupon.usageCount}/{coupon.usageLimit}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full mt-2 text-red-500"
                      onClick={() => deleteCoupon(coupon.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Eliminar
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Promotions Tab */}
          <TabsContent value="promotions" className="space-y-4">
            <h2 className="text-2xl font-bold">Banner de Promociones</h2>
            
            <Card>
              <CardContent className="p-4">
                <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 mb-4">
                  <p className="text-sm text-gray-800">
                    <strong>Dimensiones recomendadas:</strong> {bannerDimensions.width}px x {bannerDimensions.height}px
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Formato horizontal, ancho completo de la página
                  </p>
                </div>
                
                <ImageUpload 
                  onImageUpload={handleAddPromotion}
                  label="Subir imagen del banner de promoción"
                />
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-4">
              {promotions.map((promo) => (
                <Card key={promo.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <img 
                        src={promo.imageUrl} 
                        alt="Promoción"
                        className="h-24 w-auto object-contain rounded"
                      />
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">
                          Dimensiones: {promo.width}px x {promo.height}px
                        </p>
                        <p className="text-xs text-gray-400">
                          Subido: {new Date(promo.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch 
                          checked={promo.isActive}
                          onCheckedChange={() => togglePromotionStatus(promo.id)}
                        />
                        <Button 
                          variant="destructive" 
                          size="icon"
                          onClick={() => deletePromotion(promo.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Delivery Tab */}
          <TabsContent value="delivery" className="space-y-4">
            <h2 className="text-2xl font-bold">Configuración de Envíos</h2>
            
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Precio por kilómetro ($)</Label>
                    <Input 
                      type="number"
                      step="0.01"
                      value={pricePerKm}
                      onChange={(e) => setPricePerKm(parseFloat(e.target.value))}
                    />
                    <p className="text-xs text-gray-500">
                      Precio actual: ${pricePerKm.toFixed(2)} por km
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Envío gratis a partir de ($)</Label>
                    <Input 
                      type="number"
                      value={freeDeliveryThreshold}
                      onChange={(e) => setFreeDeliveryThreshold(parseFloat(e.target.value))}
                    />
                    <p className="text-xs text-gray-500">
                      Delivery gratis en compras mayores a ${freeDeliveryThreshold}
                    </p>
                  </div>
                </div>
                
                <Button onClick={handleSaveDelivery} className="bg-black hover:bg-gray-800">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar Configuración de Envíos
                </Button>
              </CardContent>
            </Card>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 font-medium">
                🚚 Delivery gratis a partir de ${freeDeliveryThreshold}
              </p>
              <p className="text-green-600 text-sm mt-1">
                Precio del envío: ${pricePerKm.toFixed(2)} por kilómetro
              </p>
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <h2 className="text-2xl font-bold">Reportes de Ventas</h2>
            
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="flex gap-4">
                  <Button 
                    variant={reportPeriod === 'week' ? 'default' : 'outline'}
                    onClick={() => setReportPeriod('week')}
                    className={reportPeriod === 'week' ? 'bg-black' : ''}
                  >
                    Semanal
                  </Button>
                  <Button 
                    variant={reportPeriod === 'month' ? 'default' : 'outline'}
                    onClick={() => setReportPeriod('month')}
                    className={reportPeriod === 'month' ? 'bg-black' : ''}
                  >
                    Mensual
                  </Button>
                </div>
                
                <Button onClick={handleGenerateSalesReport} className="bg-black hover:bg-gray-800">
                  <Download className="h-4 w-4 mr-2" />
                  Descargar Reporte en PDF
                </Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Ventas esta semana</p>
                  <p className="text-2xl font-bold">
                    ${getSalesByDateRange(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), new Date()).toFixed(2)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500">Ventas este mes</p>
                  <p className="text-2xl font-bold">
                    ${getSalesByDateRange(new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()).toFixed(2)}
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-2xl font-bold">Configuración</h2>
              <Button 
                variant="outline"
                onClick={() => {
                  window.location.href = '/';
                }}
              >
                ← Volver a la página
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Colors */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Palette className="h-4 w-4" />
                    Colores
                  </h3>
                  <div className="space-y-2">
                    <Label>Color Principal</Label>
                    <div className="flex gap-2">
                      <Input 
                        type="color" 
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-16"
                      />
                      <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Color Secundario</Label>
                    <div className="flex gap-2">
                      <Input 
                        type="color" 
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        className="w-16"
                      />
                      <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Typography */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Type className="h-4 w-4" />
                    Tipografía
                  </h3>
                  <div className="space-y-2">
                    <Label>Fuente</Label>
                    <select 
                      className="w-full border rounded-md px-3 py-2"
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value as any)}
                    >
                      <option value="serif">Serif (Elegante)</option>
                      <option value="sans">Sans-serif (Moderna)</option>
                      <option value="bobby">Bobby Jones (Estilo VASKA)</option>
                      <option value="bobby-soft">Bobby Jones Soft</option>
                      <option value="montserrat">Montserrat (Negrita)</option>
                      <option value="poppins">Poppins (Negrita)</option>
                      <option value="roboto">Roboto (Negrita)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tamaño de letra</Label>
                    <select 
                      className="w-full border rounded-md px-3 py-2"
                      value={fontSize}
                      onChange={(e) => setFontSize(e.target.value as 'small' | 'medium' | 'large')}
                    >
                      <option value="small">Pequeño</option>
                      <option value="medium">Mediano</option>
                      <option value="large">Grande</option>
                    </select>
                  </div>
                </CardContent>
              </Card>

              {/* Header Texts */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Type className="h-4 w-4" />
                    Textos del Encabezado
                  </h3>
                  <div className="space-y-2">
                    <Label>Nombre del Negocio</Label>
                    <Input 
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="VASKA BAKING"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tagline</Label>
                    <Input 
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="Tartas Vascas"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Hero Texts */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Type className="h-4 w-4" />
                    Textos de la Página Principal
                  </h3>
                  <div className="space-y-2">
                    <Label>Título Principal (Hero)</Label>
                    <Input 
                      value={heroTitle}
                      onChange={(e) => setHeroTitle(e.target.value)}
                      placeholder="VASKA BAKING"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Subtítulo (Hero)</Label>
                    <Input 
                      value={heroSubtitle}
                      onChange={(e) => setHeroSubtitle(e.target.value)}
                      placeholder="Tartas Vascas"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Descripción (Hero)</Label>
                    <textarea 
                      value={heroDescription}
                      onChange={(e) => setHeroDescription(e.target.value)}
                      placeholder="Cremosa por dentro, dorada por fuera..."
                      className="w-full border rounded-md px-3 py-2 min-h-[80px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Texto del Footer</Label>
                    <Input 
                      value={footerText}
                      onChange={(e) => setFooterText(e.target.value)}
                      placeholder="Tartas Vascas artesanales..."
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Logo */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <ImageIcon className="h-4 w-4" />
                    Logo
                  </h3>
                  <div className="space-y-2">
                    <Label>Logo del sitio</Label>
                    <ImageUpload 
                      onImageUpload={(url) => updateLogo(url)}
                      currentImages={settings.logoUrl ? [settings.logoUrl] : []}
                      label="Subir logo"
                      maxImages={1}
                      aspectRatio="1:1"
                    />
                    <p className="text-xs text-gray-500">
                      Este logo se usará en el encabezado y footer de la página
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Contact */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold">Contacto</h3>
                  <div className="space-y-2">
                    <Label>Número de WhatsApp</Label>
                    <Input 
                      placeholder="50768048792"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Instagram</Label>
                    <Input 
                      placeholder="vaskabaking"
                      value={instagramHandle}
                      onChange={(e) => setInstagramHandle(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Feature Texts */}
              <Card className="md:col-span-2">
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Type className="h-4 w-4" />
                    Textos de las Franjas (Features)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Loyalty */}
                    <div className="space-y-2">
                      <Label className="font-medium">Loyalty Card</Label>
                      <Input 
                        value={featureLoyaltyTitle}
                        onChange={(e) => setFeatureLoyaltyTitle(e.target.value)}
                        placeholder="Título"
                      />
                      <textarea 
                        value={featureLoyaltyText}
                        onChange={(e) => setFeatureLoyaltyText(e.target.value)}
                        placeholder="Descripción"
                        className="w-full border rounded-md px-3 py-2 min-h-[60px] text-sm"
                      />
                    </div>
                    {/* Fresh */}
                    <div className="space-y-2">
                      <Label className="font-medium">Horneado Fresco</Label>
                      <Input 
                        value={featureFreshTitle}
                        onChange={(e) => setFeatureFreshTitle(e.target.value)}
                        placeholder="Título"
                      />
                      <textarea 
                        value={featureFreshText}
                        onChange={(e) => setFeatureFreshText(e.target.value)}
                        placeholder="Descripción"
                        className="w-full border rounded-md px-3 py-2 min-h-[60px] text-sm"
                      />
                    </div>
                    {/* Order */}
                    <div className="space-y-2">
                      <Label className="font-medium">Pedido Fácil</Label>
                      <Input 
                        value={featureOrderTitle}
                        onChange={(e) => setFeatureOrderTitle(e.target.value)}
                        placeholder="Título"
                      />
                      <textarea 
                        value={featureOrderText}
                        onChange={(e) => setFeatureOrderText(e.target.value)}
                        placeholder="Descripción"
                        className="w-full border rounded-md px-3 py-2 min-h-[60px] text-sm"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Button onClick={handleSaveSettings} className="w-full bg-black hover:bg-gray-800">
              <Save className="h-4 w-4 mr-2" />
              Guardar Todas las Configuraciones
            </Button>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
