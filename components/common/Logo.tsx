import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface LogoProps {
  className?: string;
  href?: string;
  subtitle?: boolean;
  size?: 'default' | 'large';
}

export const Logo: React.FC<LogoProps> = ({ className = '', href = '/', subtitle = true, size = 'default' }) => {
  const isLarge = size === 'large';
  const content = (
    <div className={`group inline-flex cursor-pointer items-center ${isLarge ? 'gap-[clamp(0.1875rem,1.2vw,0.375rem)] min-[320px]:gap-[clamp(0.375rem,2vw,0.75rem)] min-[400px]:gap-3 sm:gap-3' : 'gap-2.5'} ${className}`}>
      <div className={`relative flex items-center justify-center overflow-hidden rounded-xl bg-white shadow-md transition-transform duration-300 group-hover:scale-105 ${isLarge ? 'h-[clamp(1.4375rem,8vw,2rem)] w-[clamp(1.4375rem,8vw,2rem)] min-[320px]:h-[clamp(1.75rem,9.5vw,2.5rem)] min-[320px]:w-[clamp(1.75rem,9.5vw,2.5rem)] min-[420px]:h-[2.625rem] min-[420px]:w-[2.625rem] sm:h-11 sm:w-11' : 'h-9 w-9'}`}>
        <Image
          src="/assets/internjourneys-monogram.png"
          alt=""
          width={72}
          height={72}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col">
        <span className={`flex items-center font-extrabold tracking-tight text-[#0F172A] leading-tight ${isLarge ? 'text-[clamp(0.8125rem,4.8vw,1.25rem)] min-[320px]:text-[clamp(0.9375rem,5.3vw,1.375rem)] min-[400px]:text-[clamp(1.375rem,5.65vw,1.5rem)] sm:text-[1.7rem]' : 'text-xl sm:text-2xl'}`}>
          Intern<span className="text-[#3b82f6]">Journeys</span>
        </span>
        {subtitle && (
          <span className={`font-semibold tracking-wider text-slate-500 ${isLarge ? 'text-[11px] max-[399px]:hidden' : 'text-[10px]'}`}>
            Learn • Build • Get Hired
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
};
