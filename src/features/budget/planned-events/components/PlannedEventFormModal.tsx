import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import type { PlannedEvent } from "@/api/generated/models";
import {
  Button,
  DatePicker,
  FieldError,
  Input,
  Label,
  MoneyInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { Modal } from "@/components/ui/Modal";
import { BUDGET_CURRENCY } from "@/features/budget/model/period";
import {
  useCreatePlannedEvent,
  useDeletePlannedEvent,
  useUpdatePlannedEvent,
} from "@/features/budget/planned-events/api/usePlannedEventMutations";
import {
  type PlannedEventFormValues,
  toEventRequest,
  toFormValues,
} from "@/features/budget/planned-events/model/event-form";

export interface PlannedEventFormModalProps {
  /** Event to edit; null to add one. Mount only while open so the form resets. */
  event: PlannedEvent | null;
  /** The year on screen — where a new event's default date lands. */
  year: number;
  /** Date for a new event (`yyyy-mm-dd`), e.g. the day clicked on the calendar. */
  defaultDate?: string;
  onClose: () => void;
}

// TODO(i18n)
/** Add or edit an expected income/expense; editing also offers delete (confirmed). */
export const PlannedEventFormModal = ({
  event,
  year,
  defaultDate,
  onClose,
}: PlannedEventFormModalProps) => {
  const create = useCreatePlannedEvent();
  const update = useUpdatePlannedEvent();
  const remove = useDeletePlannedEvent();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isPending = create.isPending || update.isPending || remove.isPending;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PlannedEventFormValues>({ defaultValues: toFormValues(event, year, defaultDate) });

  const handleSave = handleSubmit((values) => {
    const dto = toEventRequest(values);
    if (event) update.mutate({ id: event.id, dto }, { onSuccess: onClose });
    else create.mutate(dto, { onSuccess: onClose });
  });

  const handleDelete = () => {
    if (!event) return;
    if (!confirmDelete) return setConfirmDelete(true);
    remove.mutate(event.id, { onSuccess: onClose });
  };

  return (
    <Modal open onClose={onClose} title={event ? "Edit expected event" : "Add expected event"}>
      <form onSubmit={handleSave} className="space-y-4 px-6 pb-6" noValidate>
        <p className="text-sm text-muted-foreground">
          A bonus, a birthday or any money you know is coming. It counts in its month&apos;s plan.
        </p>

        <div className="space-y-1.5">
          <Label htmlFor="event-title">What</Label>
          <Input
            id="event-title"
            placeholder="e.g. Aguinaldo, Mom's birthday"
            maxLength={100}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? "event-title-error" : undefined}
            {...register("title", {
              validate: (v) => v.trim() !== "" || "Give the event a name",
            })}
          />
          <FieldError id="event-title-error" message={errors.title?.message} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="event-type">Type</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="event-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense (money out)</SelectItem>
                    <SelectItem value="income">Income (money in)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="event-amount">Amount</Label>
            <Controller
              control={control}
              name="amount"
              rules={{ validate: (v) => (v ?? 0) > 0 || "Enter an amount above 0" }}
              render={({ field }) => (
                <MoneyInput
                  id="event-amount"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  currency={BUDGET_CURRENCY}
                  aria-invalid={errors.amount ? true : undefined}
                  aria-describedby={errors.amount ? "event-amount-error" : undefined}
                />
              )}
            />
            <FieldError id="event-amount-error" message={errors.amount?.message} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-date">Date</Label>
          <Controller
            control={control}
            name="date"
            rules={{ required: "Pick a date" }}
            render={({ field }) => (
              <DatePicker
                id="event-date"
                value={field.value}
                onChange={field.onChange}
                aria-invalid={errors.date ? true : undefined}
                aria-describedby={errors.date ? "event-date-error" : undefined}
              />
            )}
          />
          <FieldError id="event-date-error" message={errors.date?.message} />
        </div>

        <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-primary" {...register("yearly")} />
          Repeats every year (birthdays, annual bonuses)
        </label>

        <div className="space-y-1.5">
          <Label htmlFor="event-note">Note (optional)</Label>
          <Input id="event-note" maxLength={500} {...register("note")} />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
          {event && (
            <Button
              type="button"
              variant={confirmDelete ? "destructive" : "outline"}
              onClick={handleDelete}
              disabled={isPending}
              className="sm:mr-auto"
            >
              <Trash2 aria-hidden="true" />
              {confirmDelete
                ? event.repeat === "yearly"
                  ? "Delete every year"
                  : "Confirm delete"
                : "Delete"}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {create.isPending || update.isPending ? "Saving…" : event ? "Save" : "Add event"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
