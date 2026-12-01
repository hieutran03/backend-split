import { http } from '@/shared/api/http';
import type {
  AddTasksBody,
  PlanningStatusView,
  TaskPlanView,
  UpdateTaskBody,
} from '@/shared/api/contract';

export type TaskStatus = TaskPlanView['status'];

/** A36–A42. */
export const taskPlansApi = {
  /** A37. Completed and skipped tasks only with `includeCompleted=true`. */
  list: (conversationId: string, includeCompleted: boolean) =>
    http.get<TaskPlanView[]>(`/conversations/${conversationId}/task-plans`, {
      query: { includeCompleted },
    }),

  /** A42. */
  status: (conversationId: string) =>
    http.get<PlanningStatusView>(
      `/conversations/${conversationId}/planning-status`,
    ),

  /** A36. */
  add: (conversationId: string, body: AddTasksBody) =>
    http.post<TaskPlanView[]>(`/conversations/${conversationId}/task-plans`, {
      body,
    }),

  /** A39. */
  update: (taskPlanId: string, body: UpdateTaskBody) =>
    http.patch<TaskPlanView>(`/task-plans/${taskPlanId}`, { body }),

  /** A40. */
  complete: (taskPlanId: string) =>
    http.post<TaskPlanView>(`/task-plans/${taskPlanId}/complete`),

  /** A41: hard delete. */
  remove: (taskPlanId: string) =>
    http.delete<null>(`/task-plans/${taskPlanId}`),
};
