import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';

interface MotionCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

export function MotionCard({ children, className = '', intensity = 5 }: MotionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const canTilt = window.matchMedia(
      '(pointer: fine) and (prefers-reduced-motion: no-preference)',
    ).matches;
    if (!canTilt) return;

    const rotateXTo = gsap.quickTo(el, 'rotationX', { duration: 0.35, ease: 'power3.out' });
    const rotateYTo = gsap.quickTo(el, 'rotationY', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    const onPointerMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      rotateXTo(-py * intensity);
      rotateYTo(px * intensity);
      yTo(-4);
    };

    const onPointerLeave = () => {
      rotateXTo(0);
      rotateYTo(0);
      yTo(0);
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', onPointerLeave);

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [intensity]);

  return (
    <div style={{ perspective: '900px' }}>
      <div ref={cardRef} className={`motion-card ${className}`}>
        {children}
      </div>
    </div>
  );
}
