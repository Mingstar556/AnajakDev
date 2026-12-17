import { useEffect, useRef, useState } from 'react';
import { Check, Coins, CreditCard, Sparkles, ShieldCheck, DollarSign } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { useAuth } from '../context/AuthContext';
import { AuthGateModal } from '../components/AuthGateModal';
import {
  VisaIcon,
  MastercardIcon,
  AppleIcon,
  BitcoinIcon,
  GoogleIcon,
} from '../components/BrandIcons';

const CREDIT_PACKS = [
  { id: 'starter', label: 'Starter Pack', credits: 450, price: 9, tag: 'First Campaign' },
  { id: 'creator', label: 'Creator Pack', credits: 1600, price: 24, tag: 'Best Margin · Save 25%' },
  { id: 'studio', label: 'Studio Pack', credits: 4800, price: 59, tag: 'Agency Volume · Save 40%' },
];

const NORMAL_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'The free tier',
    monthlyCredits: 300,
    monthlyPrice: 0,
    features: ['300 starter credits', 'Anajak Soldier & Engineer', '720p WebM export'],
  },
  {
    id: 'hobby',
    name: 'Hobby',
    tagline: 'For wanting to test out',
    monthlyCredits: 600,
    monthlyPrice: 4.99,
    features: ['600 monthly credits', 'Anajak Next Gen access', '1080p PNG & WebM'],
  },
  {
    id: 'passion',
    name: 'Passion',
    tagline: 'For decent and normal work',
    monthlyCredits: 1500,
    monthlyPrice: 10.99,
    features: ['1,500 monthly credits', 'Priority render queue', '10 cloned voice profiles'],
  },
  {
    id: 'mmo',
    name: 'MMO',
    tagline: 'Full-on video production making',
    monthlyCredits: 3200,
    monthlyPrice: 15.99,
    proCredits: 6000,
    proPrice: 25.99,
    features: ['Unlocks Anajak Empire', 'Full video production suite', 'Unlimited voice profiles'],
  },
];

const TEAM_PLANS = [
  {
    id: 'business',
    name: 'Business Plan',
    tagline: '4 users included · Add seats anytime',
    baseSeats: 4,
    extraSeatPrice: 7,
    monthlyCredits: 8000,
    monthlyPrice: 34.99,
    features: ['Anajak Empire available for all', '4 team seats (+$7/extra seat)', 'Commercial export rights'],
  },
  {
    id: 'mmo-team',
    name: 'MMO Team',
    tagline: '5 users included · Built for scale',
    baseSeats: 5,
    extraSeatPrice: 8,
    monthlyCredits: 12000,
    monthlyPrice: 49.99,
    features: ['Anajak Empire for all 5+ seats', '5 team seats (+$8/extra seat)', '12,000 shared monthly credits'],
  },
];

const PAYMENT_METHODS = [
  { id: 'card', label: 'Card' },
  { id: 'apple_pay', label: 'Apple Pay' },
  { id: 'bitcoin', label: 'Bitcoin' },
  { id: 'google_wallet', label: 'Google Wallet' },
];

