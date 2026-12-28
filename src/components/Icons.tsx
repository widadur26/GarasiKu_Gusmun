import React, { useId } from 'react';

export function GarasiKuMark({
  className = 'w-12 h-10',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const gGradId = `gm-g-${uid}`;
  const mGradId = `gm-m-${uid}`;
  const arcAccentId = `gm-arc-${uid}`;

  const plumClass = inverted
    ? 'fill-[#E6F1F3]'
    : 'fill-[#0D5466] dark:fill-[#E6F1F3]';

  return (
    <svg
      viewBox="0 0 88 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGradId} x1="8" y1="18" x2="42" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={inverted ? '#48A1B6' : '#145A6B'} />
          <stop offset="55%" stopColor={inverted ? '#207F96' : '#0D5466'} />
          <stop offset="100%" stopColor={inverted ? '#145A6B' : '#092D36'} />
        </linearGradient>
        <linearGradient id={mGradId} x1="40" y1="14" x2="78" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DFAD55" />
          <stop offset="52%" stopColor="#BC832A" />
          <stop offset="100%" stopColor="#A87424" />
        </linearGradient>
        <linearGradient id={arcAccentId} x1="22" y1="16" x2="62" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={inverted ? '#BC832A' : '#19758A'} />
          <stop offset="100%" stopColor={inverted ? '#DFAD55' : '#0D5466'} />
        </linearGradient>
      </defs>

      {/* Top outer sweeping orbital arc (Deep Teal) */}
      <path
        d="M34 6.5C47.5 1.8 62.5 5.2 68.5 15.5C69.6 17.5 70.3 19.7 70.7 22L63.5 28.2C63.6 22.8 61.7 17.2 57.6 13.3C51.6 7.7 42.3 5.9 34 6.5Z"
        className={plumClass}
      />

      {/* Top inner speed crescent */}
      <path
        d="M23.5 17.8C30.8 10.6 42.5 7.5 52.2 10.4C56.8 11.8 60.5 14.4 62.5 17.5C55.5 12.8 44.8 11.4 34.4 14.5C30.5 15.7 26.8 16.9 23.5 17.8Z"
        fill={`url(#${arcAccentId})`}
      />

      {/* Bottom outer sweeping orbital arc */}
      <path
        d="M14.2 50.8C18.5 60.6 30.8 66.2 44.8 63.2C57.2 60.5 66.8 51.6 70.8 40.2C65.2 49.4 55.6 56.4 43.8 58.6C31.4 60.9 20.6 57.4 14.2 50.8Z"
        className={plumClass}
      />

      {/* Bottom inner Antique Gold accent swoosh */}
      <path
        d="M17.2 50.8C22.2 56.6 30.5 58.5 39.2 55.6C35.2 55.4 30.2 54.4 25.5 51.4C22.4 49.4 19.6 49.4 17.2 50.8Z"
        fill="#BC832A"
      />

      {/* Stylized Italic Bold 'G' in Deep Teal */}
      <path
        d="M42.8 20.4H24.2C16.2 20.4 11.2 24.4 9.5 31.8L16.4 29.5C18.2 27.6 20.8 26.8 24.4 26.8H37.8L42.8 20.4Z"
        fill={`url(#${gGradId})`}
      />
      <path
        d="M16.2 31.4L8.6 35.6C7.8 39.5 8.6 43.5 11.2 46.2C13.6 48.6 17.2 49.6 22.6 49.6H37.4L42.2 32.8H24.8L22.2 38.8H31.8L30.4 43.4H22.2C17.4 43.4 15.4 41.2 16.4 36.8C16.8 34.8 17.4 33 18.4 31.4H16.2Z"
        fill={`url(#${gGradId})`}
      />
      {/* Crisp diagonal speed highlight on left edge of G */}
      <path
        d="M8.8 34.2C11.4 31.8 15.2 29.8 19.8 28.8L18.4 30.9C14.6 32.1 11.4 33.9 8.4 36.4L8.8 34.2Z"
        fill="#BC832A"
      />

      {/* Stylized Italic Bold 'M' in Antique Gold */}
      <path
        d="M40.6 49.6L48.4 20.4H56.6L59.4 35.2L69.6 20.4H79.4L71.6 49.6H63.2L67.6 32.6L58.4 45.6H53.8L51.4 32.8L47.2 49.6H40.6Z"
        fill={`url(#${mGradId})`}
      />
    </svg>
  );
}

export function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.031 2C6.506 2 2.012 6.494 2.012 12.019C2.012 13.784 2.473 15.507 3.349 17.024L2 21.954L7.046 20.631C8.508 21.428 10.245 21.849 12.031 21.849C17.556 21.849 22.05 17.355 22.05 11.83C22.05 6.305 17.556 2 12.031 2ZM17.854 16.017C17.611 16.701 16.439 17.326 15.882 17.409C15.377 17.484 14.737 17.516 14.034 17.292C13.606 17.155 13.058 16.974 12.357 16.671C9.407 15.396 7.481 12.416 7.334 12.221C7.188 12.025 6.134 10.625 6.134 9.177C6.134 7.729 6.892 7.018 7.161 6.725C7.43 6.432 7.747 6.359 7.943 6.359C8.138 6.359 8.334 6.361 8.505 6.37C8.685 6.379 8.927 6.301 9.165 6.873C9.409 7.46 9.995 8.902 10.068 9.048C10.141 9.195 10.19 9.366 10.093 9.561C9.995 9.757 9.946 9.879 9.8 10.05C9.653 10.221 9.492 10.432 9.36 10.563C9.213 10.709 9.06 10.869 9.231 11.162C9.402 11.455 9.991 12.415 10.862 13.192C11.983 14.191 12.928 14.5 13.221 14.647C13.514 14.793 13.685 14.769 13.856 14.573C14.027 14.378 14.589 13.719 14.784 13.425C14.979 13.132 15.175 13.181 15.444 13.279C15.713 13.376 17.154 14.085 17.447 14.231C17.74 14.378 17.935 14.451 18.009 14.573C18.082 14.696 18.082 15.333 17.854 16.017Z" />
    </svg>
  );
}

export function TikTokIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
    </svg>
  );
}

export function FacebookIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3Z" />
    </svg>
  );
}
