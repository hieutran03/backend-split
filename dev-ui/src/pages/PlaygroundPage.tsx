import {
  EventLog,
  PlaygroundChat,
  usePlaygroundChat,
} from '@/features/engine-playground';
import { useDocumentTitle } from '@/shared/hooks/use-document-title';

/**
 * One chat turn through `useChat` against the dev route `POST /dev/engine/turns`:
 * left, what a user sees; right, every raw V3 event with its arrival time.
 */
export function PlaygroundPage() {
  const { chat, log, clearLog } = usePlaygroundChat();
  useDocumentTitle('Engine stream');
  return (
    <div className="playground-page">
      <PlaygroundChat chat={chat} />
      <EventLog entries={log} onClear={clearLog} />
    </div>
  );
}
