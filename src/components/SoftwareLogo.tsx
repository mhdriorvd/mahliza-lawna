import type { LogoDisplayStyle, SoftwareLogoPresetId } from '../types/cms';
import { resolveLogoFrameClasses } from '../utils/logoStyle';
import { sanitizeImageSrc } from '../utils/url';

export interface SoftwareLogoPresetMeta {
  id: SoftwareLogoPresetId;
  label: string;
}

export const SOFTWARE_LOGO_PRESETS: readonly SoftwareLogoPresetMeta[] = [
  { id: 'ms-word', label: 'Microsoft Word' },
  { id: 'ms-excel', label: 'Microsoft Excel' },
  { id: 'ms-powerpoint', label: 'Microsoft PowerPoint' },
  { id: 'ms-office', label: 'Microsoft Office / 365' },
  { id: 'google-workspace', label: 'Google Workspace' },
  { id: 'google-docs', label: 'Google Docs' },
  { id: 'google-sheets', label: 'Google Sheets' },
  { id: 'canva', label: 'Canva' },
  { id: 'capcut', label: 'CapCut' },
  { id: 'figma', label: 'Figma' },
  { id: 'notion', label: 'Notion' },
  { id: 'photoshop', label: 'Adobe Photoshop' },
  { id: 'illustrator', label: 'Adobe Illustrator' },
  { id: 'premiere', label: 'Adobe Premiere Pro' },
  { id: 'trello', label: 'Trello' },
  { id: 'slack', label: 'Slack' },
  { id: 'zoom', label: 'Zoom' },
  { id: 'vscode', label: 'VS Code' },
  { id: 'sap', label: 'SAP' },
  { id: 'generic', label: 'Default Initials Badge' },
] as const;

interface SoftwareLogoProps {
  presetLogo?: SoftwareLogoPresetId;
  customLogo?: string;
  logoStyle?: LogoDisplayStyle;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  previewInCms?: boolean;
}

