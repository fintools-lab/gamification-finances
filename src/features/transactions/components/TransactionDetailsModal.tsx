import { useAccountsList } from "@/features/accounts";
import { TransactionFormModal } from "@/features/transactions/components/TransactionFormModal";
import { useTransactionEditModal } from "@/features/transactions/hooks/useTransactionDetails";
import type { Account, Transaction } from "@/types/api";
import type { Budget } from "@/types/budget";

const NO_ACCOUNTS: Account[] = [];

export interface TransactionDetailsModalProps {
  /** The transaction to edit; null keeps the modal closed. */
  transaction: Transaction | null;
  /** Budgets the transaction can be moved to / linked with. */
  budgets: Budget[];
  onClose: () => void;
}

/** Edit one transaction in the details form (the transactions page's "Open details"). */
export const TransactionDetailsModal = ({
  transaction,
  budgets,
  onClose,
}: TransactionDetailsModalProps) => {
  const { data: accounts = NO_ACCOUNTS } = useAccountsList();
  const modalProps = useTransactionEditModal(transaction, budgets, onClose);
  return <TransactionFormModal {...modalProps} accounts={accounts} />;
};
