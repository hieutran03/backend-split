import { Fragment, useState } from 'react';

import type { V3StreamEvent } from '@/shared/api/contract';
import { formatDuration } from '@/shared/format';
import { useStickToBottom } from '@/shared/hooks/use-stick-to-bottom';
import { usePersistentState } from '@/shared/hooks/use-persistent-state';
import { EmptyState } from '@/shared/ui/States';
import {
  annotate,
  eventTone,
  isNoise,
  TERMINAL_TYPES,
  type LogEntry,
  type NoiseFilter,
} from './event-log-model';

/** A gap this long between two events is flagged: buffering shows up here. */
const SLOW_GAP_MS = 1000;

const isFilterList = (value: unknown): value is NoiseFilter[] =>
  Array.isArray(value) &&
  value.every((v) => v === 'heartbeat' || v === 'deltas');

/**
 * Raw V3 events in arrival order, with the time since the request started and the
 * gap since the previous event. If every event lands at the same millisecond at the
 * end, something between the Engine and the browser buffers the stream. Follows new
 * events while scrolled to the bottom; click a row for its full JSON.
 */
export function EventLog({
  entries,
  onClear,
}: {
  entries: readonly LogEntry[];
  onClear: () => void;
}) {
  const [hidden, setHidden] = usePersistentState<NoiseFilter[]>(
    'eventLog.hidden',
    [],
    isFilterList,
  );
  const [expanded, setExpanded] = useState<ReadonlySet<LogEntry>>(new Set());
  const { scrollRef, contentRef, stuck, scrollToBottom } = useStickToBottom();
  const rows = annotate(entries);

  const toggleFilter = (filter: NoiseFilter) =>
    setHidden(
      hidden.includes(filter)
        ? hidden.filter((f) => f !== filter)
        : [...hidden, filter],
    );
  const toggleRow = (entry: LogEntry) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(entry)) next.delete(entry);
      else next.add(entry);
      return next;
    });

  return (
    <section className="event-log">
      <div className="pane-toolbar">
        <h3 className="grow">Raw V3 events</h3>
        <label className="inline small">
          <input
            type="checkbox"
            checked={hidden.includes('heartbeat')}
            onChange={() => toggleFilter('heartbeat')}
          />
          hide heartbeats
        </label>
        <label className="inline small">
          <input
            type="checkbox"
            checked={hidden.includes('deltas')}
            onChange={() => toggleFilter('deltas')}
          />
          hide deltas
        </label>
        <button
          className="link"
          disabled={entries.length === 0}
          onClick={() => {
            setExpanded(new Set());
            onClear();
          }}
        >
          Clear log
        </button>
      </div>

      <div className="pane">
        <div className="pane-scroll" ref={scrollRef}>
          <div ref={contentRef}>
            {entries.length === 0 ? (
              <EmptyState>
                Every event of every turn shows up here as it arrives, with its
                time and the gap since the one before.
              </EmptyState>
            ) : (
              <table className="table small">
                <thead>
                  <tr>
                    <th title="ms since the request started">+ms</th>
                    <th title="ms since the previous event">gap</th>
                    <th>seq</th>
                    <th>type</th>
                    <th>data</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => {
                    if (row.kind === 'open') {
                      return (
                        <tr key={index} className="log-open">
                          <td colSpan={5}>
                            ▶ POST /dev/engine/turns{' '}
                            <code>{row.entry.message}</code>
                          </td>
                        </tr>
                      );
                    }
                    if (row.kind === 'close') {
                      const { stats } = row;
                      const terminal =
                        stats.lastType !== null &&
                        TERMINAL_TYPES.has(stats.lastType);
                      return (
                        <tr key={index} className="log-close">
                          <td>{row.entry.elapsedMs}</td>
                          <td colSpan={4}>
                            ■ {row.entry.outcome} · {stats.events} events in{' '}
                            {formatDuration(row.entry.elapsedMs)} · longest gap{' '}
                            <span
                              className={
                                stats.maxGapMs >= SLOW_GAP_MS ? 'warn' : ''
                              }
                            >
                              {formatDuration(stats.maxGapMs)}
                            </span>{' '}
                            ·{' '}
                            {terminal ? (
                              <>
                                ended with{' '}
                                <span
                                  className={`ev ev-${eventTone(stats.lastType ?? '')}`}
                                >
                                  {stats.lastType}
                                </span>
                              </>
                            ) : (
                              <span className="warn">
                                no terminal event (stream_incomplete)
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    }
                    const { entry, gapMs } = row;
                    if (isNoise(entry.event.type, hidden)) return null;
                    const open = expanded.has(entry);
                    return (
                      <Fragment key={index}>
                        <tr
                          className={`clickable${open ? ' open' : ''}`}
                          onClick={() => toggleRow(entry)}
                        >
                          <td>{entry.elapsedMs}</td>
                          <td className={gapMs >= SLOW_GAP_MS ? 'warn' : ''}>
                            {gapMs}
                          </td>
                          <td>{entry.event.seq}</td>
                          <td>
                            <span
                              className={`ev ev-${eventTone(entry.event.type)}`}
                            >
                              {entry.event.type}
                            </span>
                          </td>
                          <td className="clip">{summarize(entry.event)}</td>
                        </tr>
                        {open && (
                          <tr className="row-detail">
                            <td colSpan={5}>
                              <pre>{JSON.stringify(entry.event, null, 2)}</pre>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
        {!stuck && (
          <button className="jump-latest" onClick={scrollToBottom}>
            ↓ Follow
          </button>
        )}
      </div>
    </section>
  );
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
