// lucide-react không còn icon thương hiệu, nên tự vẽ (nét mảnh, hợp phong cách site).

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3Z" />
    </svg>
  );
}

export function ZaloIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
      <rect x="2.5" y="4" width="19" height="14" rx="3" />
      <path d="M7 18.5 6 21l4-2.5" strokeLinejoin="round" />
      <text x="12" y="13.6" textAnchor="middle" fontSize="6.2" fontWeight="600" fill="currentColor" stroke="none" fontFamily="sans-serif">
        Zalo
      </text>
    </svg>
  );
}
