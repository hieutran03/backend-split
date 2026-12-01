import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/shared/api/query-keys';
import type {
  CreateProjectBody,
  UpdateProjectBody,
} from '@/shared/api/contract';
import { projectsApi } from './api';

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects,
    queryFn: async () => (await projectsApi.list()).data.items,
  });
}

/** Create / rename / delete a project, then refresh projects and conversations. */
export function useProjectMutations() {
  const client = useQueryClient();
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: queryKeys.projects }),
      client.invalidateQueries({ queryKey: queryKeys.conversations }),
    ]);
  return {
    create: useMutation({
      mutationFn: (body: CreateProjectBody) => projectsApi.create(body),
      onSuccess: refresh,
    }),
    update: useMutation({
      mutationFn: (input: { id: string; body: UpdateProjectBody }) =>
        projectsApi.update(input.id, input.body),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => projectsApi.remove(id),
      onSuccess: refresh,
    }),
  };
}

/** PJ6 / PJ7: `projectId: null` takes the conversation out of `from`. */
export function useMoveConversation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      conversationId: string;
      from: string | null;
      to: string | null;
    }) => {
      if (input.to) return projectsApi.attach(input.to, input.conversationId);
      if (input.from)
        return projectsApi.detach(input.from, input.conversationId);
      return null;
    },
    onSuccess: () =>
      client.invalidateQueries({ queryKey: queryKeys.conversations }),
  });
}
