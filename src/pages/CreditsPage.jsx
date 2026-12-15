import { useState } from 'react';
import { Check, Coins, CreditCard, QrCode, Sparkles, ShieldCheck } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { useAuth } from '../context/AuthContext';
import { AuthGateModal } from '../components/AuthGateModal';

const CREDIT_PACKS = [
  { id: 'starter', label: 'Starter Pack', credits: 250, price: 9, tag: 'Good for testing' },
  { id: 'creator', label: 'Creator Pack', credits: 800, price: 24, tag: 'Most popular' },
  { id: 'studio', label: 'Studio Pack', credits: 2500, price: 59, tag: 'Best value' },
];

const SUBSCRIPTION_PLANS = [
  {
    id: 'free',
    name: 'Free',
    monthlyCredits: 50,
    monthlyPrice: 0,
    features: ['50 monthly credits', 'Standard render queue', '720p WebM export'],
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyCredits: 1200,
    monthlyPrice: 19,
    features: ['1,200 monthly credits', 'Priority video queue', '1080p WebM & PNG export'],
  },
  {
    id: 'studio-plan',
    name: 'Studio',
    monthlyCredits: 4000,
    monthlyPrice: 49,
    features: ['4,000 monthly credits', 'Unlimited voice profiles', 'Commercial export rights'],
  },
];

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'khqr', label: 'KHQR Scan', icon: QrCode },
];

