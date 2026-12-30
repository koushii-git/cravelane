import { useEffect, useState } from 'react';
import { Utensils } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackSrc?: string;
}

export function FoodImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackSrc,
}: FoodImageProps) {
  const [activeSrc, setActiveSrc] = useState(src || fallbackSrc || '');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setActiveSrc(src || fallbackSrc || '');
    setFailed(false);
  }, [src, fallbackSrc]);

  if (failed || !activeSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#f6efe7] via-[#f1e5d8] to-[#ead8c5] text-[#8c6d53] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-7 h-7 mb-2 opacity-65" aria-hidden="true" />
        <span className="text-xs font-medium tracking-tight max-w-[160px] truncate opacity-85">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (fallbackSrc && activeSrc !== fallbackSrc) {
          setActiveSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
      className={className}
    />
  );
}