export function CreditsPage() {
  const { user, addCredits } = useAuth();
  const [purchaseType, setPurchaseType] = useState('pack'); // 'pack' | 'plan'
  const [selectedPack, setSelectedPack] = useState(CREDIT_PACKS[1]);
  const [selectedPlan, setSelectedPlan] = useState(NORMAL_PLANS[3]);
  const [mmoTier, setMmoTier] = useState('standard');
  const [extraSeats, setExtraSeats] = useState({ business: 0, 'mmo-team': 0 });
  const [activePlanId, setActivePlanId] = useState('starter');
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardZip, setCardZip] = useState('');
  const [appleIdEmail, setAppleIdEmail] = useState('');
  const [appleRegion, setAppleRegion] = useState('United States');
  const [btcNetwork, setBtcNetwork] = useState('Bitcoin Mainnet');
  const [btcRefundAddress, setBtcRefundAddress] = useState('');
  const [btcTxHash, setBtcTxHash] = useState('');
  const [googleWalletEmail, setGoogleWalletEmail] = useState('');
  const [googleWalletZip, setGoogleWalletZip] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [authGateOpen, setAuthGateOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const receiptTimerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(receiptTimerRef.current);
  }, []);

  const basePlanPrice =
    selectedPlan.id === 'mmo' && mmoTier === 'max'
      ? selectedPlan.proPrice
      : selectedPlan.baseSeats
        ? selectedPlan.monthlyPrice + (extraSeats[selectedPlan.id] || 0) * selectedPlan.extraSeatPrice
        : selectedPlan.monthlyPrice;

  const planPrice =
    billingCycle === 'yearly'
      ? Number((basePlanPrice * 0.8).toFixed(2))
      : Number(basePlanPrice.toFixed(2));

  const selectedPlanCredits =
    selectedPlan.id === 'mmo' && mmoTier === 'max'
      ? selectedPlan.proCredits
      : selectedPlan.monthlyCredits;

  const checkoutTotal = purchaseType === 'pack' ? selectedPack.price : planPrice;
  const checkoutCredits =
    purchaseType === 'pack' ? selectedPack.credits : selectedPlanCredits;

  const handlePay = (e) => {
    e.preventDefault();
    setPaymentError('');
    if (!user) {
      setAuthGateOpen(true);
      return;
    }

    if (paymentMethod === 'card') {
      if (!cardHolder.trim() || !cardNumber.trim() || !cardExpiry.trim() || !cardCvc.trim() || !cardZip.trim()) {
        setPaymentError('Please complete all cardholder, card, expiry, CVC, and billing ZIP fields.');
        return;
      }
    } else if (paymentMethod === 'apple_pay') {
      if (!appleIdEmail.includes('@')) {
        setPaymentError('Enter a valid Apple ID email for Apple Pay.');
        return;
      }
    } else if (paymentMethod === 'bitcoin') {
      if (!btcRefundAddress.trim() || !btcTxHash.trim()) {
        setPaymentError('Enter your return BTC address and transaction hash (TXID).');
        return;
      }
    } else if (paymentMethod === 'google_wallet') {
      if (!googleWalletEmail.includes('@') || !googleWalletZip.trim()) {
        setPaymentError('Enter your Google Account email and billing postal code.');
        return;
      }
    }

    if (purchaseType === 'pack') {
      addCredits(selectedPack.credits);
      setReceipt(`Added ${selectedPack.credits} credits via ${paymentMethod.replace('_', ' ').toUpperCase()}.`);
    } else {
      setActivePlanId(selectedPlan.id);
      if (selectedPlanCredits > 0) addCredits(selectedPlanCredits);
      setReceipt(
        `Subscribed to ${selectedPlan.name} (${billingCycle}) and credited ${selectedPlanCredits} credits.`,
      );
    }
    clearTimeout(receiptTimerRef.current);
    receiptTimerRef.current = setTimeout(() => setReceipt(null), 5000);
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
                    ? 'bg-white text-[#141519] font-semibold'
                    : 'text-[#a1a6b3] hover:text-white'
                }`}
              >
                {cycle === 'yearly' ? 'Yearly (-20%)' : 'Monthly'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          {NORMAL_PLANS.map((plan) => {
            const active = purchaseType === 'plan' && selectedPlan.id === plan.id;
            const isCurrent = activePlanId === plan.id;
            const rawPrice =
              plan.id === 'mmo' && mmoTier === 'max' ? plan.proPrice : plan.monthlyPrice;
            const displayPrice =
              billingCycle === 'yearly' ? Number((rawPrice * 0.8).toFixed(2)) : rawPrice;
            const creditsShown =
              plan.id === 'mmo' && mmoTier === 'max' ? plan.proCredits : plan.monthlyCredits;

            return (
              <div
                key={plan.id}
                onClick={() => {
                  setPurchaseType('plan');
                  setSelectedPlan(plan);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPurchaseType('plan');
                    setSelectedPlan(plan);
                  }
                }}
                className={`glass-card glass-card-hover p-5 text-left flex flex-col justify-between cursor-pointer transition-[transform,border-color,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 ${
                  active
                    ? 'border-2 border-[#ead191] bg-[#c8a45d]/14 ring-2 ring-[#ead191]/35 shadow-[0_0_32px_-6px_rgba(234,209,145,0.45)]'
                    : 'border-white/10 hover:border-[#ead191]/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold text-[#f2f0eb]">
                      {plan.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {active && (
                        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#ead191] text-[#141519]">
                          Selected
                        </span>
                      )}
                      {isCurrent && (
                        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#c8a45d]/20 text-[#dfc07c]">
                          Current
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-[#a29e95] mt-0.5">{plan.tagline}</p>

                  <div className="mt-2 font-display text-2xl font-bold text-[#dfc07c]">
                    ${displayPrice}
                    <span className="text-xs font-normal text-[#a29e95]"> / mo</span>
                  </div>

                  {plan.id === 'mmo' && (
                    <div
                      className="mt-3 inline-flex p-0.5 rounded-full bg-[#101216] border border-white/12"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setMmoTier('standard');
                          setPurchaseType('plan');
                          setSelectedPlan(plan);
                        }}
                        className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold cursor-pointer transition-colors ${
                          mmoTier === 'standard'
                            ? 'bg-white text-[#141519]'
                            : 'text-[#a1a6b3] hover:text-white'
                        }`}
                      >
                        $15.99 · 3.2k cr
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMmoTier('max');
                          setPurchaseType('plan');
                          setSelectedPlan(plan);
                        }}
                        className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold cursor-pointer transition-colors ${
                          mmoTier === 'max'
                            ? 'bg-[#8429ff] text-white'
                            : 'text-[#a1a6b3] hover:text-white'
                        }`}
                      >
                        $25.99 · 6k cr
                      </button>
                    </div>
                  )}

                  <ul className="mt-4 flex flex-col gap-2 text-xs text-[#a29e95]">
                    <li className="flex items-center gap-2 text-[#f2f0eb] font-medium">
                      <Check size={13} className="text-[#dfc07c] shrink-0" />
                      <span>{creditsShown.toLocaleString()} monthly credits</span>
                    </li>
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check size={13} className="text-[#dfc07c] shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <h3 className="font-display text-lg font-bold text-[#f2f0eb] mb-3">
          Business &amp; Team Plans
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEAM_PLANS.map((plan) => {
            const active = purchaseType === 'plan' && selectedPlan.id === plan.id;
            const added = extraSeats[plan.id] || 0;
            const totalSeats = plan.baseSeats + added;
            const rawPrice = plan.monthlyPrice + added * plan.extraSeatPrice;
            const displayPrice =
              billingCycle === 'yearly' ? Number((rawPrice * 0.8).toFixed(2)) : Number(rawPrice.toFixed(2));

            return (
              <div
                key={plan.id}
                onClick={() => {
                  setPurchaseType('plan');
                  setSelectedPlan(plan);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPurchaseType('plan');
                    setSelectedPlan(plan);
                  }
                }}
                className={`glass-card glass-card-hover p-5 text-left flex flex-col justify-between cursor-pointer transition-[transform,border-color,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 ${
                  active
                    ? 'border-2 border-[#ead191] bg-[#c8a45d]/14 ring-2 ring-[#ead191]/35 shadow-[0_0_32px_-6px_rgba(234,209,145,0.45)]'
                    : 'border-white/10 hover:border-[#ead191]/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold text-[#f2f0eb]">
                      {plan.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {active && (
                        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#ead191] text-[#141519]">
                          Selected
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-full bg-[#8429ff]/25 border border-[#8429ff]/45 text-[10px] font-mono text-[#e2ccff]">
                        {totalSeats} seats
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#a29e95] mt-0.5">{plan.tagline}</p>

                  <div className="mt-2 font-display text-2xl font-bold text-[#dfc07c]">
                    ${displayPrice}
                    <span className="text-xs font-normal text-[#a29e95]"> / mo</span>
                  </div>

                  <div
                    className="mt-3 flex items-center justify-between rounded-xl bg-[#101216] border border-white/10 px-3 py-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-xs text-[#a29e95]">
                      Seats ({plan.baseSeats} base + {added} extra)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExtraSeats((prev) => ({
                            ...prev,
                            [plan.id]: Math.max(0, (prev[plan.id] || 0) - 1),
                          }))
                        }
                        aria-label={`Remove seat from ${plan.name}`}
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs grid place-items-center cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-mono text-xs text-white w-5 text-center">
                        {totalSeats}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExtraSeats((prev) => ({
                            ...prev,
                            [plan.id]: (prev[plan.id] || 0) + 1,
                          }))
                        }
                        aria-label={`Add seat to ${plan.name}`}
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs grid place-items-center cursor-pointer"
                      >
                        +
                      </button>
                    </div>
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
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Payment Place */}
      <form onSubmit={handlePay} className="glass-card p-6 border-[#c8a45d]/25">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#c8a45d]/15 border border-[#c8a45d]/30 text-[#ead191] grid place-items-center shrink-0">
              <DollarSign size={17} />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#f2f0eb]">Payment</h2>
              <p className="text-xs text-[#a29e95]">
                {purchaseType === 'pack'
                  ? `${selectedPack.label} · ${selectedPack.credits} credits`
                  : `${selectedPlan.name} Plan (${billingCycle}) · ${selectedPlan.monthlyCredits} credits/mo`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setPaymentMethod(m.id);
                  setPaymentError('');
                }}
                className={
                  paymentMethod === m.id
                    ? 'btn-gold min-h-[38px] px-3.5 py-1.5 text-xs'
                    : 'btn-obsidian min-h-[38px] px-3.5 py-1.5 text-xs text-[#a29e95]'
                }
              >
                {m.id === 'card' && (
                  <span className="inline-flex items-center gap-1">
                    <CreditCard size={13} />
                    <VisaIcon />
                    <MastercardIcon />
                  </span>
                )}
                {m.id === 'apple_pay' && <AppleIcon size={14} />}
                {m.id === 'bitcoin' && <BitcoinIcon size={14} />}
                {m.id === 'google_wallet' && <GoogleIcon size={14} />}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {paymentMethod === 'card' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <input
              type="text"
              value={cardHolder}
              onChange={(e) => setCardHolder(e.target.value)}
              placeholder="Cardholder name"
              aria-label="Cardholder name"
              className="sm:col-span-2 px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none"
            />
            <input
              type="text"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="Card number (Visa / Mastercard)"
              aria-label="Card number"
              className="sm:col-span-2 px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none font-mono"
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
            <input
              type="text"
              value={cardZip}
              onChange={(e) => setCardZip(e.target.value)}
              placeholder="Billing ZIP / Postal"
              aria-label="Billing ZIP or postal code"
              className="sm:col-span-2 px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none font-mono"
            />
          </div>
        )}

        {paymentMethod === 'apple_pay' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <input
              type="email"
              value={appleIdEmail}
              onChange={(e) => setAppleIdEmail(e.target.value)}
              placeholder="Apple ID email"
              aria-label="Apple ID email"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none"
            />
            <select
              value={appleRegion}
              onChange={(e) => setAppleRegion(e.target.value)}
              aria-label="Apple Pay billing region"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 text-sm text-[#f2f0eb] outline-none"
            >
              <option>United States</option>
              <option>United Kingdom</option>
              <option>Singapore</option>
              <option>European Union</option>
              <option>International</option>
            </select>
          </div>
        )}

        {paymentMethod === 'bitcoin' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <select
              value={btcNetwork}
              onChange={(e) => setBtcNetwork(e.target.value)}
              aria-label="Bitcoin network"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 text-sm text-[#f2f0eb] outline-none"
            >
              <option>Bitcoin Mainnet</option>
              <option>Lightning Network</option>
            </select>
            <input
              type="text"
              value={btcRefundAddress}
              onChange={(e) => setBtcRefundAddress(e.target.value)}
              placeholder="Your return BTC address"
              aria-label="Return BTC address"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none font-mono"
            />
            <input
              type="text"
              value={btcTxHash}
              onChange={(e) => setBtcTxHash(e.target.value)}
              placeholder="Transaction hash (TXID)"
              aria-label="Bitcoin transaction hash"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none font-mono"
            />
          </div>
        )}

        {paymentMethod === 'google_wallet' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <input
              type="email"
              value={googleWalletEmail}
              onChange={(e) => setGoogleWalletEmail(e.target.value)}
              placeholder="Google Account email"
              aria-label="Google Account email"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none"
            />
            <input
              type="text"
              value={googleWalletZip}
              onChange={(e) => setGoogleWalletZip(e.target.value)}
              placeholder="Billing postal code"
              aria-label="Billing postal code"
              className="px-4 py-2.5 rounded-2xl bg-[#15151b] border border-white/10 focus:border-[#c8a45d]/50 text-sm text-[#f2f0eb] outline-none font-mono"
            />
          </div>
        )}

        {paymentError && (
          <p className="mb-4 text-xs text-[#ff6b78]" role="alert">
            {paymentError}
          </p>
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
