import { useEffect, useRef, useSyncExternalStore } from 'react';

import { confirmStore } from './confirm-store';

/**
 * The one modal dialog behind `confirmAction()`. Native <dialog>: Esc cancels, focus
 * stays inside. Mounted once, in app/App.tsx.
 */
export function ConfirmHost() {
  const request = useSyncExternalStore(
    confirmStore.subscribe,
    confirmStore.getSnapshot,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (request && !dialog.open) {
      dialog.showModal();
      // Risky action ⇒ start on Cancel, so Enter does not delete by accident.
      dialog
        .querySelector<HTMLButtonElement>(
          request.danger ? '[data-cancel]' : '[data-confirm]',
        )
        ?.focus();
    }
    if (!request && dialog.open) dialog.close();
  }, [request]);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      onClose={() => confirmStore.answer(false)}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (e.target === e.currentTarget) confirmStore.answer(false);
      }}
    >
      {request && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            confirmStore.answer(true);
          }}
        >
          <h3 id="confirm-title">{request.title}</h3>
          {request.body && <p className="confirm-body">{request.body}</p>}
          <div className="row end">
            <button
              type="button"
              data-cancel
              onClick={() => confirmStore.answer(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              data-confirm
              className={request.danger ? 'danger-solid' : 'primary'}
            >
              {request.confirmLabel ?? 'OK'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
