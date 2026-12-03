import type { CSSProperties } from 'react';
import type { LogoDisplayStyle } from '../types/cms';

export interface LogoFrameResolution {
  containerClass: string;
  mediaClass: string;
  mediaStyle?: CSSProperties;
}

interface ResolveLogoOptions {
  context: 'software' | 'education';
  isDarkCard?: boolean;
  isPresetSvg?: boolean;
  previewInCms?: boolean;
}

export function hasCustomLogoStyle(style?: LogoDisplayStyle): boolean {
  if (!style) return false;
  return Boolean(
    (style.size && style.size !== 'md') ||
      (style.shape && style.shape !== 'rounded') ||
      (style.bg && style.bg !== 'auto') ||
      (style.fit && style.fit !== 'contain') ||
      Boolean(style.padding) ||
      (typeof style.zoom === 'number' && style.zoom !== 100),
  );
}

export function resolveLogoFrameClasses(
  style: LogoDisplayStyle | undefined,
  options: ResolveLogoOptions,
): LogoFrameResolution {
  const { context, isDarkCard = false, isPresetSvg = false, previewInCms = false } = options;

  const size = style?.size ?? 'md';
  const shape = style?.shape ?? 'rounded';
  const bg = style?.bg ?? 'auto';
  const fit = style?.fit ?? 'contain';
  const padding = style?.padding ?? (context === 'education' ? 'md' : isPresetSvg ? 'none' : 'sm');
  const zoom =
    typeof style?.zoom === 'number' && Number.isFinite(style.zoom)
      ? Math.min(160, Math.max(70, Math.round(style.zoom)))
      : 100;

  const sizeClass =
    context === 'education'
      ? size === 'sm'
        ? 'w-11 h-11 sm:w-12 sm:h-12'
        : size === 'lg'
          ? 'w-16 h-16 sm:w-18 sm:h-18'
          : 'w-13 h-13 sm:w-14 sm:h-14'
      : size === 'sm'
        ? 'w-7 h-7'
        : size === 'lg'
          ? 'w-10 h-10'
          : 'w-8 h-8';

  const shapeClass =
    shape === 'circle'
      ? 'rounded-full'
      : shape === 'square'
        ? context === 'education'
          ? 'rounded-md'
          : 'rounded-[4px]'
        : shape === 'none'
          ? 'rounded-none'
          : context === 'education'
            ? 'rounded-2xl'
            : 'rounded-lg';

  const paddingClass =
    padding === 'none'
      ? 'p-0'
      : padding === 'sm'
        ? 'p-1'
        : context === 'education'
          ? 'p-1.5 sm:p-2'
          : 'p-1.5';

  let bgClass = '';
  if (bg === 'transparent') {
    bgClass = 'bg-transparent';
  } else if (bg === 'white') {
    bgClass =
      shape === 'none'
        ? 'bg-white'
        : isDarkCard
          ? 'bg-white border border-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.22)]'
          : 'bg-white border border-black/10';
  } else if (bg === 'dark') {
    bgClass =
      shape === 'none' ? 'bg-[#16241C]' : 'bg-[#16241C] border border-white/15';
  } else {
    // Auto background
    if (shape === 'none') {
      bgClass = 'bg-transparent';
    } else if (context === 'education') {
      if (previewInCms) {
        bgClass = isDarkCard
          ? 'bg-white border border-[#CFD2BF]'
          : 'bg-[#FAF9F2] border border-[#CFD2BF]';
      } else {
        bgClass = isDarkCard
          ? 'bg-white border border-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.22)]'
          : 'bg-[var(--t-canvas-soft)] border border-[var(--t-border)]';
      }
    } else {
      bgClass = isPresetSvg ? 'bg-transparent' : 'bg-white border border-black/10';
    }
  }

  const containerClass = `inline-flex items-center justify-center shrink-0 overflow-hidden ${sizeClass} ${shapeClass} ${paddingClass} ${bgClass}`;
  const mediaClass = `w-full h-full block ${fit === 'cover' ? 'object-cover' : 'object-contain'}`;
  const mediaStyle: CSSProperties | undefined =
    zoom !== 100 ? { transform: `scale(${(zoom / 100).toFixed(2)})` } : undefined;

  return { containerClass, mediaClass, mediaStyle };
}
