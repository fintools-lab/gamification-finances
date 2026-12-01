import { CreditCard } from "lucide-react";

import { Money } from "@/components/ui";
import { ACCOUNT_TYPE_OPTIONS } from "@/features/accounts/model/account-types";
import type { Account } from "@/types/api";

export interface AccountSnapshotRowProps {
  account: Account;
}

const typeLabel = (type: Account["type"]) =>
  ACCOUNT_TYPE_OPTIONS.find((o) => o.value === type)?.label ?? type;

/** Name + type on the left, balance on the right; the name truncates, the balance never wraps. */
export const AccountSnapshotRow = ({ account }: AccountSnapshotRowProps) => (
  <div className="flex items-center gap-3 py-2">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
      <CreditCard size={14} className="text-muted-foreground" aria-hidden="true" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-medium">{account.name}</p>
      <p className="truncate text-xs text-muted-foreground">{typeLabel(account.type)}</p>
    </div>
    <Money value={account.balance} currency={account.currency} size="sm" className="shrink-0" />
  </div>
);
