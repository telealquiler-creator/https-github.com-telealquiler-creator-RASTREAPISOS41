import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

interface PageMotionWrapperProps {
  children: ReactNode;
  className?: string;
  testId?: string;
  /** Keep the first section immediately visible on mount with a gentle entrance */
  keepHeroVisible?: boolean;
}

const REVEAL_CLASSES = ['rp-reveal', 'rp-reveal-left', 'rp-reveal-right'] as const;

function hasAnyRevealClass(el: HTMLElement): boolean {
  return (
    el.classList.contains('rp-reveal') ||
    el.classList.contains('rp-reveal-left') ||
    el.classList.contains('rp-reveal-right')
  );
}

/**
 * Reusable scroll-progress hairline + IntersectionObserver reveal choreography
 * mirroring HomeLandingView across all informational and Inicio sub-pages.
 */
export function PageMotionWrapper({
  children,
  className = 'bg-white text-[#06143d]',
  testId,
  keepHeroVisible = true,
}: PageMotionWrapperProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Smooth top reading progress hairline driven by scroll + resize
  useEffect(() => {
    let raf = 0;
    const updateScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        setScrollProgress(
          max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
        );
      });
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // Automatically wire below-the-fold sections & card grids for scroll-reveal motion
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const revealSection = (el: HTMLElement) => {
      el.classList.add('rp-reveal-visible');
    };

    const prepareNodes = () => {
      const topSections = Array.from(root.querySelectorAll<HTMLElement>(':scope > section'));
      const customReveals = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));

      // Gently animate the first hero immediately without ever hiding it
      if (keepHeroVisible && topSections[0]) {
        const hero = topSections[0];
        hero.classList.add('rp-reveal-visible');
        const heroImgs = hero.querySelectorAll<HTMLImageElement>('img');
        heroImgs.forEach((img) => {
          img.classList.add('transition-transform', 'duration-700', 'ease-out', 'hover:scale-[1.03]');
        });
      }

      const targets: HTMLElement[] = [];

      topSections.forEach((section, idx) => {
        if (keepHeroVisible && idx === 0) return;

        // Alternate subtle directional/vertical reveals matching HomeLandingView rhythm
        if (!hasAnyRevealClass(section) && !section.hasAttribute('data-reveal-skip')) {
          const variant =
            section.getAttribute('data-reveal') === 'left'
              ? 'rp-reveal-left'
              : section.getAttribute('data-reveal') === 'right'
              ? 'rp-reveal-right'
              : REVEAL_CLASSES[idx % 3 === 0 ? 0 : idx % 2 === 1 ? 1 : 2];
          section.classList.add(variant);
          section.setAttribute('data-reveal', '');
        }

        // Tag cards inside grids for domino stagger + subtle hover lift
        const cardCandidates = section.querySelectorAll<HTMLElement>(
          ':scope article, :scope figure, :scope [data-motion-card]'
        );
        cardCandidates.forEach((card, cardIdx) => {
          if (!card.hasAttribute('data-stagger')) {
            card.setAttribute('data-stagger', '');
            card.style.setProperty('--rp-i', String(Math.min(cardIdx, 8)));
          }
          card.classList.add('rp-hover-lift');
        });

        targets.push(section);
      });

      customReveals.forEach((node) => {
        if (!hasAnyRevealClass(node)) {
          const dir = node.getAttribute('data-reveal');
          if (dir === 'left') node.classList.add('rp-reveal-left');
          else if (dir === 'right') node.classList.add('rp-reveal-right');
          else node.classList.add('rp-reveal');
        }
        if (!targets.includes(node)) {
          targets.push(node);
        }
      });

      return targets;
    };

    const targets = prepareNodes();

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach(revealSection);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealSection(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    const observePending = (list: HTMLElement[]) => {
      const vh = window.innerHeight || 900;
      list.forEach((node) => {
        if (node.classList.contains('rp-reveal-visible')) return;
        const rect = node.getBoundingClientRect();
        // Reveal immediately if already above or well inside the current viewport
        if (rect.top < vh * 0.92) {
          revealSection(node);
        } else {
          observer.observe(node);
        }
      });
    };

    observePending(targets);

    // Re-scan if dynamic sections mount (e.g., admin management panel toggled open)
    const mutationObserver = new MutationObserver(() => {
      const refreshed = prepareNodes();
      observePending(refreshed);
    });
    mutationObserver.observe(root, { childList: true });

    // Safety net on scroll for fast programmatic jumps
    const handleScrollReveal = () => {
      const vh = window.innerHeight || 900;
      root.querySelectorAll<HTMLElement>('[data-reveal]:not(.rp-reveal-visible)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96) {
          revealSection(el);
          observer.unobserve(el);
        }
      });
    };
    window.addEventListener('scroll', handleScrollReveal, { passive: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('scroll', handleScrollReveal);
    };
  }, [keepHeroVisible]);

  return (
    <div
      ref={rootRef}
      data-testid={testId}
      className={`w-full min-w-0 overflow-x-clip ${className}`}
      style={{ '--rp-scroll': String(scrollProgress) } as CSSProperties}
    >
      {/* Subtle fixed top reading progress hairline matching HomeLandingView */}
      <div
        aria-hidden="true"
        data-testid={testId ? `${testId}-scroll-progress` : 'page-scroll-progress'}
        className="rp-scroll-progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
      {children}
    </div>
  );
}