function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'SW';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function PresetSvgMark({ id, name }: { id: SoftwareLogoPresetId; name: string }) {
  switch (id) {
    case 'ms-word':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#185ABD" />
          <rect x="14" y="6" width="12" height="20" rx="2" fill="#41A5EE" opacity="0.35" />
          <rect x="16" y="10" width="8" height="2" rx="1" fill="#FFFFFF" opacity="0.85" />
          <rect x="16" y="15" width="8" height="2" rx="1" fill="#FFFFFF" opacity="0.85" />
          <rect x="16" y="20" width="6" height="2" rx="1" fill="#FFFFFF" opacity="0.85" />
          <rect x="4" y="8" width="14" height="16" rx="3" fill="#103F91" />
          <path
            d="M6.8 11.8h2l1.1 5.3 1.2-5.3h1.6l1.2 5.3 1.1-5.3h1.9l-2 8.4h-1.8l-1.2-5.1-1.2 5.1H8.9l-2.1-8.4Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'ms-excel':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#107C41" />
          <rect x="15" y="7" width="11" height="5" rx="1" fill="#33C481" />
          <rect x="15" y="13.5" width="11" height="5" rx="1" fill="#21A366" />
          <rect x="15" y="20" width="11" height="5" rx="1" fill="#185C37" />
          <rect x="4" y="8" width="14" height="16" rx="3" fill="#0B5A2F" />
          <path
            d="M7.6 11.8h2.2l1.3 2.5 1.3-2.5h2.2l-2.3 4.1 2.4 4.3h-2.2l-1.4-2.7-1.4 2.7H7.5l2.4-4.3-2.3-4.1Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'ms-powerpoint':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#C43E1C" />
          <circle cx="19" cy="16" r="8" fill="#ED6C47" />
          <path d="M19 8a8 8 0 0 1 8 8h-8V8Z" fill="#FF8F6B" />
          <rect x="4" y="8" width="14" height="16" rx="3" fill="#A92B15" />
          <path
            d="M8.3 11.7h3.3c1.9 0 3.1 1 3.1 2.7s-1.2 2.7-3.1 2.7h-1.3v3.1h-2v-8.5Zm2 1.6v2.2h1.2c.8 0 1.3-.4 1.3-1.1s-.5-1.1-1.3-1.1h-1.2Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'ms-office':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#FFFFFF" stroke="#E2E4D7" />
          <rect x="7" y="7" width="8" height="8" rx="1.2" fill="#F25022" />
          <rect x="17" y="7" width="8" height="8" rx="1.2" fill="#7FBA00" />
          <rect x="7" y="17" width="8" height="8" rx="1.2" fill="#00A4EF" />
          <rect x="17" y="17" width="8" height="8" rx="1.2" fill="#FFB900" />
        </svg>
      );

    case 'google-workspace':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#FFFFFF" stroke="#E2E4D7" />
          <path
            d="M24.5 16.2c0-.7-.1-1.3-.2-1.9H16v3.7h4.8c-.2 1.1-.9 2.1-1.8 2.8v2.3h3c1.7-1.6 2.5-4 2.5-6.9Z"
            fill="#4285F4"
          />
          <path
            d="M16 25c2.4 0 4.5-.8 6-2.2l-3-2.3c-.8.6-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H8v2.4C9.5 23.1 12.5 25 16 25Z"
            fill="#34A853"
          />
          <path
            d="M11 17.7c-.2-.6-.3-1.1-.3-1.7s.1-1.2.3-1.7v-2.4H8A8.9 8.9 0 0 0 7 16c0 1.4.3 2.8 1 4.1l3-2.4Z"
            fill="#FBBC05"
          />
          <path
            d="M16 10.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6C20.5 7.9 18.4 7 16 7c-3.5 0-6.5 1.9-8 4.9l3 2.4c.7-2.1 2.7-3.7 5-3.7Z"
            fill="#EA4335"
          />
        </svg>
      );

    case 'google-docs':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#4285F4" />
          <path d="M10 7h8.5L23 11.5V24a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" fill="#FFFFFF" />
          <path d="M18.5 7v4.5H23L18.5 7Z" fill="#A8C7FA" />
          <rect x="11.5" y="14.5" width="9" height="1.8" rx="0.9" fill="#4285F4" />
          <rect x="11.5" y="18" width="9" height="1.8" rx="0.9" fill="#4285F4" />
          <rect x="11.5" y="21.5" width="6" height="1.8" rx="0.9" fill="#4285F4" />
        </svg>
      );

    case 'google-sheets':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#0F9D58" />
          <path d="M10 7h8.5L23 11.5V24a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" fill="#FFFFFF" />
          <path d="M18.5 7v4.5H23L18.5 7Z" fill="#87CEAC" />
          <rect x="11.5" y="14.5" width="9" height="7.5" rx="1" fill="none" stroke="#0F9D58" strokeWidth="1.5" />
          <path d="M11.5 18.2h9M16 14.5v7.5" stroke="#0F9D58" strokeWidth="1.5" />
        </svg>
      );

    case 'canva':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="sw-canva-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="55%" stopColor="#3D6DF2" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="28" height="28" rx="14" fill="url(#sw-canva-grad)" />
          <path
            d="M21 18.9c-.8 1.6-2.4 2.9-4.5 2.9-3.1 0-5.1-2.2-5.1-5.5 0-3.7 2.4-6.4 5.6-6.4 1.8 0 3.2.8 3.6 2.1.3.9-.3 1.7-1.2 1.7-.7 0-1.1-.4-1.3-1-.2-.5-.6-.8-1.3-.8-1.7 0-2.9 1.7-2.9 4.3 0 2.2 1.1 3.5 2.8 3.5 1.2 0 2.1-.6 2.7-1.6.4-.6 1.2-.7 1.6-.2.4.4.4 1 .0 1Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'capcut':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#121417" />
          <path
            d="M8.5 10.5h9.5a2 2 0 0 1 2 2v1.2l3.5-2.1v8.8L20 18.3v1.2a2 2 0 0 1-2 2H8.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M8.5 10.5l11.5 11M20 10.5l-11.5 11" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'figma':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#1E1E1E" />
          <path d="M12.7 13.3h3.3V7.5h-3.3a2.9 2.9 0 0 0 0 5.8Z" fill="#F24E1E" />
          <path d="M16 7.5v5.8h3.3a2.9 2.9 0 1 0 0-5.8H16Z" fill="#FF7262" />
          <path d="M12.7 19.1h3.3v-5.8h-3.3a2.9 2.9 0 1 0 0 5.8Z" fill="#A259FF" />
          <circle cx="18.9" cy="16.2" r="2.9" fill="#1ABCFE" />
          <path d="M12.7 24.9a2.9 2.9 0 0 0 3.3-2.9v-2.9h-3.3a2.9 2.9 0 0 0 0 5.8Z" fill="#0ACF83" />
        </svg>
      );

    case 'notion':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2.5" y="2.5" width="27" height="27" rx="6.5" fill="#FFFFFF" stroke="#191919" strokeWidth="2" />
          <path
            d="M10.5 22.5V9.5h2.4l6.2 8.4V9.5h2.4v13h-2.3l-6.3-8.6v8.6h-2.4Z"
            fill="#191919"
          />
        </svg>
      );

    case 'photoshop':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2.5" y="2.5" width="27" height="27" rx="6.5" fill="#001E36" stroke="#31A8FF" strokeWidth="1.5" />
          <text
            x="16"
            y="20.5"
            textAnchor="middle"
            fill="#31A8FF"
            fontSize="12.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            Ps
          </text>
        </svg>
      );

    case 'illustrator':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2.5" y="2.5" width="27" height="27" rx="6.5" fill="#330000" stroke="#FF9A00" strokeWidth="1.5" />
          <text
            x="16"
            y="20.5"
            textAnchor="middle"
            fill="#FF9A00"
            fontSize="12.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            Ai
          </text>
        </svg>
      );

    case 'premiere':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2.5" y="2.5" width="27" height="27" rx="6.5" fill="#00005B" stroke="#9999FF" strokeWidth="1.5" />
          <text
            x="16"
            y="20.5"
            textAnchor="middle"
            fill="#9999FF"
            fontSize="12.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            Pr
          </text>
        </svg>
      );

    case 'trello':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#0079BF" />
          <rect x="7" y="7" width="7.5" height="16.5" rx="2" fill="#FFFFFF" />
          <rect x="17.5" y="7" width="7.5" height="11" rx="2" fill="#FFFFFF" />
        </svg>
      );

    case 'slack':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#FFFFFF" stroke="#E2E4D7" />
          <rect x="8" y="13.2" width="6.5" height="2.6" rx="1.3" fill="#36C5F0" />
          <circle cx="13.2" cy="10.2" r="1.4" fill="#36C5F0" />
          <rect x="16.2" y="8" width="2.6" height="6.5" rx="1.3" fill="#2EB67D" />
          <circle cx="21.8" cy="13.2" r="1.4" fill="#2EB67D" />
          <rect x="17.5" y="16.2" width="6.5" height="2.6" rx="1.3" fill="#ECB22E" />
          <circle cx="18.8" cy="21.8" r="1.4" fill="#ECB22E" />
          <rect x="13.2" y="17.5" width="2.6" height="6.5" rx="1.3" fill="#E01E5A" />
          <circle cx="10.2" cy="18.8" r="1.4" fill="#E01E5A" />
        </svg>
      );

    case 'zoom':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#2D8CFF" />
          <rect x="7" y="11" width="12.5" height="10" rx="2.5" fill="#FFFFFF" />
          <path d="M20.5 14l4.5-2.7v9.4L20.5 18v-4Z" fill="#FFFFFF" />
        </svg>
      );

    case 'vscode':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#FFFFFF" stroke="#E2E4D7" />
          <path d="M21 7.2l4 1.9v13.8l-4 1.9V7.2Z" fill="#1F9CF0" />
          <path d="M21 7.2L10.3 17.3l-2.8-2.1 13.5-8Z" fill="#007ACC" />
          <path d="M21 24.8L10.3 14.7l-2.8 2.1 13.5 8Z" fill="#0065A9" />
          <path d="M7.5 15.2l2.8 2.1-2.8 2.1v-4.2Z" fill="#007ACC" />
        </svg>
      );

    case 'sap':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <path d="M2 8a4 4 0 0 1 4-4h24L20 28H6a4 4 0 0 1-4-4V8Z" fill="#0070F2" />
          <text
            x="13.5"
            y="19.8"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            SAP
          </text>
        </svg>
      );

    case 'generic':
    default:
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#16241C" />
          <text
            x="16"
            y="20"
            textAnchor="middle"
            fill="#BFF16A"
            fontSize="11"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {getInitials(name)}
          </text>
        </svg>
      );
  }
}

