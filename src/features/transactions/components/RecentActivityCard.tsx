import { ArrowRight, Plus, Receipt } from "lucide-react";
import { Link, useNavigate } from "react-router";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  TransactionRow,
} from "@/components/ui";
import { useAccountsList } from "@/features/accounts";
import { useTransactionsList } from "@/features/transactions/api/transactionQueries";

const CURRENCY = "MXN";
const RECENT_COUNT = 5;

// TODO(i18n)
/** The latest transactions, newest first, with their account names. */
export const RecentActivityCard = () => {
  const navigate = useNavigate();
  const { data: page, isPending } = useTransactionsList({ page: 1, limit: RECENT_COUNT });
  const { data: accounts = [] } = useAccountsList();
  const transactions = page?.transactions ?? [];
  const accountName = (id: string) => accounts.find((a) => a.id === id)?.name;

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Your {RECENT_COUNT} most recent transactions.</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild className="shrink-0">
            <Link to="/transactions">
              See all <ArrowRight className="ml-1 h-3 w-3" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: RECENT_COUNT }, (_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-10 flex-1" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<Receipt size={20} />}
            title="No transactions yet"
            description="Log your first one to get started."
            action={
              // A real button: a transaction needs an account, and links can't be disabled.
              <Button onClick={() => navigate("/transactions")} disabled={accounts.length === 0}>
                <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                Log transaction
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-border">
            {transactions.map((tx) => (
              <TransactionRow
                key={tx.id}
                vendor={tx.vendor}
                date={tx.date}
                amount={tx.amount}
                type={tx.type}
                accountName={accountName(tx.accountId)}
                currency={CURRENCY}
                onClick={() => navigate("/transactions")}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
