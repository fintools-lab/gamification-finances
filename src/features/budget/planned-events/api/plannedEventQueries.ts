import { queryOptions, useQuery } from "@tanstack/react-query";

import { getApiPlannedEvents } from "@/api/generated/planned-events/planned-events";
import { queryKeys } from "@/api/query-keys";
import { unwrapData } from "@/api/unwrap";

/** Every planned event of the user; occurrences per year are computed client-side. */
export const plannedEventsQuery = () =>
  queryOptions({
    queryKey: queryKeys.plannedEvents.list(),
    queryFn: () => unwrapData(getApiPlannedEvents()),
  });

export const usePlannedEvents = () => useQuery(plannedEventsQuery());
