import { useEffect, useRef, type ReactNode } from 'react';
import { useFocusTrap } from '@/lib/useFocusTrap';

interface ConfirmDialogProps {
  open: boolean;
  /** Sentence-case heading shown at the top of the dialog. */
  title: string;
  /** Optional body — short explanation under the title. String or rich content. */
  body?: ReactNode;
  /** Confirm button label. Default: "Delete". */
  confirmLabel?: string;
  /** Cancel button label. Default: "Cancel". */
  cancelLabel?: string;
  /**
   * Destructive style — confirm button rendered in the --danger token.
   * Default: true (most uses are destructive). Pass false for a benign confirm.
   */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Editorial confirm dialog — replaces native `confirm()`. Cream paper,
 * hairline border, two buttons. Cancel auto-focuses (safe default for
 * destructive actions); Esc and click-outside both fire `onCancel`.
 *
 * The caller owns the open/close state. Pass `open={true}` to show.
 * `onConfirm` and `onCancel` should close the dialog by toggling that state.
 *
 * Note: full focus-trap (keeping Tab cycling within the dialog) is wired
 * via the modal trap primitive in Sprint 2. This component provides the
 * minimum a11y surface today: role="dialog", aria-modal, Esc handling,
 * initial focus on the safe button.
 */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const trapRef = useFocusTrap<HTMLDivElement>(open);

  useEffect(() => {
    if (!open) return;

    // Auto-focus the cancel button so a stray Enter doesn't confirm a destructive action.
    cancelRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel();
      }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onCancel]);

  if (!open) return null;

  const confirmClasses = destructive
    ? 'border border-danger text-danger hover:bg-danger hover:text-paper'
    : 'border border-ink text-ink hover:bg-ink hover:text-paper';

  return (
    <div
      className="fixed inset-0 z-[60] bg-paper/85 backdrop-blur-sm overflow-y-auto"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        ref={trapRef}
        className="my-16 md:my-24 mx-4 md:mx-auto md:max-w-[440px] bg-paper border border-rule"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-6 md:px-8 pt-6 md:pt-8 pb-4 border-b border-rule">
          <h2
            id="confirm-dialog-title"
            className="font-display text-h3-lg leading-tight"
          >
            {title}
          </h2>
        </header>

        {body && (
          <div className="px-6 md:px-8 py-5 text-body text-ink-muted">
            {body}
          </div>
        )}

        <footer className="px-6 md:px-8 py-5 border-t border-rule flex items-center justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="caps px-4 py-2 text-ink-muted hover:text-ink whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`caps px-4 py-2 whitespace-nowrap transition-colors ${confirmClasses}`}
          >
            {confirmLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
