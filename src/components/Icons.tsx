import type { ComponentType, SVGProps } from 'react';
import type { PortfolioIconId } from '../types/cms';

type IconProps = SVGProps<SVGSVGElement>;

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 10h12" />
      <path d="M11.5 5.5 16 10l-4.5 4.5" />
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M16 10H4" />
      <path d="M8.5 5.5 4 10l4.5 4.5" />
    </svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <rect x="5" y="4" width="3.5" height="12" rx="1" />
      <rect x="11.5" y="4" width="3.5" height="12" rx="1" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.2 4.3a1 1 0 0 1 1.5-.85l8.2 4.7a1 1 0 0 1 0 1.7l-8.2 4.7a1 1 0 0 1-1.5-.85V4.3Z" />
    </svg>
  );
}

export function ExpandIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12.5 3.5h4v4" />
      <path d="M7.5 16.5h-4v-4" />
      <path d="M16.5 3.5 11.5 8.5" />
      <path d="M3.5 16.5 8.5 11.5" />
    </svg>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 14 14 6" />
      <path d="M7.5 6H14v6.5" />
    </svg>
  );
}

export function GraduationCapIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z" />
      <path d="M6 11.5V16c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.5" />
      <path d="M21 10v5" />
    </svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2" />
    </svg>
  );
}

export function DocumentIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 4h3l1.3 4.2-2 1.5a13.5 13.5 0 0 0 5.5 5.5l1.5-2L20 14.5v3a2 2 0 0 1-2.2 2A15.8 15.8 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z" />
    </svg>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 21s6.5-5.7 6.5-11a6.5 6.5 0 1 0-13 0c0 5.3 6.5 11 6.5 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m5.5 7.5 4.5 5 4.5-5" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M5 5l10 10" />
      <path d="M15 5 5 15" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17" />
      <path d="M12 3a13.5 13.5 0 0 1 0 18" />
      <path d="M12 3a13.5 13.5 0 0 0 0 18" />
    </svg>
  );
}

export function BriefcaseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="7.5" width="18" height="12.5" rx="2.5" />
      <path d="M8.5 7.5V5.8A1.8 1.8 0 0 1 10.3 4h3.4a1.8 1.8 0 0 1 1.8 1.8v1.7" />
      <path d="M3.5 12.5h17" />
      <path d="M10.5 12.5v1.6h3v-1.6" />
    </svg>
  );
}

export function PlaneIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M21 15.5v-2l-7.5-4.5V4.5a1.5 1.5 0 0 0-3 0V9L3 13.5v2l7.5-2.2V18l-2 1.5V21l3.5-1 3.5 1v-1.5l-2-1.5v-4.7L21 15.5Z" />
    </svg>
  );
}

export function AwardIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="9" r="5.5" />
      <path d="M9.2 13.8 8 21l4-2.2L16 21l-1.2-7.2" />
    </svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19c.4-3.1 2.7-4.8 5.5-4.8s5.1 1.7 5.5 4.8" />
      <circle cx="16.5" cy="9.5" r="2.5" />
      <path d="M16.5 14.5c2.2 0 3.9 1.3 4.3 4" />
    </svg>
  );
}

export function MegaphoneIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m4 11 12.5-5v12L4 13v-2Z" />
      <path d="M16.5 9.5a3 3 0 0 1 0 5" />
      <path d="M7 14.2 8.2 19a1.4 1.4 0 0 0 2.7-.5l-.8-3.3" />
    </svg>
  );
}

export function MicrophoneIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="9" y="3.5" width="6" height="10.5" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
      <path d="M12 18v3" />
      <path d="M8.5 21h7" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3.2v3.3" />
      <path d="M16 3.2v3.3" />
      <path d="M3.5 10h17" />
      <path d="M8.5 14h2.5" />
      <path d="M13.5 14h2" />
    </svg>
  );
}

export function ClipboardIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="5" y="4.5" width="14" height="16.5" rx="2.2" />
      <path d="M9 4.5V3.8A1.3 1.3 0 0 1 10.3 2.5h3.4A1.3 1.3 0 0 1 15 3.8v.7" />
      <path d="M8.5 10.5h7" />
      <path d="M8.5 14.5h5" />
    </svg>
  );
}

export function ChartBarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 20h16" />
      <rect x="6" y="12" width="3" height="8" rx="0.8" />
      <rect x="10.5" y="8" width="3" height="12" rx="0.8" />
      <rect x="15" y="4.5" width="3" height="15.5" rx="0.8" />
    </svg>
  );
}

