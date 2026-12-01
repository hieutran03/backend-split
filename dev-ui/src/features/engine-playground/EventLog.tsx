import type { V3StreamEvent } from '@/shared/api/contract';
import type { LogEntry } from './use-playground-chat';

/** A gap this long between two events is flagged: buffering shows up here. */
const SLOW_GAP_MS = 1000;

/**
 * Raw V3 events in arrival order, with the time since the request started and the
 * gap since the previous event. If every event lands at the same millisecond at the
 * end, something between the Engine and the browser buffers the stream.
 */
export function EventLog({ entries }: { entries: readonly LogEntry[] }) {
  const gaps = gapsBetweenEvents(entries);
  return (
    <table className="table small event-log">
      <thead>
        <tr>
          <th>+ms</th>
          <th>gap</th>
          <th>seq</th>
          <th>type</th>
          <th>data</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry, index) => {
          if (entry.kind === 'open') {
            return (
              <tr key={index} className="log-open">
                <td colSpan={5}>
                  ▶ POST /dev/engine/turns <code>{entry.message}</code>
                </td>
              </tr>
            );
          }
          if (entry.kind === 'close') {
            return (
              <tr key={index} className="log-close">
                <td>{entry.elapsedMs}</td>
                <td colSpan={4}>■ {entry.outcome}</td>
              </tr>
            );
          }
          const gap = gaps[index] ?? 0;
          return (
            <tr key={index}>
              <td>{entry.elapsedMs}</td>
              <td className={gap >= SLOW_GAP_MS ? 'warn' : ''}>{gap}</td>
              <td>{entry.event.seq}</td>
              <td>
                <code>{entry.event.type}</code>
              </td>
              <td className="clip">{summarize(entry.event)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Milliseconds since the previous event of the same turn (a new turn restarts at 0). */
function gapsBetweenEvents(entries: readonly LogEntry[]): number[] {
  let previous = 0;
  return entries.map((entry) => {
    if (entry.kind === 'open') previous = 0;
    if (entry.kind !== 'event') return 0;
    const gap = entry.elapsedMs - previous;
    previous = entry.elapsedMs;
    return gap;
  });
}

function summarize(event: V3StreamEvent): string {
  switch (event.type) {
    case 'message_delta':
    case 'reasoning_delta':
      return JSON.stringify(event.data.delta);
    case 'heartbeat':
      return '';
    default:
      return JSON.stringify(event.data);
  }
}
