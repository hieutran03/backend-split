/**
 * Splits a byte stream into NDJSON values (one JSON document per line), as the backend's
 * dev route `POST /dev/engine/turns` sends them. A line, or a multi-byte character,
 * split across two network chunks is buffered until it is complete.
 */
export function ndjsonStream<T>(
  body: ReadableStream<Uint8Array>,
): ReadableStream<T> {
  const decoder = new TextDecoder();
  let buffer = '';
  return body.pipeThrough(
    new TransformStream<Uint8Array, T>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        let newline = buffer.indexOf('\n');
        while (newline >= 0) {
          const line = buffer.slice(0, newline).trim();
          buffer = buffer.slice(newline + 1);
          if (line) controller.enqueue(JSON.parse(line) as T);
          newline = buffer.indexOf('\n');
        }
      },
      flush(controller) {
        const line = (buffer + decoder.decode()).trim();
        if (line) controller.enqueue(JSON.parse(line) as T);
      },
    }),
  );
}