export function TrendingUpIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m3.5 16.5 6-6 4 4 7-7" />
      <path d="M15.5 7.5h5v5" />
    </svg>
  );
}

export function WalletIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a1.5 1.5 0 0 1 1.5 1.5V8H6.5a2.5 2.5 0 0 0 0 5H20v5a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 17.5v-10Z" />
      <path d="M20 10.5h-3.5a1.5 1.5 0 0 0 0 3H20" />
    </svg>
  );
}

export function BuildingIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 20.5h16" />
      <path d="M6 20.5V5.5A1.5 1.5 0 0 1 7.5 4h9A1.5 1.5 0 0 1 18 5.5v15" />
      <path d="M9.5 8h1.5M13 8h1.5M9.5 12h1.5M13 12h1.5M10.5 20.5v-4h3v4" />
    </svg>
  );
}

export function HandshakeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m11 17 2 2a1.5 1.5 0 1 0 2.1-2.1l-4-4a2 2 0 0 0-2.8 0l-.8.8a2 2 0 0 1-2.8-2.8l3.2-3.2a4 4 0 0 1 5.6 0L15 9.2" />
      <path d="m3.5 12.5 3-3M20.5 12.5l-4.2-4.2a2.5 2.5 0 0 0-3.5 0l-1.3 1.3" />
      <path d="m15 15 1.8 1.8a1.4 1.4 0 0 0 2-2l-1.8-1.8" />
      <path d="M7.5 17.5 9 19a1.4 1.4 0 0 0 2-2" />
    </svg>
  );
}

export function TargetIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.8" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function HotelIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3.5 19.5V8.5M3.5 14h17v5.5" />
      <path d="M3.5 14v-2.5A2.5 2.5 0 0 1 6 9h4a2 2 0 0 1 2 2v3" />
      <path d="M12 11h5.5A3 3 0 0 1 20.5 14" />
      <circle cx="7.5" cy="6.5" r="1.5" />
    </svg>
  );
}

export function UtensilsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6 3.5v7.5a2.5 2.5 0 0 0 5 0V3.5M8.5 3.5v17" />
      <path d="M16 3.5v17M16 3.5c2.2 0 3.5 2 3.5 5s-1.3 4.5-3.5 4.5" />
    </svg>
  );
}

export function CoffeeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4.5 9h12v6a4.5 4.5 0 0 1-4.5 4.5H9A4.5 4.5 0 0 1 4.5 15V9Z" />
      <path d="M16.5 10.5h1.8a2.2 2.2 0 0 1 0 4.4h-1.8" />
      <path d="M8 5.5c0-1 .8-1.5.8-2.3M12 5.5c0-1 .8-1.5.8-2.3" />
    </svg>
  );
}

export function TruckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3 6.5h11.5v9H3z" />
      <path d="M14.5 9.5h4l2.5 3v3h-6.5" />
      <circle cx="7.5" cy="17.5" r="2" />
      <circle cx="17.5" cy="17.5" r="2" />
    </svg>
  );
}

export function CameraIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4 8.5A2 2 0 0 1 6 6.5h2.2l1.3-2h5l1.3 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9Z" />
      <circle cx="12" cy="13" r="3.2" />
    </svg>
  );
}

export function VideoIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="6.5" width="13.5" height="11" rx="2.2" />
      <path d="m16.5 10.5 4.5-2.7v8.4l-4.5-2.7" />
    </svg>
  );
}

export function PaletteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 3.5a8.5 8.5 0 0 0 0 17h1.4a2.1 2.1 0 0 0 1.6-3.5 1.8 1.8 0 0 1 1.4-3h1.3A2.8 2.8 0 0 0 20.5 11 8.5 8.5 0 0 0 12 3.5Z" />
      <circle cx="8" cy="11" r="1" fill="currentColor" />
      <circle cx="10.8" cy="7.8" r="1" fill="currentColor" />
      <circle cx="15" cy="8.2" r="1" fill="currentColor" />
    </svg>
  );
}

export function PenToolIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m12 19 7-7 2 2-7 7-2-2Z" />
      <path d="m18 13-1.5-7.5L4 4l1.5 12.5L13 18l5-5Z" />
      <path d="m4 4 6.6 6.6" />
      <circle cx="11.5" cy="11.5" r="1.5" />
    </svg>
  );
}

