import { useLocalStorage } from './useLocalStorage';
import type { AppSettings } from '@/types';

const defaultSettings: AppSettings = {
  primaryColor: '#000000',
  secondaryColor: '#ffffff',
  accentColor: '#B8860B',
  logoUrl: '/vaska-logo.png',
  whatsappNumber: '50768048792',
  businessName: 'VASKA BAKING',
  tagline: 'Tartas Vascas',
  instagramHandle: 'vaskabaking',
  heroTitle: 'VASKA BAKING',
  heroSubtitle: 'Tartas Vascas',
  heroDescription: 'Cremosas por dentro y doradas por fuera, así son nuestras deliciosas tartas de queso',
  footerText: 'Tartas Vascas artesanales hechas con amor en Panamá.',
  // Textos de las franjas
  featureLoyaltyTitle: 'Loyalty Card',
  featureLoyaltyText: 'Regístrate y acumula sellos. Tu 10ª tarta es gratis.',
  featureFreshTitle: 'Horneado Fresco',
  featureFreshText: 'Las tartas son horneadas el día antes su entrega.',
  featureOrderTitle: 'Pedido Fácil',
  featureOrderText: 'Ordena directamente por WhatsApp.',
  fontFamily: 'sans',
  fontSize: 'medium',
};

export function useSettings() {
  const [settings, setSettings] = useLocalStorage<AppSettings>('vaska-settings', defaultSettings);

  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const updateColors = (primaryColor: string, secondaryColor: string, accentColor: string) => {
    setSettings(prev => ({ ...prev, primaryColor, secondaryColor, accentColor }));
  };

  const updateLogo = (logoUrl: string) => {
    setSettings(prev => ({ ...prev, logoUrl }));
  };

  const updateWhatsapp = (whatsappNumber: string) => {
    setSettings(prev => ({ ...prev, whatsappNumber }));
  };

  const updateTexts = (heroTitle: string, heroSubtitle: string, heroDescription: string, footerText: string) => {
    setSettings(prev => ({ ...prev, heroTitle, heroSubtitle, heroDescription, footerText }));
  };

  const updateHeader = (businessName: string, tagline: string) => {
    setSettings(prev => ({ ...prev, businessName, tagline }));
  };

  const updateTypography = (fontFamily: 'serif' | 'sans' | 'bobby' | 'bobby-soft' | 'montserrat' | 'poppins' | 'roboto', fontSize: 'small' | 'medium' | 'large') => {
    setSettings(prev => ({ ...prev, fontFamily, fontSize }));
  };

  const updateFeatureTexts = (
    featureLoyaltyTitle: string,
    featureLoyaltyText: string,
    featureFreshTitle: string,
    featureFreshText: string,
    featureOrderTitle: string,
    featureOrderText: string
  ) => {
    setSettings(prev => ({ ...prev, featureLoyaltyTitle, featureLoyaltyText, featureFreshTitle, featureFreshText, featureOrderTitle, featureOrderText }));
  };

  return {
    settings,
    updateSettings,
    updateColors,
    updateLogo,
    updateWhatsapp,
    updateTexts,
    updateHeader,
    updateTypography,
    updateFeatureTexts,
  };
}
