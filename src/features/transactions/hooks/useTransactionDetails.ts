import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { budgetDetailQuery } from "@/features/budget";
import { useUpdateTransaction } from "@/features/transactions/api/useTransactionMutations";
import type { CreateTransactionDto, Transaction } from "@/types/api";
import type { Budget } from "@/types/budget";

/**
 * Props for TransactionFormModal in edit mode ("Open details"), where
 * description and the linked plan are edited, for the transaction in `editing`.
 *
 * `budgets` feeds the modal's budget select. The linked-plan select needs the
 * transaction's budget WITH its items, so that one comes from the detail query.
 */
export const useTransactionEditModal = (
  editing: Transaction | null,
  budgets: Budget[],
  onClose: () => void,
) => {
  const update = useUpdateTransaction();

  const budgetId = editing?.budgetId ?? "";
  const { data: editingBudget } = useQuery({
    ...budgetDetailQuery(budgetId),
    enabled: budgetId !== "",
  });

  // The MutationCache toasts failures; the panel stays open so nothing is lost.
  const handleSubmit = async (values: CreateTransactionDto) => {
    if (!editing) return;
    try {
      await update.mutateAsync({ id: editing.id, dto: values });
      onClose();
    } catch {
      // already toasted
    }
  };

  return {
    open: editing !== null,
    editingTransaction: editing,
    budgets: budgets.map((b) => (b.id === editingBudget?.id ? editingBudget : b)),
    onClose,
    onSubmit: handleSubmit,
    isSubmitting: update.isPending,
  };
};

/**
 * State for the "Open details" panel. Returns props to spread onto
 * TransactionFormModal plus `openDetails(tx)`.
 */
export const useTransactionDetails = (budgets: Budget[]) => {
  const [editing, setEditing] = useState<Transaction | null>(null);
  const modalProps = useTransactionEditModal(editing, budgets, () => setEditing(null));
  return { openDetails: setEditing, modalProps };
};
