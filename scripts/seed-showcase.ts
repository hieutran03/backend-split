import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import type { EntityManager } from 'typeorm';

import golden from '../test/fixtures/ui-message-golden.json';
import dataSource from '../src/data-source';
import { DEV_USER_ID } from './dev-users';

/**
 * Sample conversations for the dev UI (dev-ui/README.md). No API can write a
 * message before W4, so they are inserted with SQL, like `pnpm demo` does.
 *
 *   pnpm db:seed && pnpm db:seed:showcase
 *
 * For the dev user (scripts/dev-users.ts) every run INSERTS new rows and never
 * deletes or updates anything:
 *  - "UIMessage showcase": the 13 distinct inputs of the golden projection tests
 *    (test/fixtures/ui-message-golden.json): images, web sources, rich markers,
 *    legacy metadata, a blank answer… Toggle the capability flags in the dev UI.
 *  - "Hội thoại tiếng Việt": 45 alternating messages in a new project, for
 *    pagination (pick page size 5), search and fork.
 */

interface GoldenInput {
  readonly sender: 'user' | 'assistant';
  readonly content: string;
  readonly metadata: unknown;
}

interface SeedMessage {
  readonly sender: 'user' | 'assistant';
  readonly content: string;
  readonly metadata: unknown;
}

/** `messages.sender` is INTEGER like the Python schema: 1 = user, 2 = assistant. */
const SENDER_CODE = { user: 1, assistant: 2 } as const;

function showcaseMessages(): SeedMessage[] {
  const seen = new Set<string>();
  const out: SeedMessage[] = [];
  for (const item of golden as unknown as Array<{ input: GoldenInput }>) {
    const key = JSON.stringify(item.input);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      sender: item.input.sender,
      content: item.input.content,
      metadata: item.input.metadata,
    });
  }
  return out;
}

function vietnameseMessages(count: number): SeedMessage[] {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    return n % 2 === 1
      ? {
          sender: 'user' as const,
          content: `Câu hỏi số ${n}: thời tiết Đà Nẵng hôm nay thế nào?`,
          metadata: {},
        }
      : {
          sender: 'assistant' as const,
          content: `Trả lời số ${n}: trời nắng nhẹ, 28°C, độ ẩm 70%. Tiếng Việt có dấu: ắ ằ ẳ ẵ ặ, ơ ư đ.`,
          metadata: {},
        };
  });
}

async function insertConversation(
  db: EntityManager,
  title: string,
  projectId: string | null,
  messages: readonly SeedMessage[],
): Promise<string> {
  const id = randomUUID();
  await db.query(
    `INSERT INTO conversations
       (id, owner_id, title, planning_mode_enabled, next_message_sequence, project_id, created_at, updated_at)
     VALUES ($1, $2, $3, false, $4, $5, now(), now())`,
    [id, DEV_USER_ID, title, messages.length + 1, projectId],
  );
  for (const [index, message] of messages.entries()) {
    // One second apart, so created_at follows the sequence.
    await db.query(
      `INSERT INTO messages
         (id, conversation_id, sender, content, message_metadata, sequence, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6,
               now() + make_interval(secs => $7), now() + make_interval(secs => $7))`,
      [
        randomUUID(),
        id,
        SENDER_CODE[message.sender],
        message.content,
        message.metadata === null ? null : JSON.stringify(message.metadata),
        index + 1,
        index,
      ],
    );
  }
  return id;
}

async function main(): Promise<void> {
  await dataSource.initialize();
  const users = (await dataSource.query('SELECT id FROM users WHERE id = $1', [
    DEV_USER_ID,
  ])) as unknown[];
  if (users.length === 0) {
    throw new Error('Dev user missing: run `pnpm db:seed` first.');
  }
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

  // All or nothing: a failure leaves no half-seeded conversation behind.
  const ids = await dataSource.transaction(async (db) => {
    const showcase = await insertConversation(
      db,
      `UIMessage showcase · ${stamp}`,
      null,
      showcaseMessages(),
    );
    const projectId = randomUUID();
    await db.query(
      `INSERT INTO projects (id, owner_id, name, description, instructions, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NULL, now(), now())`,
      [projectId, DEV_USER_ID, `Dự án mẫu · ${stamp}`, 'Seeded for the dev UI'],
    );
    const vietnamese = await insertConversation(
      db,
      `Hội thoại tiếng Việt · ${stamp}`,
      projectId,
      vietnameseMessages(45),
    );
    return { showcase, vietnamese, projectId };
  });
  const { showcase, vietnamese, projectId } = ids;

  await dataSource.destroy();
  console.log(`Seeded for ${DEV_USER_ID}:`);
  console.log(`  showcase   ${showcase}`);
  console.log(`  vietnamese ${vietnamese} (project ${projectId})`);
}

main().catch(async (error: unknown) => {
  console.error(error);
  if (dataSource.isInitialized) await dataSource.destroy();
  process.exit(1);
});
