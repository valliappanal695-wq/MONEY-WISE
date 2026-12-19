import { useState } from "react";
import { TrendingUp } from "lucide-react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = "", fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0E1E33] via-[#0B1728] to-[#0A2524] text-slate-300 ${className}`}
        role="img"
        aria-label={alt}
      >
        <TrendingUp className="h-7 w-7 text-emerald-400/80 mb-2" aria-hidden="true" />
        {fallbackTitle ? (
          <span className="text-xs font-medium tracking-wide text-slate-300 px-4 text-center">{fallbackTitle}</span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
