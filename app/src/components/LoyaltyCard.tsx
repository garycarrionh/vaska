import type { User } from '@/types';

interface LoyaltyCardProps {
  user: User;
  showName?: boolean;
}

export function LoyaltyCard({ user, showName = true }: LoyaltyCardProps) {
  const stamps = user.stamps || 0;
  const maxStamps = 10;

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Card Background */}
      <div 
        className="rounded-2xl p-6 shadow-xl border-2 border-black"
        style={{
          background: 'linear-gradient(135deg, #1a1a1a 0%, #000000 100%)',
        }}
      >
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <img 
            src="/vaska-logo-white.png" 
            alt="VASKA" 
            className="w-16 h-16 object-contain"
          />
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold tracking-wider text-white">
            LOYALTY CARD
          </h3>
          {showName && (
            <p className="text-white/80 text-sm mt-1">{user.name}</p>
          )}
        </div>

        {/* Stamps Grid */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          {Array.from({ length: maxStamps }).map((_, index) => {
            const isStamped = index < stamps;
            const isLast = index === maxStamps - 1;
            
            return (
              <div
                key={index}
                className={`
                  aspect-square rounded-lg flex items-center justify-center
                  transition-all duration-300 border-2
                  ${isStamped 
                    ? 'bg-white border-white' 
                    : isLast
                      ? 'bg-gray-700 border-gray-600'
                      : 'bg-transparent border-white/30'
                  }
                `}
              >
                {isStamped ? (
                  <span 
                    className="text-2xl font-bold text-black"
                  >
                    V
                  </span>
                ) : isLast ? (
                  <span className="text-xs text-white text-center leading-tight font-bold">
                    FREE
                  </span>
                ) : (
                  <span className="text-white/40 text-lg">
                    {index + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-white/60 mb-1">
            <span>Progreso</span>
            <span>{stamps}/{maxStamps}</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${(stamps / maxStamps) * 100}%` }}
            />
          </div>
        </div>

        {/* Footer Text */}
        <p className="text-center text-white/60 text-xs">
          Por la compra de cada tarta recibes un sello.
        </p>
      </div>
    </div>
  );
}
