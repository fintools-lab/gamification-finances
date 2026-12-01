import { Wallet } from "lucide-react";

import { Stat } from "@/components/ui";
import { useAccountsList } from "@/features/accounts/api/accountsQueries";
import { DEFAULT_CURRENCY } from "@/features/accounts/model/account-types";

// TODO(i18n)
/** Sum of every account's balance. */
export const TotalBalanceStat = () => {
  const { data: accounts = [], isPending } = useAccountsList();
  const total = accounts.reduce((sum, account) => sum + account.balance, 0);

  return (
    <Stat
      label="Total Balance"
      value={total}
      currency={DEFAULT_CURRENCY}
      icon={<Wallet size={16} />}
      loading={isPending}
    />
  );
};
