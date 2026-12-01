/**
 * The ONLY file in the dev UI that reaches into the backend source (`../src`).
 *
 * Type-only re-exports: nothing from the backend ends up in the bundle, but when a
 * view or request schema changes shape over there, `pnpm typecheck` fails here. The
 * dev UI is therefore a compile-time consumer of the API, on top of being a screen.
 *
 * On the wire every view travels inside the envelope described in `envelope.ts`.
 * The `@shared/*`, `@platform/*`… aliases in tsconfig.json exist only so TypeScript
 * can follow the backend's own imports; dev UI code uses `@/` and `@backend/`.
 */

// identity — A1–A5
export type {
  UserView,
  TokenView,
} from '@backend/modules/identity/application/views';
export type {
  SignupBody,
  LoginBody,
  LogoutBody,
} from '@backend/modules/identity/presentation/auth.schemas';

// conversations — A7–A12a
export type {
  ConversationView,
  ConversationListItemView,
} from '@backend/modules/conversations/application/conversation.view';
export type {
  CreateConversationBody,
  UpdateConversationBody,
  ForkConversationBody,
} from '@backend/modules/conversations/presentation/conversations.schemas';

// messages — A10, A19, A20, UIMessage projection (MSG-02)
export type { MessageView } from '@backend/modules/messages/application/message.view';
export type { UiMessage as BackendUiMessage } from '@backend/modules/messages/domain/ui-message/ui-message';

// feedback — A30–A34
export type { FeedbackView } from '@backend/modules/feedback/application/feedback.use-cases';
export type {
  CreateFeedbackBody,
  UpdateFeedbackBody,
} from '@backend/modules/feedback/presentation/feedback.schemas';

// projects — PJ1–PJ7
export type { ProjectView } from '@backend/modules/projects/application/project.view';
export type {
  CreateProjectBody,
  UpdateProjectBody,
} from '@backend/modules/projects/presentation/projects.schemas';

// task plans — A36–A42
export type {
  TaskPlanView,
  PlanningStatusView,
} from '@backend/modules/task-plans/application/task-plan.use-cases';
export type {
  AddTasksBody,
  UpdateTaskBody,
} from '@backend/modules/task-plans/presentation/task-plans.schemas';

// shared shapes
export type { Page } from '@backend/shared/pagination/page';

// AI Engine stream (V3 NDJSON), shown raw by the engine playground
export type { V3StreamEvent } from '@backend/contracts/engine/v3-events';
