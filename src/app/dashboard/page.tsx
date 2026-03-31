import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { SubscriptionButton } from "./subscription-button";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  const [user, premiumMonthly, premiumYearly, maxMonthly, maxYearly] =
    await Promise.all([
      prisma.user.findUnique({
        where: { email: session.user.email! },
        select: { stripeStatus: true, stripePriceId: true },
      }),
      stripe.prices.retrieve(process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID!),
      stripe.prices.retrieve(process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID!),
      stripe.prices.retrieve(process.env.STRIPE_MAX_MONTHLY_PRICE_ID!),
      stripe.prices.retrieve(process.env.STRIPE_MAX_YEARLY_PRICE_ID!),
    ]);

  const formatPrice = (amount: number | null) =>
    amount != null ? `${(amount / 100).toFixed(0)} €` : "—";

  const monthlyPriceIds = [premiumMonthly.id, maxMonthly.id];
  const premiumPriceIds = [premiumMonthly.id, premiumYearly.id];
  const maxPriceIds = [maxMonthly.id, maxYearly.id];
  const currentPlan = user?.stripePriceId
    ? premiumPriceIds.includes(user.stripePriceId)
      ? "premium"
      : maxPriceIds.includes(user.stripePriceId)
        ? "max"
        : null
    : null;
  const currentBilling = user?.stripePriceId
    ? monthlyPriceIds.includes(user.stripePriceId)
      ? "mensuel"
      : "annuel"
    : null;

  const plans = {
    premium: {
      monthly: formatPrice(premiumMonthly.unit_amount),
      yearly: formatPrice(premiumYearly.unit_amount),
    },
    max: {
      monthly: formatPrice(maxMonthly.unit_amount),
      yearly: formatPrice(maxYearly.unit_amount),
    },
  };

  const initials = session.user.name
    ? session.user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-violet-50/40 to-purple-50/30 dark:from-[#0d0b1a] dark:via-indigo-950/30 dark:to-violet-950/20">
      {/* Header */}
      <header className="border-b border-indigo-200/50 bg-white/50 backdrop-blur-md dark:border-violet-800/25 dark:bg-slate-900/40">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-xl font-extrabold tracking-tight">
            <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Stream</span><span className="text-slate-800 dark:text-white">Flow</span>
          </span>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-indigo-50 hover:text-slate-700 dark:text-violet-400 dark:hover:bg-violet-900/20 dark:hover:text-violet-200"
            >
              Se deconnecter
            </button>
          </form>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Welcome section */}
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-200 to-violet-200 text-lg font-bold text-indigo-700 dark:from-indigo-900/40 dark:to-violet-900/40 dark:text-violet-300">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Bonjour, {session.user.name}
            </h1>
            <p className="text-sm text-slate-500 dark:text-violet-300/60">
              {session.user.email}
            </p>
          </div>
        </div>

        {/* Subscription section */}
        <div className="rounded-2xl border border-indigo-200/50 bg-white/60 p-6 shadow-sm backdrop-blur-sm dark:border-violet-800/30 dark:bg-slate-900/40 dark:shadow-none">
          <h2 className="mb-1 text-lg font-semibold text-slate-900 dark:text-white">
            Abonnement
          </h2>
          <p className="mb-5 text-sm text-slate-500 dark:text-violet-300/60">
            Gerez votre plan et votre facturation
          </p>
          <SubscriptionButton
            isSubscribed={user?.stripeStatus === "active"}
            currentPlan={currentPlan}
            currentBilling={currentBilling}
            plans={plans}
          />
        </div>
      </main>
    </div>
  );
}
