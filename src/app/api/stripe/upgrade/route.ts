import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";

const MAX_PRICE_IDS = [
  process.env.STRIPE_MAX_MONTHLY_PRICE_ID!,
  process.env.STRIPE_MAX_YEARLY_PRICE_ID!,
];

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { plan } = await req.json();
  const newPriceId =
    plan === "max-yearly"
      ? process.env.STRIPE_MAX_YEARLY_PRICE_ID!
      : process.env.STRIPE_MAX_MONTHLY_PRICE_ID!;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user?.stripeSubscriptionId) {
    return NextResponse.json({ error: "Aucun abonnement actif" }, { status: 400 });
  }

  // Prevent downgrade: if already on Max, reject
  if (user.stripePriceId && MAX_PRICE_IDS.includes(user.stripePriceId)) {
    return NextResponse.json({ error: "Vous êtes déjà sur le plan Max" }, { status: 400 });
  }

  const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);

  await stripe.subscriptions.update(user.stripeSubscriptionId, {
    items: [
      {
        id: subscription.items.data[0].id,
        price: newPriceId,
      },
    ],
    proration_behavior: "create_prorations",
  });

  return NextResponse.json({ success: true });
}
