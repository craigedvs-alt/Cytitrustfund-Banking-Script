import React, { useState } from 'react';
import { ArrowRight, Building2, Check, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import heroImg from '../assets/images/hero_bank_headquarters_1797343161502.jpg';
import cardShowcaseImg from '../assets/images/banking_card_showcase_1797343161472.jpg';

interface LandingPageProps {
  onEnterPortal: (initialTab?: 'overview' | 'accounts' | 'transfers' | 'cards' | 'scheduled') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterPortal }) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [cardImgFailed, setCardImgFailed] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [tier, setTier] = useState('Commercial Treasury');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    if (trimmedName.length < 2) {
      setFormError('Enter your full name or company representative name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Enter a valid corporate or personal email address.');
      return;
    }
    setFormError(null);
    const refCode = `CTF-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refCode);
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      {/* Top Bar Contract: strictly 1 row, 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-900"
          >
            Cytitrustfund Bank
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#accounts" className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Accounts
            </a>
            <a href="#treasury" className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Treasury
            </a>
            <a href="#cards" className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Cards
            </a>
            <a href="#security" className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Security
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onEnterPortal('overview')}
              className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-blue-950 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
            >
              Online Banking
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="max-w-[1200px] mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
          <div className="grid lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium tracking-wide text-slate-500 mb-4">
                  Cytitrustfund Bank PLC · London &amp; New York Clearing
                </p>
                <h1
                  className="font-display font-semibold tracking-tight text-slate-900 leading-[1.08] mb-5"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
                >
                  Private and commercial banking built for clarity
                </h1>
                <p className="text-base leading-relaxed text-slate-600 max-w-xl mb-8">
                  Manage multi-currency operating balances, institutional treasury reserves,
                  automated standing orders, and private metal cards from a unified ledger
                  designed for fast settlement.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => onEnterPortal('overview')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-950 rounded-lg hover:bg-blue-900 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
                >
                  Access Online Portal
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#accounts"
                  className="text-sm font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Compare account tiers
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!heroImgFailed ? (
                  <img
                    src={heroImg}
                    alt="Cytitrustfund Bank PLC limestone and glass headquarters at dusk"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 flex flex-col items-center justify-center p-8 text-white">
                    <Building2 className="w-10 h-10 mb-3 text-slate-300" aria-hidden="true" />
                    <p className="font-display text-lg font-medium">Cytitrustfund Bank PLC</p>
                    <p className="text-sm text-slate-300 mt-1">Bishopsgate Private &amp; Institutional Banking</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column institutional proof bar below hero split */}
          <div className="mt-12 pt-8 pb-2 border-t border-b border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">$14.8B</div>
              <div className="text-sm text-slate-500 mt-1">Client assets under custody</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">4.85%</div>
              <div className="text-sm text-slate-500 mt-1">APY on Treasury Reserve</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">0.00%</div>
              <div className="text-sm text-slate-500 mt-1">Markup on interbank FX</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">24/7</div>
              <div className="text-sm text-slate-500 mt-1">Real-time ledger clearing</div>
            </div>
          </div>
        </section>

        {/* Core Capabilities Asymmetric Bento Grid */}
        <section id="treasury" className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900" style={{ textWrap: 'balance' }}>
              Core banking infrastructure for operating capital and private wealth
            </h2>
            <p className="text-base text-slate-600 mt-3">
              Every account connects directly to real-time domestic and cross-border rails with full audit traceability.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-8 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  01. Multi-Currency Operating Accounts
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 mt-3 max-w-xl">
                  Hold USD, GBP, and EUR under dedicated IBAN and domestic routing numbers. Reconcile incoming receivables against outgoing wires in a unified tabular ledger with instant CSV statement exports.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-slate-500">
                  SWIFT BIC: CTFBUS33 · Faster Payments · Fedwire &amp; CHAPS
                </div>
                <button
                  type="button"
                  onClick={() => onEnterPortal('accounts')}
                  className="text-sm font-medium text-blue-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Inspect live ledger
                </button>
              </div>
            </div>

            <div className="p-8 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  02. Treasury Reserve
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 mt-3">
                  Earn 4.85% APY on idle corporate or personal liquidity with zero lock-up periods and automated nightly sweep rules from operating balances.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">4.85% APY</span>
                <button
                  type="button"
                  onClick={() => onEnterPortal('transfers')}
                  className="text-sm font-medium text-blue-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Transfer funds
                </button>
              </div>
            </div>

            <div id="cards" className="lg:col-span-2 p-8 rounded-xl border border-slate-200 bg-white grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  03. Private Metal &amp; Virtual Cards
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 mt-3">
                  Issue matte obsidian metal cards for executives and single-purpose virtual cards for vendor subscriptions. Adjust monthly spend ceilings or freeze any card in under a second.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onEnterPortal('cards')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Manage cards &amp; limits
                  </button>
                </div>
              </div>
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                {!cardImgFailed ? (
                  <img
                    src={cardShowcaseImg}
                    alt="Cytitrustfund Private Obsidian metal bank card on travertine stone desk"
                    referrerPolicy="no-referrer"
                    onError={() => setCardImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center text-white p-6">
                    <CreditCard className="w-8 h-8 mb-2 text-slate-300" aria-hidden="true" />
                    <span className="text-sm font-medium">Private Obsidian Card</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-8 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  04. Standing Orders
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 mt-3">
                  Schedule recurring supplier settlements, commercial leases, and reserve sweeps with clear next-execution dates and one-click pause controls.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
                <span className="text-xs text-slate-500">ACH · SEPA · Faster Payments</span>
                <button
                  type="button"
                  onClick={() => onEnterPortal('scheduled')}
                  className="text-sm font-medium text-blue-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View schedule
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Account Tiers Comparison Table */}
        <section id="accounts" className="bg-slate-50 border-t border-b border-slate-200 py-16">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Account tiers and settlement limits
                </h2>
                <p className="text-base text-slate-600 mt-2">
                  Transparent fee schedules with dedicated relationship custody across every tier.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterPortal('overview')}
                className="text-sm font-medium text-blue-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
              >
                Explore sample client portal
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/50">
                    <th className="py-3.5 px-5">Account Tier</th>
                    <th className="py-3.5 px-5">Designed For</th>
                    <th className="py-3.5 px-5 text-right">Treasury APY</th>
                    <th className="py-3.5 px-5 text-right">Daily Wire Limit</th>
                    <th className="py-3.5 px-5 text-right">Monthly Fee</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  <tr className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-5 font-medium text-slate-900">Personal Premier</td>
                    <td className="py-4 px-5 text-slate-600">Individual private banking &amp; multi-currency travel</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">4.15%</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">$100,000</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">$0</td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setTier('Personal Premier');
                          document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="text-sm font-medium text-blue-950 hover:underline whitespace-nowrap cursor-pointer"
                      >
                        Select tier
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-5 font-medium text-slate-900">Commercial Treasury</td>
                    <td className="py-4 px-5 text-slate-600">Operating companies managing payroll and supplier wires</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">4.60%</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">$500,000</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">$45</td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setTier('Commercial Treasury');
                          document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="text-sm font-medium text-blue-950 hover:underline whitespace-nowrap cursor-pointer"
                      >
                        Select tier
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-5 font-medium text-slate-900">Private Wealth</td>
                    <td className="py-4 px-5 text-slate-600">Family offices, funds, and institutional custody</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">4.85%</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">$2,500,000</td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-900">$150</td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setTier('Private Wealth');
                          document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="text-sm font-medium text-blue-950 hover:underline whitespace-nowrap cursor-pointer"
                      >
                        Select tier
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Security & Account Opening Form */}
        <section id="security" className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900" style={{ textWrap: 'balance' }}>
                Safeguarded reserves and verifiable clearing
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Cytitrustfund Bank PLC separates client operating funds from institutional capital, applies hardware-backed session signing for high-value wires, and enforces deterministic ledger reconciliation.
              </p>
              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-blue-950 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-medium text-slate-900">Segregated Reserve Custody</div>
                    <div className="text-sm text-slate-600">
                      Client treasury balances are held 1:1 in sovereign short-duration instruments and central clearing accounts.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-blue-950 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-medium text-slate-900">Dual-Authorization Wire Controls</div>
                    <div className="text-sm text-slate-600">
                      Enforce custom daily limits, payee allowlists, and instant card freezes from any desktop or mobile browser.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div id="apply" className="lg:col-span-6 p-8 rounded-xl border border-slate-200 bg-white">
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Request an Account Opening Packet
              </h3>
              <p className="text-sm text-slate-600 mt-1 mb-6">
                Receive onboarding documentation and KYB/KYC checklist from our London or New York desk.
              </p>

              {submittedRef ? (
                <div className="p-5 rounded-lg border border-emerald-200 bg-emerald-50/70">
                  <div className="flex items-center gap-2 text-emerald-800 font-medium text-sm">
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Request registered · Reference {submittedRef}
                  </div>
                  <p className="text-sm text-slate-700 mt-2">
                    An onboarding officer has prepared your {tier} packet for {email}. You may also explore the live client portal immediately.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onEnterPortal('overview')}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-950 rounded-lg hover:bg-blue-900 transition-colors cursor-pointer"
                    >
                      Open Online Banking Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRef(null);
                        setFullName('');
                        setEmail('');
                      }}
                      className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-4" noValidate>
                  <div>
                    <label htmlFor="applicant-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Full Name or Authorized Signatory
                    </label>
                    <input
                      id="applicant-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Eleanor Vance"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-950 focus:border-blue-950"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="applicant-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Work or Personal Email
                    </label>
                    <input
                      id="applicant-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.vance@northbridge.co.uk"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-950 focus:border-blue-950"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="account-tier" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Account Tier
                    </label>
                    <select
                      id="account-tier"
                      value={tier}
                      onChange={(e) => setTier(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-950 focus:border-blue-950"
                    >
                      <option value="Personal Premier">Personal Premier</option>
                      <option value="Commercial Treasury">Commercial Treasury</option>
                      <option value="Private Wealth">Private Wealth</option>
                    </select>
                  </div>

                  {formError && (
                    <p className="text-sm text-red-700" role="alert">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-blue-950 transition-colors duration-150 cursor-pointer"
                  >
                    Request Onboarding Packet
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="font-display font-semibold text-slate-900">Cytitrustfund Bank PLC</div>
            <div className="text-xs text-slate-500 mt-1">
              Registered Commercial &amp; Private Bank · Bishopsgate, London · Member Deposit Protection Scheme
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
            <a href="#accounts" className="hover:text-slate-900">Accounts</a>
            <a href="#treasury" className="hover:text-slate-900">Treasury</a>
            <a href="#cards" className="hover:text-slate-900">Cards</a>
            <button
              type="button"
              onClick={() => onEnterPortal('overview')}
              className="font-medium text-slate-900 hover:underline cursor-pointer"
            >
              Client Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
