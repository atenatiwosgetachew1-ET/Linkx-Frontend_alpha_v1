// Keeps the keyboard inside an open dialog (workspace B gap 18, 2026-12-26):
// Tab and Shift+Tab go round its own controls, and focus that escapes
// (a click on the page behind, say) is brought back. Where the focus was
// before goes back to it when the dialog closes. As Modal.jsx does for the
// windows' own dialogs; for the closing and restore questions, which are
// laid out as the confirmation box.
import { useEffect } from 'react';

const FOCUSABLE = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])',
].join(',');

const focusablesOf = (root) => Array.from(root.querySelectorAll(FOCUSABLE));

// ref: the dialog element.
export function useDialogFocusTrap(ref) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    const before = document.activeElement;
    if (!dialog.contains(document.activeElement)) (focusablesOf(dialog)[0] || dialog).focus?.();
    const onKeyDown = (event) => {
      if (event.key !== 'Tab') return;
      const items = focusablesOf(dialog);
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const inside = dialog.contains(document.activeElement);
      if (event.shiftKey && (!inside || document.activeElement === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (!inside || document.activeElement === last)) {
        event.preventDefault();
        first.focus();
      }
    };
    const onFocusIn = (event) => {
      if (dialog.contains(event.target)) return;
      // Another dialog opened above this one keeps its own focus.
      if (event.target?.closest?.('[aria-modal="true"]')) return;
      (focusablesOf(dialog)[0] || dialog).focus?.();
    };
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusin', onFocusIn, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('focusin', onFocusIn, true);
      if (before && typeof before.focus === 'function' && document.contains(before)) before.focus();
    };
  }, [ref]);
}
