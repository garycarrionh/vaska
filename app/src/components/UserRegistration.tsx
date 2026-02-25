import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Gift, Star } from 'lucide-react';
import { useUsers } from '@/hooks/useUsers';

export function UserRegistration() {
  const { addUser, getUserByPhone } = useUsers();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [existingUser, setExistingUser] = useState<ReturnType<typeof getUserByPhone>>();
  const [showCheck, setShowCheck] = useState(false);

  const handleCheckUser = () => {
    const user = getUserByPhone(formData.phone);
    setExistingUser(user);
    setShowCheck(true);
  };

  const handleRegister = () => {
    if (!existingUser) {
      addUser({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
      });
      setIsOpen(false);
      setFormData({ name: '', phone: '', email: '' });
      setShowCheck(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <User className="h-4 w-4" />
          Programa de Fidelidad
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Programa de Fidelidad VASKA
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-black to-gray-800 text-white p-4 rounded-lg">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-400" />
              Tu 10ª tarta es GRATIS
            </h3>
            <p className="text-sm opacity-90 mt-1">
              Por cada tarta que compres, recibes un sello. 
              ¡Acumula 9 sellos y la décima es por nuestra cuenta!
            </p>
          </div>

          {!showCheck ? (
            <div className="space-y-3">
              <Input
                placeholder="Nombre completo"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <Input
                placeholder="Número de teléfono"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
              <Input
                placeholder="Email (opcional)"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <Button 
                className="w-full" 
                onClick={handleCheckUser}
                disabled={!formData.name || !formData.phone}
              >
                Verificar / Registrar
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {existingUser ? (
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-semibold">¡Bienvenido de nuevo, {existingUser.name}!</h3>
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">Tus sellos:</span>
                        <Badge variant={existingUser.stamps >= 9 ? "default" : "secondary"}>
                          {existingUser.stamps}/10
                        </Badge>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-black h-3 rounded-full transition-all"
                          style={{ width: `${(existingUser.stamps / 10) * 100}%` }}
                        />
                      </div>
                      {existingUser.stamps >= 9 && (
                        <div className="mt-3 p-3 bg-green-100 rounded-lg text-center">
                          <p className="text-green-800 font-semibold">
                            ¡Felicidades! Tienes una tarta gratis
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="text-center space-y-3">
                  <p className="text-gray-600">
                    No encontramos una cuenta con ese número. 
                    ¿Deseas registrarte?
                  </p>
                  <Button onClick={handleRegister} className="w-full">
                    Registrarme Ahora
                  </Button>
                </div>
              )}
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setShowCheck(false);
                  setExistingUser(undefined);
                }}
              >
                Volver
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
