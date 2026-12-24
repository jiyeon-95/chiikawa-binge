import type { ReactNode } from "react";

const Icon = ({ size = 22, children }: { size?: number; children: ReactNode }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
};

export const SettingsIcon = () => {
  return (
    <Icon>
      <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
      <circle cx="16" cy="7" r="3" />
      <circle cx="8" cy="17" r="3" />
    </Icon>
  );
};

export const PreviousIcon = () => {
  return (
    <Icon>
      <path d="M18 5 9 12l9 7zM6 5v14" />
    </Icon>
  );
};

export const NextIcon = () => {
  return (
    <Icon>
      <path d="m6 5 9 7-9 7zM18 5v14" />
    </Icon>
  );
};

export const MoreIcon = () => {
  return (
    <Icon>
      <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={4} />
    </Icon>
  );
};

export const CheckIcon = () => {
  return (
    <Icon>
      <path d="m5 13 4 4L19 7" />
    </Icon>
  );
};

export const PlayIcon = () => {
  return (
    <Icon>
      <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
    </Icon>
  );
};

export const SortIcon = () => {
  return (
    <Icon size={18}>
      <path d="M8 5v14M4 9l4-4 4 4M16 19V5M12 15l4 4 4-4" />
    </Icon>
  );
};

export const CheckboxIcon = ({ checked }: { checked: boolean }) => {
  return (
    <Icon size={18}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      {checked && <path d="m8.5 12.2 2.5 2.5 4.5-5" />}
    </Icon>
  );
};
