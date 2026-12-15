import { Plus } from "lucide-react";
import { Link } from "react-router";

import { BentoGrid, BentoItem, Button, PageHeader } from "@/components/ui";
import { TopAccountsCard, TotalBalanceStat } from "@/features/accounts";
import { useSessionUser } from "@/features/auth";
import { MonthBudgetCard, MonthEventsCard } from "@/features/budget";
import { useProfile } from "@/features/profile";
import {
  MonthlySummaryStats,
  RecentActivityCard,
  useMonthlySummary,
} from "@/features/transactions";
import { MONTHS } from "@/types/budget";

// TODO(i18n)
/** Composes the features' dashboard cards for the current month. */
const DashboardPage = () => {
  const { data: user } = useSessionUser();
  const { data: profile } = useProfile();

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  // Spent this month → the budget card (budget can't import transactions: cycle).
  const { data: monthly } = useMonthlySummary(year, month);

  // The profile updates as soon as the name is saved; the session user is the fallback.
  const name = profile?.name ?? user?.name;
  const greeting = name ? `Hi, ${name.split(" ")[0]}` : "Welcome back";

  return (
    <div className="space-y-stack">
      <PageHeader
        title={`${greeting} 👋`}
        description={`${MONTHS[month]} ${year} — here's your financial snapshot.`}
        actions={
          <Button asChild>
            <Link to="/transactions">
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
              Log transaction
            </Link>
          </Button>
        }
      />

      <div className="grid gap-gutter sm:grid-cols-2 xl:grid-cols-4">
        <TotalBalanceStat />
        <MonthlySummaryStats year={year} month={month} />
      </div>

      <BentoGrid>
        <BentoItem span={8} from="xl">
          <MonthBudgetCard year={year} month={month} spent={monthly?.totalExpense} />
        </BentoItem>
        <BentoItem span={4} from="xl">
          <TopAccountsCard />
        </BentoItem>
      </BentoGrid>

      <BentoGrid>
        <BentoItem span={8} from="xl">
          <RecentActivityCard />
        </BentoItem>
        <BentoItem span={4} from="xl">
          <MonthEventsCard year={year} month={month} />
        </BentoItem>
      </BentoGrid>
    </div>
  );
};

export default DashboardPage;
