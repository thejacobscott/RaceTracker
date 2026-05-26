import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Focus trap for modal-style overlays. Keeps Tab cycling within the
 * referenced container while `active` is true, and restores focus to
 * whatever element was focused before the trap engaged on unmount.
 *
 * The hook does NOT set initial focus — the caller controls that with
 * its own ref + useEffect. This lets each modal decide whether to focus
 * the close button (forms), the cancel button (destructive dialogs), or
 * the first input field.
 *
 * Usage:
 *   const trapRef = useFocusTrap<HTMLDivElement>(open);
 *   return <div ref={trapRef} role="dialog">...</div>;
 */
export function useFocusTrap<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (!active) return;
    const container = ref.current;
    if (!container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (el) => !el.hasAttribute('aria-hidden') && el.offsetParent !== null,
      );

      if (focusable.length === 0) {
        // Nothing to focus inside; swallow Tab so it can't escape the trap.
        e.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeEl = document.activeElement as HTMLElement | null;
      const insideContainer = activeEl && container.contains(activeEl);

      if (e.shiftKey) {
        // Shift+Tab from the first element (or from outside) wraps to last.
        if (activeEl === first || !insideContainer) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab from the last element (or from outside) wraps to first.
        if (activeEl === last || !insideContainer) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      // Restore focus only if the trigger element is still in the DOM.
      if (previouslyFocused && document.body.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [active]);

  return ref;
}
