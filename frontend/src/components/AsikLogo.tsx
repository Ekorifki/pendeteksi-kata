export interface AsikLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  showText?: boolean
  showSubtitle?: boolean
  subtitle?: string
  className?: string
}

const SIZE_MAP: Record<string, { icon: number; title: string; sub: string }> = {
  xs: { icon: 18, title: 'text-xs', sub: 'text-xs' },
  sm: { icon: 26, title: 'text-base', sub: 'text-xs' },
  md: { icon: 36, title: 'text-base', sub: 'text-xs' },
  lg: { icon: 44, title: 'text-2xl', sub: 'text-xs' },
  xl: { icon: 56, title: 'text-4xl', sub: 'text-xs' },
}

export default function AsikLogo({
  size = 'md',
  showText = true,
  showSubtitle = false,
  subtitle = 'Arena Simulasi Interaksi & Komunikasi',
  className = '',
}: AsikLogoProps) {
  const resolved =
    typeof size === 'number'
      ? { icon: size, title: 'text-base', sub: 'text-xs' }
      : SIZE_MAP[size] ?? SIZE_MAP.md

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Flat-geometric ASIK! speech bubbles in Remedy Cobalt / Mint / Sky / Lilac Pink */}
      <svg
        width={resolved.icon}
        height={resolved.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Back Speech Bubble: Solid Cobalt */}
        <path
          d="M16 7H35C40.5228 7 45 11.4772 45 17V27C45 32.5228 40.5228 37 35 37H19.8L10.8 43.2C9.6 44.03 8 43.17 8 41.72V35.4C6.74 33.78 6 31.74 6 29.5V17C6 11.4772 10.4772 7 16 7Z"
          fill="#3B5BFF"
        />

        {/* Dialogue Dots inside Cobalt Bubble */}
        <circle cx="15.5" cy="18" r="2.5" fill="#7DD3FC" />
        <circle cx="23.5" cy="18" r="2.5" fill="#FFFFFF" />
        <circle cx="31.5" cy="18" r="2.5" fill="#1CE3C8" />

        {/* Front Speech Bubble: Solid Mint Aqua */}
        <path
          d="M32 22H49C53.9706 22 58 26.0294 58 31V42C58 44.18 57.22 46.18 55.93 47.74V54.72C55.93 56.17 54.33 57.03 53.13 56.2L44.2 50H32C27.0294 50 23 45.9706 23 41V31C23 26.0294 27.0294 22 32 22Z"
          fill="#1CE3C8"
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* Geometric Exclamation Mark (!): Deep Navy stem + Lilac Pink dot */}
        <rect x="37.8" y="27.2" width="5.4" height="11.2" rx="2.7" fill="#1A2347" />
        <circle cx="40.5" cy="43.5" r="3" fill="#F3A8F2" />
      </svg>

      {showText && (
        <span className="flex flex-col leading-none">
          <span className={`font-bold tracking-tight text-[#1A2347] dark:text-[#F7FCFF] ${resolved.title}`}>
            asik
            <span className="text-[#3B5BFF] dark:text-[#1CE3C8]">!</span>
          </span>
          {showSubtitle && (
            <span className={`mt-0.5 font-medium tracking-normal text-[#4B587C] dark:text-[#B8C5E6] ${resolved.sub}`}>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
