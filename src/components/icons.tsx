import type { ReactNode } from "react";

/** Decorative icons: always hidden from assistive tech; the control around
 *  them carries the accessible name. */
function Icon({ children, filled }: { children: ReactNode; filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {children}
    </svg>
  );
}

export const StarIcon = ({ filled }: { filled?: boolean }) => (
  <Icon filled={filled}>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
  </Icon>
);
export const PencilIcon = () => (
  <Icon>
    <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
  </Icon>
);
export const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4-4" />
  </Icon>
);
export const ArrowLeftIcon = () => (
  <Icon>
    <path d="M19 12H5m6-6-6 6 6 6" />
  </Icon>
);
export const CloseIcon = () => (
  <Icon>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);
export const LogoIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28" className="shrink-0">
    <rect width="32" height="32" rx="8" fill="var(--accent)" />
    <path d="M7 11.5 16 18l9-6.5M7 11h18v11H7z" fill="none" stroke="var(--accent-fg)" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
