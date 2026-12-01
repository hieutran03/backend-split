import { SessionPanel } from '@/features/auth';
import { useDocumentTitle } from '@/shared/hooks/use-document-title';

export function SessionPage() {
  useDocumentTitle('Session');
  return (
    <main className="session-page">
      <SessionPanel />
    </main>
  );
}
