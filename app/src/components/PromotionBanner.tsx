import type { PromotionBanner } from '@/types';

interface PromotionBannerProps {
  promotion?: PromotionBanner;
}

export function PromotionBannerComponent({ promotion }: PromotionBannerProps) {
  if (!promotion || !promotion.isActive) {
    return null;
  }

  return (
    <div className="w-full py-2 sm:py-4 px-2 sm:px-4">
      <div 
        className="w-full overflow-hidden rounded-lg mx-auto"
        style={{
          maxWidth: '1200px',
        }}
      >
        <img
          src={promotion.imageUrl}
          alt="Promoción especial"
          className="w-full h-auto object-contain"
          style={{
            maxHeight: '150px',
          }}
        />
      </div>
    </div>
  );
}
