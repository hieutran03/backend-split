import { useSyncExternalStore } from 'react';

import { CopyButton } from './CopyButton';
import { toastStore } from './toast-store';

/** Bottom-right stack of toasts. Mounted once, in app/App.tsx. */
export function Toaster() {
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
  );
  return (
    <div className="toaster" role="region" aria-label="Notifications">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast-${t.tone}`}
          role={t.tone === 'error' ? 'alert' : 'status'}
        >
          <div className="toast-body">
            <strong>
              {t.title}
              {t.count > 1 && <span className="toast-count"> ×{t.count}</span>}
            </strong>
            {t.detail && <div className="toast-detail">{t.detail}</div>}
          </div>
          <div className="toast-actions">
            {t.action && (
              <button
                className="link"
                onClick={() => {
                  t.action?.run();
                  toastStore.dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            {t.tone === 'error' && (
              <CopyButton
                text={[t.title, t.detail].filter(Boolean).join('\n')}
                label="Copy"
              />
            )}
            <button
              className="icon-button"
              aria-label="Dismiss"
              title="Dismiss"
              onClick={() => toastStore.dismiss(t.id)}
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