export function SparklesIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
      <path d="M19 16v3M17.5 17.5h3M5.5 16.5v2M4.5 17.5h2" />
    </svg>
  );
}

export function MusicIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M9.5 17.5V6l10-2v11.5" />
      <circle cx="7" cy="17.5" r="2.5" />
      <circle cx="17" cy="15.5" r="2.5" />
    </svg>
  );
}

export function BookOpenIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M3.5 5.5h6a3 3 0 0 1 2.5 1.4 3 3 0 0 1 2.5-1.4h6v13h-6a3 3 0 0 0-2.5 1.4 3 3 0 0 0-2.5-1.4h-6v-13Z" />
      <path d="M12 6.9v13" />
    </svg>
  );
}

export function ShareIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
    </svg>
  );
}

export function CodeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m8 8-4.5 4L8 16M16 8l4.5 4-4.5 4M13.5 5.5l-3 13" />
    </svg>
  );
}

export function LaptopIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="4.5" y="5" width="15" height="10.5" rx="1.8" />
      <path d="M2.5 18.5h19" />
    </svg>
  );
}

export function SmartphoneIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="6.5" y="3" width="11" height="18" rx="2.4" />
      <path d="M11 17.5h2" />
    </svg>
  );
}

export function DatabaseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <ellipse cx="12" cy="6" rx="7.5" ry="2.8" />
      <path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6" />
      <path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
    </svg>
  );
}

export function CpuIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
      <rect x="10" y="10" width="4" height="4" rx="0.6" />
      <path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" />
    </svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 3.5 5 6.5v5.3c0 4.4 2.9 7.8 7 8.9 4.1-1.1 7-4.5 7-8.9V6.5l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function WrenchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M14.7 6.3a4.5 4.5 0 0 0-5.8 5.8L4 17a2.1 2.1 0 1 0 3 3l4.9-4.9a4.5 4.5 0 0 0 5.8-5.8l-2.6 2.6-2.8-2.8 2.4-2.8Z" />
    </svg>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m12 4 8.5 4.5L12 13 3.5 8.5 12 4Z" />
      <path d="m3.5 12.5 8.5 4.5 8.5-4.5" />
      <path d="m3.5 16.5 8.5 4.5 8.5-4.5" />
    </svg>
  );
}

export function RocketIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M14.5 4.5c3.2-.5 5.5-.5 5.5-.5s0 2.3-.5 5.5c-.6 3.5-3.4 6.5-6.8 8.2l-3.9-3.9c1.7-3.4 4.7-6.2 8.2-6.8" />
      <path d="M10.5 9.5 6 10.5 4 13.5l4.2 1.2M14.5 13.5l-1 4.5-3 2-1.2-4.2" />
      <circle cx="15.2" cy="8.8" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function LightbulbIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M9 17.5h6M10 20.5h4" />
      <path d="M9 15c0-1.5-2.5-2.6-2.5-5.5a5.5 5.5 0 0 1 11 0c0 2.9-2.5 4-2.5 5.5H9Z" />
    </svg>
  );
}

export function HeartIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.5 3C19.5 15.4 12 20 12 20Z" />
    </svg>
  );
}

export function StethoscopeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6 4v5a4 4 0 0 0 8 0V4M5 4h2M13 4h2" />
      <path d="M10 13v2.5a4.5 4.5 0 0 0 9 0v-2" />
      <circle cx="19" cy="11.5" r="2" />
    </svg>
  );
}

export function ScaleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 4v16M7 20h10M5 7.5h14" />
      <path d="m7 7.5-2.5 5.5a2.6 2.6 0 0 0 5 0L7 7.5Z" />
      <path d="m17 7.5-2.5 5.5a2.6 2.6 0 0 0 5 0L17 7.5Z" />
    </svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m3.5 10.5 8.5-7 8.5 7" />
      <path d="M5.5 9.5v10h13v-10" />
      <path d="M10 19.5v-5.5h4v5.5" />
    </svg>
  );
}

export function LeafIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5 19c0-7.5 5.5-13.5 14.5-14.5C18.5 13.5 13.5 19 5 19Z" />
      <path d="M5 19c2.5-3.2 6.2-6.2 10.5-8.2" />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <polygon points="12 3.5 14.7 9 20.5 9.8 16.2 14 17.2 19.8 12 17 6.8 19.8 7.8 14 3.5 9.8 9.3 9 12 3.5" />
    </svg>
  );
}

