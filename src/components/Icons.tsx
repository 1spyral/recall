import type { ReactNode } from "react";
const paths: Record<string, ReactNode> = {
  library: (
    <>
      <rect x="3" y="4" width="5" height="16" rx="1" />
      <path d="M11 4v16m3-15 4-1 3 15-4 1z" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20h16M6 16v-4m6 4V5m6 11V9" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
    </>
  ),
  atom: (
    <>
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-40 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(40 12 12)" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1m-9 3h6" />
    </>
  ),
  pointer: <path d="m5 3 14 9-7 1-3 7z" />,
  cycle: (
    <>
      <path d="M4 8h15l-4-4M20 16H5l4 4" />
    </>
  ),
  play: <path d="m8 4 11 8-11 8z" fill="currentColor" stroke="none" />,
  layers: (
    <>
      <path d="m3 8 9-5 9 5-9 5zm0 5 9 5 9-5M3 17l9 5 9-5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  device: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8m-4-4v4" />
    </>
  ),
  chevron: <path d="m7 10 5 5 5-5" />,
  back: <path d="m14 5-7 7 7 7" />,
  reset: (
    <>
      <path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
    </>
  ),
};
export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
export function Mark() {
  return (
    <svg width="31" height="31" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#213e33" />
      <path d="m6 18 9-10 5 2-9 10zm6 3 9-10 5 2-9 10z" fill="#d9fa9c" />
    </svg>
  );
}
