import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { CreatePlannedEventRequest, UpdatePlannedEventRequest } from "@/api/generated/models";
import {
  deleteApiPlannedEventsId,
  postApiPlannedEvents,
  putApiPlannedEventsId,
} from "@/api/generated/planned-events/planned-events";
import { invalidateFor } from "@/api/invalidation";
import { unwrap, unwrapData } from "@/api/unwrap";

/*
 * Each returns only the touched event, never the list → invalidate the list.
 * Failures are toasted globally by the MutationCache (`meta.errorTitle`).
 */

export const useCreatePlannedEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePlannedEventRequest) => unwrapData(postApiPlannedEvents(dto)),
    meta: { errorTitle: "Couldn't add the event" },
    onSuccess: () => invalidateFor(qc, "plannedEvent"),
  });
};

export const useUpdatePlannedEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePlannedEventRequest }) =>
      unwrapData(putApiPlannedEventsId(id, dto)),
    meta: { errorTitle: "Couldn't save the event" },
    onSuccess: () => invalidateFor(qc, "plannedEvent"),
  });
};

export const useDeletePlannedEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unwrap(deleteApiPlannedEventsId(id)),
    meta: { errorTitle: "Couldn't delete the event" },
    onSuccess: () => invalidateFor(qc, "plannedEvent"),
  });
};