export function CreditsPage() {
  const { user, addCredits } = useAuth();
  const [purchaseType, setPurchaseType] = useState('pack'); // 'pack' | 'plan'
  const [selectedPack, setSelectedPack] = useState(CREDIT_PACKS[1]);
  const [selectedPlan, setSelectedPlan] = useState(SUBSCRIPTION_PLANS[1]);
  const [activePlanId, setActivePlanId] = useState('free');
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');
  const [authGateOpen, setAuthGateOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const planPrice =
    billingCycle === 'yearly'
      ? Math.round(selectedPlan.monthlyPrice * 0.8)
      : selectedPlan.monthlyPrice;

  const checkoutTotal = purchaseType === 'pack' ? selectedPack.price : planPrice;
  const checkoutCredits =
    purchaseType === 'pack' ? selectedPack.credits : selectedPlan.monthlyCredits;

  const handlePay = (e) => {
    e.preventDefault();
    if (!user) {
      setAuthGateOpen(true);
      return;
    }
    if (purchaseType === 'pack') {
      addCredits(selectedPack.credits);
      setReceipt(`Added ${selectedPack.credits} credits via ${paymentMethod.toUpperCase()}.`);
    } else {
      setActivePlanId(selectedPlan.id);
      if (selectedPlan.monthlyCredits > 0) addCredits(selectedPlan.monthlyCredits);
      setReceipt(
        `Subscribed to ${selectedPlan.name} (${billingCycle}) and credited ${selectedPlan.monthlyCredits} credits.`,
      );
    }
    setTimeout(() => setReceipt(null), 4000);
  };

  return (
    <StudioShell
      title="Credits & Billing"
      subtitle="Check your balance, buy credit packages, manage your subscription, and complete payment."
    >
      {/* 1. Credit Balance Place */}
      <section className="glass-card p-6 mb-8 flex flex-wrap items-center justify-between gap-6 border-[#c8a45d]/25">
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 rounded-2xl bg-[#c8a45d]/15 border border-[#c8a45d]/30 text-[#dfc07c] grid place-items-center">
            <Coins size={22} />
          </span>
          <div>
            <div className="font-mono text-xs uppercase tracking-wider text-[#a29e95]">
              Credit Balance
            </div>
            <div className="font-display text-3xl font-bold text-[#f2f0eb]">
              {user ? user.credits : 0} <span className="text-base font-normal text-[#a29e95]">credits</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-mono text-[#a29e95]">
          <span className="px-3 py-1.5 rounded-full bg-[#15151b] border border-white/10">
            Video: 12 cr
          </span>
          <span className="px-3 py-1.5 rounded-full bg-[#15151b] border border-white/10">
            Photo Grid: 4 cr
          </span>
          <span className="px-3 py-1.5 rounded-full bg-[#15151b] border border-white/10">
            Motion: 8 cr
          </span>
          <span className="px-3 py-1.5 rounded-full bg-[#15151b] border border-white/10">
            Speech: 2 cr
          </span>
        </div>
      </section>

      {/* 2. Package Credit Buyable Place */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl font-bold text-[#f2f0eb]">Credit Packages</h2>
          <span className="text-xs text-[#a29e95]">One-time top-up, never expires</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CREDIT_PACKS.map((pack) => {
            const active = purchaseType === 'pack' && selectedPack.id === pack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => {
                  setPurchaseType('pack');
                  setSelectedPack(pack);
                }}
                className={`glass-card glass-card-hover p-6 text-left cursor-pointer ${
                  active ? 'border-[#c8a45d] bg-[#c8a45d]/10' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#a29e95]">{pack.label}</span>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 text-[#dfc07c]">
                    {pack.tag}
                  </span>
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-[#f2f0eb]">
                  {pack.credits}
                </div>
                <div className="mt-1 text-xs text-[#dfc07c] font-mono">
                  Credits · ${pack.price}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Subscription Place */}
      <section className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="font-display text-xl font-bold text-[#f2f0eb]">Subscriptions</h2>
          <div className="inline-flex p-1 rounded-full bg-[#15151b] border border-white/10">
            {['monthly', 'yearly'].map((cycle) => (
              <button
                key={cycle}
                type="button"
                onClick={() => setBillingCycle(cycle)}
                className={`px-3.5 py-1 rounded-full text-xs font-medium capitalize transition-all cursor-pointer ${
                  billingCycle === cycle
                    ? 'bg-[#c8a45d] text-[#070709] font-semibold'
                    : 'text-[#a29e95] hover:text-[#f2f0eb]'
                }`}
              >
                {cycle === 'yearly' ? 'Yearly (-20%)' : 'Monthly'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const active = purchaseType === 'plan' && selectedPlan.id === plan.id;
            const isCurrent = activePlanId === plan.id;
            const displayPrice =
              billingCycle === 'yearly'
                ? Math.round(plan.monthlyPrice * 0.8)
                : plan.monthlyPrice;

            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => {
                  setPurchaseType('plan');
                  setSelectedPlan(plan);
                }}
                className={`glass-card glass-card-hover p-6 text-left flex flex-col justify-between cursor-pointer ${
                  active ? 'border-[#c8a45d] bg-[#c8a45d]/10' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-bold text-[#f2f0eb]">
                      {plan.name}
                    </span>
                    {isCurrent && (
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#c8a45d]/20 text-[#dfc07c]">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-[#dfc07c]">
                    ${displayPrice}
                    <span className="text-xs font-normal text-[#a29e95]"> / mo</span>
                  </div>
                  <ul className="mt-4 flex flex-col gap-2 text-xs text-[#a29e95]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check size={13} className="text-[#dfc07c] shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Payment Place */}
      <form onSubmit={handlePay} className="glass-card p-6 border-[#c8a45d]/25">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#f2f0eb]">Payment</h2>
            <p className="text-xs text-[#a29e95]">
              {purchaseType === 'pack'
                ? `${selectedPack.label} · ${selectedPack.credits} credits`
                : `${selectedPlan.name} Plan (${billingCycle}) · ${selectedPlan.monthlyCredits} credits/mo`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {PAYMENT_METHODS.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={
                    paymentMethod === m.id
                      ? 'btn-gold px-4 py-1.5 text-xs'
                      : 'btn-obsidian px-4 py-1.5 text-xs text-[#a29e95]'
                  }
                >
                  <Icon size={13} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {paymentMethod === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <input
              type="text"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="Card number"
              aria-label="Card number"
              className="sm:col-span-1 px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none font-mono"
            />
            <input
              type="text"
              value={cardExpiry}
              onChange={(e) => setCardExpiry(e.target.value)}
              placeholder="MM/YY"
              aria-label="Expiry date"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none font-mono"
            />
            <input
              type="text"
              value={cardCvc}
              onChange={(e) => setCardCvc(e.target.value)}
              placeholder="CVC"
              aria-label="Security code"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none font-mono"
            />
          </div>
        ) : (
          <div className="mb-5 p-4 rounded-2xl bg-[#15151b] border border-white/10 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white text-[#070709] grid place-items-center shrink-0">
              <QrCode size={42} />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#f2f0eb]">KHQR Instant Scan</div>
              <div className="text-xs text-[#a29e95]">
                Scan with your banking app, then click Confirm Payment below to credit {checkoutCredits} credits.
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs text-[#a29e95]">
            <ShieldCheck size={15} className="text-[#dfc07c]" />
            <span>Total due: ${checkoutTotal}</span>
          </div>

          <button type="submit" className="btn-gold px-6 py-2.5 text-sm">
            <Sparkles size={15} />
            <span>
              {purchaseType === 'pack'
                ? `Pay $${checkoutTotal} & Add ${checkoutCredits} Credits`
                : `Subscribe $${checkoutTotal}/mo`}
            </span>
          </button>
        </div>

        {receipt && (
          <div className="mt-4 p-3 rounded-2xl bg-[#c8a45d]/15 border border-[#c8a45d]/30 text-xs text-[#dfc07c] pop-open">
            {receipt}
          </div>
        )}
      </form>

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="complete payment"
      />
    </StudioShell>
  );
}
