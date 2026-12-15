import Link from "next/link";

export function Logo({ light = false, large = false, onNavigate }: { light?: boolean; large?: boolean; onNavigate?: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} aria-label="SkyWheel Gujrat home" className={`inline-flex shrink-0 ${light ? "text-white" : "text-ink"}`}>
      <svg aria-hidden="true" viewBox="0 0 166 93" fill="none" className={large ? "h-[90px] w-[160px]" : "h-[60px] w-[107px] sm:h-[65px] sm:w-[116px]"}>
        <path d="M51 10H24C6 10 6 30 24 30H38C56 30 56 50 38 50H9" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
        <path d="M80 6H94L72 29L95 54H81L58 29Z" fill="#e21b36" />
        <path d="M104 10L125 31L146 10M125 31V50" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <text x="80" y="72" textAnchor="middle" fill="currentColor" fontFamily="Manrope, Arial, sans-serif" fontSize="14" fontWeight="700" letterSpacing="7">WHEEL</text>
        <path d="M9 84H48M112 84H151" stroke="currentColor" strokeWidth="1" opacity=".35" />
        <text x="81" y="87" textAnchor="middle" fill="currentColor" fontFamily="Manrope, Arial, sans-serif" fontSize="8" fontWeight="700" letterSpacing="3">GUJRAT</text>
      </svg>
    </Link>
  );
}
