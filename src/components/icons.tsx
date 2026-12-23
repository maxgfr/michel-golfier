import type { ReactElement, ReactNode } from "react";

function Icon({ children }: { children: ReactNode }): ReactElement {
  return (
    <svg
      viewBox="0 0 20 20"
      width="1.1em"
      height="1.1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const EnlargeIcon = () => (
  <Icon>
    <circle cx="8.5" cy="8.5" r="5.5" />
    <path d="m12.6 12.6 4.4 4.4M8.5 6v5M6 8.5h5" />
  </Icon>
);

export const ExternalIcon = () => (
  <Icon>
    <path d="M11 3h6v6M17 3l-8 8M14 12v5H3V6h5" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon>
    <path d="m4 4 12 12M16 4 4 16" />
  </Icon>
);

export const FirstPageIcon = () => (
  <Icon>
    <path d="M4 4v12M16 10H8M11 6l-4 4 4 4" />
  </Icon>
);

export const LastPageIcon = () => (
  <Icon>
    <path d="M16 4v12M4 10h8M9 6l4 4-4 4" />
  </Icon>
);