export function CheckBadgeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m12 3 2.4 1.8 3-.2 1.2 2.7 2.4 1.8-.8 2.9.8 2.9-2.4 1.8-1.2 2.7-3-.2L12 21l-2.4-1.8-3 .2-1.2-2.7L3 14.9l.8-2.9L3 9.1l2.4-1.8 1.2-2.7 3 .2L12 3Z" />
      <path d="m8.8 12.2 2.2 2.2 4.3-4.6" />
    </svg>
  );
}

export function MessageIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H9.5l-4.5 4v-4H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" />
      <path d="M8.5 9.5h7M8.5 12.5h4.5" />
    </svg>
  );
}

const PORTFOLIO_ICON_MAP: Record<PortfolioIconId, ComponentType<IconProps>> = {
  graduation: GraduationCapIcon,
  compass: CompassIcon,
  briefcase: BriefcaseIcon,
  globe: GlobeIcon,
  plane: PlaneIcon,
  mapPin: MapPinIcon,
  award: AwardIcon,
  users: UsersIcon,
  megaphone: MegaphoneIcon,
  microphone: MicrophoneIcon,
  calendar: CalendarIcon,
  clipboard: ClipboardIcon,
  chartBar: ChartBarIcon,
  trendingUp: TrendingUpIcon,
  wallet: WalletIcon,
  building: BuildingIcon,
  handshake: HandshakeIcon,
  target: TargetIcon,
  hotel: HotelIcon,
  utensils: UtensilsIcon,
  coffee: CoffeeIcon,
  truck: TruckIcon,
  camera: CameraIcon,
  video: VideoIcon,
  palette: PaletteIcon,
  penTool: PenToolIcon,
  sparkles: SparklesIcon,
  music: MusicIcon,
  bookOpen: BookOpenIcon,
  share: ShareIcon,
  code: CodeIcon,
  laptop: LaptopIcon,
  smartphone: SmartphoneIcon,
  database: DatabaseIcon,
  cpu: CpuIcon,
  shield: ShieldIcon,
  wrench: WrenchIcon,
  layers: LayersIcon,
  rocket: RocketIcon,
  lightbulb: LightbulbIcon,
  heart: HeartIcon,
  stethoscope: StethoscopeIcon,
  scale: ScaleIcon,
  home: HomeIcon,
  leaf: LeafIcon,
  star: StarIcon,
  checkBadge: CheckBadgeIcon,
  message: MessageIcon,
};

export type PortfolioIconCategory =
  | 'all'
  | 'business'
  | 'travel'
  | 'creative'
  | 'tech'
  | 'specialist';

export const PORTFOLIO_ICON_CATEGORIES: { id: PortfolioIconCategory; label: string }[] = [
  { id: 'all', label: 'All (48)' },
  { id: 'business', label: 'Business' },
  { id: 'travel', label: 'Travel & Service' },
  { id: 'creative', label: 'Creative & Media' },
  { id: 'tech', label: 'Tech & Product' },
  { id: 'specialist', label: 'Specialist' },
];

