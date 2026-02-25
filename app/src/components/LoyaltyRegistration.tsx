import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useUsers } from '@/hooks/useUsers';
import { useUserAuth } from '@/hooks/useUserAuth';
import { LoyaltyCard } from './LoyaltyCard';
import { Crown, Gift, Star, CheckCircle, ArrowLeft, LogIn, UserPlus } from 'lucide-react';

interface LoyaltyRegistrationProps {
  onBack?: () => void;
}

export function LoyaltyRegistration({ onBack }: LoyaltyRegistrationProps) {
  const { users, addUser } = useUsers();
  const { currentUser, login, logout, isLoggedIn, updateCurrentUser } = useUserAuth();
  const [mode, setMode] = useState<'select' | 'login' | 'register' | 'success' | 'card'>('select');
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [loginPhone, setLoginPhone] = useState('');
  const [error, setError] = useState('');

  // Update current user when users change (for stamps update)
  useEffect(() => {
    updateCurrentUser(users);
  }, [users]);

  const handleLogin = () => {
    setError('');
    const result = login(loginPhone, users);
    
    if (result.success) {
      setMode('card');
    } else {
      setError(result.message || 'Error al iniciar sesión');
    }
  };

  const handleRegister = () => {
    setError('');
    const existingUser = users.find(u => u.phone === formData.phone);
    
    if (existingUser) {
      setError('Este número ya está registrado. Por favor inicia sesión.');
      return;
    }

    const newUser = addUser({
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
    });
    
    // Auto login after register
    login(formData.phone, [...users, newUser]);
    setMode('success');
  };

  const handleViewCard = () => {
    setMode('card');
  };

  const handleBackToHome = () => {
    if (onBack) {
      onBack();
    } else {
      window.location.href = '/';
    }
  };

  const handleLogout = () => {
    logout();
    setMode('select');
    setFormData({ name: '', phone: '', email: '' });
    setLoginPhone('');
  };

  // If already logged in, show card directly
  if (isLoggedIn && currentUser && mode === 'select') {
    return (
      <div className="min-h-screen bg-white py-12 px-4">
        <div className="max-w-md mx-auto">
          <Button 
            variant="ghost" 
            className="mb-6 -ml-4"
            onClick={handleBackToHome}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          
          <div className="text-center mb-8">
            <Crown className="w-12 h-12 mx-auto mb-4 text-black" />
            <h2 className="text-2xl font-bold text-black mb-2">
              Tu Loyalty Card
            </h2>
            <p className="text-gray-600 text-sm">
              Hola {currentUser.name}, aquí está tu progreso
            </p>
          </div>
          
          <LoyaltyCard user={currentUser} />
          
          <div className="mt-8 space-y-4">
            {/* Reglas de Sellos */}
            <Card className="border border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Star className="w-5 h-5 text-black" />
                  <p className="text-black text-sm font-medium">Reglas de Sellos</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-gray-50 p-2 rounded text-center">
                    <span className="font-semibold">Tarta 4"</span> = 1 sello
                  </div>
                  <div className="bg-gray-50 p-2 rounded text-center">
                    <span className="font-semibold">Tarta 6"</span> = 3 sellos
                  </div>
                  <div className="bg-gray-50 p-2 rounded text-center">
                    <span className="font-semibold">Tarta 8"</span> = 5 sellos
                  </div>
                  <div className="bg-gray-50 p-2 rounded text-center">
                    <span className="font-semibold">Tarta 10"</span> = 7 sellos
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Aclaración importante */}
            <Card className="border border-amber-200 bg-amber-50">
              <CardContent className="p-4">
                <p className="text-amber-800 text-xs">
                  <span className="font-semibold">Nota:</span> Los sellos se otorgan por la compra de tartas a precio regular. No aplican en promociones.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Gift className="w-5 h-5 text-black" />
                  <div>
                    <p className="text-black text-sm font-medium">Beneficio</p>
                    <p className="text-gray-500 text-xs">
                      Por cada 9 tartas, la 10ª es completamente gratis
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="flex gap-3 mt-6">
            <Button 
              variant="outline" 
              className="flex-1 border-black text-black hover:bg-black hover:text-white"
              onClick={handleBackToHome}
            >
              Volver a la tienda
            </Button>
            <Button 
              variant="outline" 
              className="flex-1 border-red-500 text-red-500 hover:bg-red-50"
              onClick={handleLogout}
            >
              Cerrar sesión
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'success') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-black">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-black mb-2">
              ¡Registro Exitoso!
            </h2>
            <p className="text-gray-600 mb-6">
              Bienvenido al programa de fidelidad VASKA
            </p>
            <Button 
              onClick={handleViewCard}
              className="w-full bg-black hover:bg-gray-800"
            >
              Ver mi Loyalty Card
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (mode === 'card' && currentUser) {
    return (
      <div className="min-h-screen bg-white py-12 px-4">
        <div className="max-w-md mx-auto">
          <Button 
            variant="ghost" 
            className="mb-6 -ml-4"
            onClick={handleBackToHome}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          
          <div className="text-center mb-8">
            <Crown className="w-12 h-12 mx-auto mb-4 text-black" />
            <h2 className="text-2xl font-bold text-black mb-2">
              Tu Loyalty Card
            </h2>
            <p className="text-gray-600 text-sm">
              Acumula sellos y obtén tu tarta gratis
            </p>
          </div>
          
          <LoyaltyCard user={currentUser} />
          
          <div className="mt-8 space-y-4">
            {/* Reglas de Sellos */}
            <Card className="border border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Star className="w-5 h-5 text-black" />
                  <p className="text-black text-sm font-medium">Reglas de Sellos</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-gray-50 p-2 rounded text-center">
                    <span className="font-semibold">Tarta 4"</span> = 1 sello
                  </div>
                  <div className="bg-gray-50 p-2 rounded text-center">
                    <span className="font-semibold">Tarta 6"</span> = 3 sellos
                  </div>
                  <div className="bg-gray-50 p-2 rounded text-center">
                    <span className="font-semibold">Tarta 8"</span> = 5 sellos
                  </div>
                  <div className="bg-gray-50 p-2 rounded text-center">
                    <span className="font-semibold">Tarta 10"</span> = 7 sellos
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Aclaración importante */}
            <Card className="border border-amber-200 bg-amber-50">
              <CardContent className="p-4">
                <p className="text-amber-800 text-xs">
                  <span className="font-semibold">Nota:</span> Los sellos se otorgan por la compra de tartas a precio regular. No aplican en promociones.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Gift className="w-5 h-5 text-black" />
                  <div>
                    <p className="text-black text-sm font-medium">Beneficio</p>
                    <p className="text-gray-500 text-xs">
                      Por cada 9 tartas, la 10ª es completamente gratis
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="flex gap-3 mt-6">
            <Button 
              variant="outline" 
              className="flex-1 border-black text-black hover:bg-black hover:text-white"
              onClick={handleBackToHome}
            >
              Volver a la tienda
            </Button>
            <Button 
              variant="outline" 
              className="flex-1 border-red-500 text-red-500 hover:bg-red-50"
              onClick={handleLogout}
            >
              Cerrar sesión
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'login') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Button 
            variant="ghost" 
            className="mb-4 -ml-4"
            onClick={() => setMode('select')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          
          <Card className="border-2 border-black">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <LogIn className="w-12 h-12 mx-auto mb-4 text-black" />
                <h2 className="text-3xl font-bold text-black mb-2">
                  Iniciar Sesión
                </h2>
                <p className="text-gray-600">
                  Ingresa tu número de teléfono para ver tu Loyalty Card
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <Input
                  placeholder="Número de teléfono"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className="border-gray-300"
                />
                <Button 
                  onClick={handleLogin}
                  disabled={!loginPhone}
                  className="w-full bg-black hover:bg-gray-800"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Iniciar Sesión
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (mode === 'register') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Button 
            variant="ghost" 
            className="mb-4 -ml-4"
            onClick={() => setMode('select')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          
          <Card className="border-2 border-black">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <UserPlus className="w-12 h-12 mx-auto mb-4 text-black" />
                <h2 className="text-3xl font-bold text-black mb-2">
                  Registrarse
                </h2>
                <p className="text-gray-600">
                  Crea tu cuenta para obtener tu Digital Loyalty Card
                </p>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3 p-3 bg-gray-100 rounded-lg">
                  <Star className="w-5 h-5 mt-0.5 flex-shrink-0 text-black" />
                  <p className="text-gray-700 text-sm">
                    Recibirás un sello por cada compra de una tarta vasca
                  </p>
                </div>
                <div className="flex items-start gap-3 p-3 bg-gray-100 rounded-lg">
                  <Gift className="w-5 h-5 mt-0.5 flex-shrink-0 text-black" />
                  <p className="text-gray-700 text-sm">
                    Puedes recibir varios sellos el mismo día
                  </p>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <Input
                  placeholder="Nombre completo"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="border-gray-300"
                />
                <Input
                  placeholder="Número de teléfono"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="border-gray-300"
                />
                <Input
                  placeholder="Email (opcional)"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="border-gray-300"
                />
                <Button 
                  onClick={handleRegister}
                  disabled={!formData.name || !formData.phone}
                  className="w-full bg-black hover:bg-gray-800"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Registrarme
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Select mode (default)
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button 
          variant="ghost" 
          className="mb-4 -ml-4"
          onClick={handleBackToHome}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
        
        <Card className="border-2 border-black">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <Crown className="w-12 h-12 mx-auto mb-4 text-black" />
              <h2 className="text-3xl font-bold text-black mb-2">
                Loyalty Card
              </h2>
              <p className="text-gray-600">
                Accede a tu tarjeta de fidelidad
              </p>
            </div>

            <div className="space-y-4">
              <Button 
                onClick={() => setMode('login')}
                className="w-full bg-black hover:bg-gray-800 h-14"
              >
                <LogIn className="h-5 w-5 mr-2" />
                Iniciar Sesión
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => setMode('register')}
                className="w-full border-black text-black hover:bg-black hover:text-white h-14"
              >
                <UserPlus className="h-5 w-5 mr-2" />
                Registrarse
              </Button>
            </div>

            <div className="mt-8 space-y-3">
              <div className="flex items-start gap-3 p-3 bg-gray-100 rounded-lg">
                <Star className="w-5 h-5 mt-0.5 flex-shrink-0 text-black" />
                <p className="text-gray-700 text-sm">
                  Recibirás un sello por cada compra de una tarta vasca
                </p>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-100 rounded-lg">
                <Gift className="w-5 h-5 mt-0.5 flex-shrink-0 text-black" />
                <p className="text-gray-700 text-sm">
                  Puedes recibir varios sellos el mismo día
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
