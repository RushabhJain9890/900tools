import * as React from 'react';

export interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
  monochrome?: boolean;
}

export function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/logo.webp"
        alt="Anantgrow's Tools"
        width={130}
        height={41}
        decoding="async"
        className="h-[37px] sm:h-[41px] w-auto object-contain"
      />
    </span>
  );
}
