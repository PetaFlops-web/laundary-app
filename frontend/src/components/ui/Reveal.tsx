import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

type RevealVariant = 'up' | 'scale' | 'fade';

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delayMs?: number;
  className?: string;
}

const HIDDEN_CLASSES: Record<RevealVariant, string> = {
  up: 'opacity-0 translate-y-3.5',
  scale: 'opacity-0 scale-[0.97] translate-y-2',
  fade: 'opacity-0',
};

function canSkipRevealAnimation(): boolean {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return true;
  }
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

/**
 * Scroll-reveal wrapper backed by IntersectionObserver (fires once, GPU-composited).
 */
export function Reveal({
  children,
  variant = 'up',
  delayMs = 0,
  className,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(canSkipRevealAnimation);

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={cn(
        'transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:scale-100 print:opacity-100 print:translate-y-0 print:scale-100',
        visible ? 'opacity-100 translate-y-0 scale-100' : HIDDEN_CLASSES[variant],
        className,
      )}
    >
      {children}
    </div>
  );
}
