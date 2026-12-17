export function GoogleIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.11c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function VisaIcon() {
  return (
    <span
      aria-label="Visa"
      className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#1a1f71] text-white font-sans font-extrabold text-[9px] tracking-wider leading-none"
    >
      VISA
    </span>
  );
}

export function MastercardIcon() {
  return (
    <svg width="24" height="15" viewBox="0 0 24 15" aria-label="Mastercard" className="shrink-0">
      <circle cx="9" cy="7.5" r="6.5" fill="#EB001B" />
      <circle cx="15" cy="7.5" r="6.5" fill="#F79E1B" fillOpacity="0.88" />
    </svg>
  );
}

export function AppleIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
      <path d="M16.36 12.7c.02 2.27 1.99 3.03 2.01 3.04-.02.06-.31 1.08-1.04 2.13-.63.92-1.28 1.83-2.31 1.85-1.01.02-1.33-.6-2.49-.6-1.15 0-1.51.58-2.47.62-.99.04-1.74-.99-2.38-1.91-1.3-1.88-2.29-5.3-.96-7.61.66-1.15 1.84-1.88 3.12-1.9.98-.02 1.9.66 2.5.66.6 0 1.72-.82 2.9-.7.49.02 1.88.2 2.77 1.5-.07.05-1.65.96-1.65 2.92Zm-1.9-5.64c.53-.64.88-1.53.78-2.42-.76.03-1.68.5-2.22 1.14-.48.56-.91 1.47-.8 2.34.85.07 1.71-.43 2.24-1.06Z" />
    </svg>
  );
}

export function BitcoinIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="12" r="11" fill="#F7931A" />
      <path
        fill="#FFFFFF"
        d="M15.4 10.6c.2-1.4-.8-2.1-2.2-2.6l.4-1.8-1.1-.3-.4 1.7-.9-.2.4-1.7-1.1-.3-.4 1.8-.7-.2-1.5-.4-.3 1.2s.8.2.8.2c.4.1.5.4.5.6l-.5 2-.8 3.2c-.1.2-.3.4-.7.3 0 0-.8-.2-.8-.2l-.5 1.3 1.4.3.8.2-.4 1.8 1.1.3.4-1.8.9.2-.4 1.8 1.1.3.4-1.8c1.9.4 3.3.2 3.9-1.5.5-1.4 0-2.2-1-2.7.7-.2 1.3-.7 1.5-1.7Zm-2.6 3.7c-.4 1.4-2.7.6-3.5.4l.6-2.5c.8.2 3.3.6 2.9 2.1Zm.3-3.7c-.3 1.3-2.3.6-2.9.5l.6-2.3c.7.2 2.7.5 2.3 1.8Z"
      />
    </svg>
  );
}