export const PORTFOLIO_ICON_OPTIONS: {
  id: PortfolioIconId;
  label: string;
  category: Exclude<PortfolioIconCategory, 'all'>;
  keywords: string;
}[] = [
  // Business & Career
  { id: 'graduation', label: 'Education', category: 'business', keywords: 'degree campus university study' },
  { id: 'briefcase', label: 'Management', category: 'business', keywords: 'work career corporate office' },
  { id: 'award', label: 'Achievement', category: 'business', keywords: 'honor medal trophy prize' },
  { id: 'users', label: 'Leadership', category: 'business', keywords: 'team hr people community' },
  { id: 'clipboard', label: 'Operations', category: 'business', keywords: 'admin checklist tasks' },
  { id: 'calendar', label: 'Events', category: 'business', keywords: 'schedule planner date' },
  { id: 'chartBar', label: 'Analytics', category: 'business', keywords: 'data report metrics finance' },
  { id: 'trendingUp', label: 'Growth', category: 'business', keywords: 'sales strategy market profit' },
  { id: 'wallet', label: 'Finance', category: 'business', keywords: 'accounting banking budget money' },
  { id: 'building', label: 'Corporate', category: 'business', keywords: 'company enterprise office' },
  { id: 'handshake', label: 'Clients', category: 'business', keywords: 'partnership deal sales relations' },
  { id: 'target', label: 'Strategy', category: 'business', keywords: 'goals focus objective' },
  // Travel, Hospitality & Service
  { id: 'compass', label: 'Tour Lead', category: 'travel', keywords: 'guide navigation explore' },
  { id: 'globe', label: 'Global', category: 'travel', keywords: 'international world multilingual' },
  { id: 'plane', label: 'Travel', category: 'travel', keywords: 'aviation flight tourism' },
  { id: 'mapPin', label: 'Destination', category: 'travel', keywords: 'location place route' },
  { id: 'hotel', label: 'Hospitality', category: 'travel', keywords: 'resort guest accommodation' },
  { id: 'utensils', label: 'Culinary', category: 'travel', keywords: 'food restaurant chef f&b' },
  { id: 'coffee', label: 'Lifestyle', category: 'travel', keywords: 'cafe barista beverage' },
  { id: 'truck', label: 'Logistics', category: 'travel', keywords: 'supply chain delivery transport' },
  // Creative, Media & Marketing
  { id: 'megaphone', label: 'Marketing', category: 'creative', keywords: 'pr campaign promo ads' },
  { id: 'microphone', label: 'Speaking', category: 'creative', keywords: 'host mc podcast voice' },
  { id: 'camera', label: 'Photography', category: 'creative', keywords: 'photo visual studio' },
  { id: 'video', label: 'Videography', category: 'creative', keywords: 'film content editing reels' },
  { id: 'palette', label: 'Design', category: 'creative', keywords: 'art graphic color branding' },
  { id: 'penTool', label: 'UI / Branding', category: 'creative', keywords: 'vector illustration ux' },
  { id: 'sparkles', label: 'Creative', category: 'creative', keywords: 'highlight premium craft' },
  { id: 'music', label: 'Audio', category: 'creative', keywords: 'sound music production' },
  { id: 'bookOpen', label: 'Editorial', category: 'creative', keywords: 'writing copywriter author' },
  { id: 'share', label: 'Social Media', category: 'creative', keywords: 'network digital content' },
  // Tech, Engineering & Product
  { id: 'code', label: 'Developer', category: 'tech', keywords: 'programming software web' },
  { id: 'laptop', label: 'Digital', category: 'tech', keywords: 'computer remote tech' },
  { id: 'smartphone', label: 'Mobile', category: 'tech', keywords: 'app ios android' },
  { id: 'database', label: 'Data', category: 'tech', keywords: 'backend sql cloud' },
  { id: 'cpu', label: 'AI / Systems', category: 'tech', keywords: 'machine learning hardware' },
  { id: 'shield', label: 'Security', category: 'tech', keywords: 'cyber compliance audit trust' },
  { id: 'wrench', label: 'Engineering', category: 'tech', keywords: 'technical maintenance build' },
  { id: 'layers', label: 'Product', category: 'tech', keywords: 'architecture stack ui' },
  { id: 'rocket', label: 'Startup', category: 'tech', keywords: 'launch innovation venture' },
  { id: 'lightbulb', label: 'Innovation', category: 'tech', keywords: 'ideas consulting research' },
  // Specialist
  { id: 'heart', label: 'Wellness', category: 'specialist', keywords: 'care social ngo health' },
  { id: 'stethoscope', label: 'Healthcare', category: 'specialist', keywords: 'medical doctor nurse clinic' },
  { id: 'scale', label: 'Legal', category: 'specialist', keywords: 'law lawyer notary justice' },
  { id: 'home', label: 'Property', category: 'specialist', keywords: 'real estate architecture interior' },
  { id: 'leaf', label: 'Sustainability', category: 'specialist', keywords: 'eco green agriculture' },
  { id: 'star', label: 'Excellence', category: 'specialist', keywords: 'top rated quality highlight' },
  { id: 'checkBadge', label: 'Certified', category: 'specialist', keywords: 'verified license qa' },
  { id: 'message', label: 'Consulting', category: 'specialist', keywords: 'communication support chat' },
];

export function PortfolioIcon({
  name,
  ...props
}: IconProps & { name: PortfolioIconId | string }) {
  const IconComponent =
    PORTFOLIO_ICON_MAP[name as PortfolioIconId] ?? PORTFOLIO_ICON_MAP.compass;
  return <IconComponent {...props} />;
}