export function SoftwareLogo({
  presetLogo = 'generic',
  customLogo,
  logoStyle,
  name,
  size,
  previewInCms = false,
}: SoftwareLogoProps) {
  const safeCustom = sanitizeImageSrc(customLogo ?? '');
  const effectiveStyle: LogoDisplayStyle | undefined =
    size && !logoStyle?.size ? { ...(logoStyle ?? {}), size } : logoStyle;

  if (safeCustom) {
    const resolved = resolveLogoFrameClasses(effectiveStyle, {
      context: 'software',
      isPresetSvg: false,
      previewInCms,
    });
    return (
      <span className={resolved.containerClass}>
        <img
          src={safeCustom}
          alt=""
          loading="lazy"
          decoding="async"
          className={resolved.mediaClass}
          style={resolved.mediaStyle}
        />
      </span>
    );
  }

  const resolved = resolveLogoFrameClasses(effectiveStyle, {
    context: 'software',
    isPresetSvg: true,
    previewInCms,
  });

  return (
    <span className={resolved.containerClass}>
      <span className="w-full h-full block" style={resolved.mediaStyle}>
        <PresetSvgMark id={presetLogo} name={name} />
      </span>
    </span>
  );
}

interface StarRatingProps {
  rating: number;
  className?: string;
}

export function StarRating({ rating, className = '' }: StarRatingProps) {
  const clamped = Math.min(5, Math.max(0, Math.round(rating)));
  if (clamped <= 0) return null;

  return (
    <span
      role="img"
      aria-label={`Proficiency ${clamped} out of 5`}
      className={`inline-flex items-center gap-0.5 ${className}`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= clamped;
        return (
          <svg
            key={star}
            viewBox="0 0 20 20"
            className={`w-3.5 h-3.5 shrink-0 ${
              filled ? 'text-[#D99B00]' : 'text-[#CFCFC2]'
            }`}
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.96a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 0 0-.364 1.118l1.287 3.96c.3.921-.755 1.688-1.54 1.118l-3.367-2.447a1 1 0 0 0-1.176 0l-3.367 2.447c-.785.57-1.84-.197-1.54-1.118l1.287-3.96a1 1 0 0 0-.364-1.118L2.063 9.387c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.96Z" />
          </svg>
        );
      })}
    </span>
  );
}
