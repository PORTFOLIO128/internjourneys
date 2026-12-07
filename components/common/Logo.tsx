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
    <div className={`group inline-flex cursor-pointer items-center ${isLarge ? 'gap-3' : 'gap-2.5'} ${className}`}>
      <div className={`relative flex items-center justify-center overflow-hidden rounded-xl bg-white shadow-md transition-transform duration-300 group-hover:scale-105 ${isLarge ? 'h-11 w-11' : 'h-9 w-9'}`}>
        <Image
          src="/assets/internjourneys-monogram.png"
          alt=""
          width={72}
          height={72}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col">
        <span className={`flex items-center font-extrabold tracking-tight text-[#0F172A] leading-tight ${isLarge ? 'text-2xl sm:text-[1.7rem]' : 'text-xl sm:text-2xl'}`}>
          Intern<span className="text-[#3b82f6]">Journeys</span>
        </span>
        {subtitle && (
          <span className={`font-semibold tracking-wider text-slate-500 ${isLarge ? 'text-[11px]' : 'text-[10px]'}`}>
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
