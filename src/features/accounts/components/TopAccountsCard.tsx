import { ArrowRight, Plus, Wallet } from "lucide-react";
import { Link } from "react-router";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
} from "@/components/ui";
import { useAccountsList } from "@/features/accounts/api/accountsQueries";
import { AccountSnapshotRow } from "@/features/accounts/components/AccountSnapshotRow";

const TOP_COUNT = 4;

// TODO(i18n)
/** The accounts with the highest balances, linking to the Accounts page. */
export const TopAccountsCard = () => {
  const { data: accounts = [], isPending } = useAccountsList();
  const top = [...accounts].sort((a, b) => b.balance - a.balance).slice(0, TOP_COUNT);

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle>Accounts</CardTitle>
            <CardDescription>
              {accounts.length > 0 ? `Top ${top.length} by balance` : "No accounts yet"}
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild className="shrink-0">
            <Link to="/accounts">
              View <ArrowRight className="ml-1 h-3 w-3" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : accounts.length === 0 ? (
          <EmptyState
            icon={<Wallet size={20} />}
            title="No accounts yet"
            description="Create an account to start tracking balances."
            action={
              <Button variant="outline" asChild>
                <Link to="/accounts">
                  <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                  New account
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-border">
            {top.map((account) => (
              <AccountSnapshotRow key={account.id} account={account} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
