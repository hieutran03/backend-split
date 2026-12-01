/**
 * TanStack Query cache keys of every feature, in one place.
 *
 * A mutation in one feature often makes another feature's data stale (moving a
 * conversation into a project changes the conversation list). Keeping the keys here
 * lets a feature invalidate another one's cache without importing that feature.
 */
export const queryKeys = {
  /** H9 liveness, polled by the top bar; the activity bar ignores it. */
  health: ['health'] as const,
  me: ['me'] as const,
  projects: ['projects'] as const,
  conversations: ['conversations'] as const,
  conversationLists: ['conversations', 'list'] as const,
  conversationList: (filter: { projectId?: string; search?: string }) =>
    ['conversations', 'list', filter] as const,
  conversation: (id: string) => ['conversations', 'one', id] as const,
  allMessages: ['messages'] as const,
  messages: (conversationId: string) => ['messages', conversationId] as const,
  feedback: (messageId: string) => ['feedback', messageId] as const,
  taskPlans: (conversationId: string) =>
    ['task-plans', conversationId] as const,
};
