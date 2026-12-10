import Image from 'next/image';
import Link from 'next/link';

interface AuthBrandLogoProps {
  className?: string;
}

export function AuthBrandLogo({ className = '' }: AuthBrandLogoProps) {
  return (
    <Link href="/" aria-label="InternJourneys home" className={`inline-flex shrink-0 ${className}`}>
      <Image
        src="/assets/InternJourneys Learn Build Get Hired.png"
        alt="InternJourneys — Learn, Build, Get Hired"
        width={2169}
        height={725}
        priority
        className="block h-auto w-full object-contain"
      />
    </Link>
  );
}
