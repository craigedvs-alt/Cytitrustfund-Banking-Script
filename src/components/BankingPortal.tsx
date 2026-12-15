import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarClock,
  Check,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Snowflake,
  X,
} from 'lucide-react';
import cardShowcaseImg from '../assets/images/banking_card_showcase_1797343161472.jpg';
import { BankingState, LedgerTransaction } from '../types/banking';
import { formatCurrency, formatShortDate } from '../utils/formatters';

export type PortalTab = 'overview' | 'accounts' | 'transfers' | 'cards' | 'scheduled';

interface BankingPortalProps {
  state: BankingState;
  activeTab: PortalTab;
  onTabChange: (tab: PortalTab) => void;
  onExitPortal: () => void;
  onResetDemoData: () => void;
  onSubmitTransfer: (payload: {
    fromAccountId: string;
    toAccountId?: string;
    recipientName: string;
    recipientAccount: string;
    rail: 'Internal' | 'ACH' | 'SWIFT';
    amount: number;
    reference: string;
  }) => { ok: boolean; error?: string };
  onToggleCardFreeze: (cardId: string) => void;
  onUpdateCardLimit: (cardId: string, newLimit: number) => void;
  onToggleScheduledPayment: (paymentId: string) => void;
  onAddScheduledPayment: (payload: {
    payee: string;
    accountId: string;
    amount: number;
    cadence: 'Monthly' | 'Bi-Weekly' | 'Quarterly';
    nextDate: string;
    reference: string;
  }) => void;
}

const NAV_ITEMS: { id: PortalTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'accounts', label: 'Accounts & Ledger', icon: ListOrdered },
  { id: 'transfers', label: 'Transfers & Wires', icon: ArrowLeftRight },
  { id: 'cards', label: 'Cards & Limits', icon: CreditCard },
  { id: 'scheduled', label: 'Standing Orders', icon: CalendarClock },
];

export const BankingPortal: React.FC<BankingPortalProps> = ({
  state,
  activeTab,
  onTabChange,
  onExitPortal,
  onResetDemoData,
  onSubmitTransfer,
  onToggleCardFreeze,
  onUpdateCardLimit,
  onToggleScheduledPayment,
  onAddScheduledPayment,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Accounts & Ledger filters
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'credit' | 'debit' | 'pending'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Transfer form state
  const [transferRail, setTransferRail] = useState<'Internal' | 'ACH' | 'SWIFT'>('Internal');
  const [fromAccountId, setFromAccountId] = useState(state.accounts[0]?.id ?? '');
  const [toAccountId, setToAccountId] = useState(state.accounts[1]?.id ?? '');
  const [recipientName, setRecipientName] = useState('');
  const [recipientAccount, setRecipientAccount] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [transferFeedback, setTransferFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Card reveal state
  const [revealedCardIds, setRevealedCardIds] = useState<Record<string, boolean>>({});
  const [cardImgFailed, setCardImgFailed] = useState(false);

  // Standing order modal/inline form
  const [showNewOrderForm, setShowNewOrderForm] = useState(false);
  const [newPayee, setNewPayee] = useState('');
  const [newOrderAccountId, setNewOrderAccountId] = useState(state.accounts[0]?.id ?? '');
  const [newOrderAmount, setNewOrderAmount] = useState('');
  const [newOrderCadence, setNewOrderCadence] = useState<'Monthly' | 'Bi-Weekly' | 'Quarterly'>('Monthly');
  const [newOrderDate, setNewOrderDate] = useState('2027-01-15');
  const [newOrderRef, setNewOrderRef] = useState('');

  const totalUsdEquivalent = useMemo(() => {
    return state.accounts.reduce((sum, acc) => {
      const rate = acc.currency === 'GBP' ? 1.27 : acc.currency === 'EUR' ? 1.09 : 1;
      return sum + acc.balance * rate;
    }, 0);
  }, [state.accounts]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.transactions.filter((tx) => {
      if (selectedAccountId !== 'all' && tx.accountId !== selectedAccountId) return false;
      if (ledgerFilter === 'credit' && tx.direction !== 'credit') return false;
      if (ledgerFilter === 'debit' && tx.direction !== 'debit') return false;
      if (ledgerFilter === 'pending' && tx.status !== 'Pending') return false;
      if (
        q &&
        !tx.counterparty.toLowerCase().includes(q) &&
        !tx.reference.toLowerCase().includes(q) &&
        !tx.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.transactions, selectedAccountId, ledgerFilter, searchQuery]);

  const handleExportCsv = () => {
    const headers = ['Date', 'Account', 'Counterparty', 'Reference', 'Category', 'Direction', 'Amount', 'Currency', 'Status'];
    const rows = filteredTransactions.map((tx) => {
      const accName = state.accounts.find((a) => a.id === tx.accountId)?.name ?? tx.accountId;
      return [
        tx.date,
        `"${accName.replace(/"/g, '""')}"`,
        `"${tx.counterparty.replace(/"/g, '""')}"`,
        `"${tx.reference.replace(/"/g, '""')}"`,
        `"${tx.category.replace(/"/g, '""')}"`,
        tx.direction,
        tx.amount.toFixed(2),
        tx.currency,
        tx.status,
      ].join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cytitrustfund-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleTransferFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(transferAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setTransferFeedback({ type: 'error', text: 'Enter a valid transfer amount greater than zero.' });
      return;
    }
    if (transferRail === 'Internal') {
      if (fromAccountId === toAccountId) {
        setTransferFeedback({ type: 'error', text: 'Select two different accounts for an internal transfer.' });
        return;
      }
      const targetAcc = state.accounts.find((a) => a.id === toAccountId);
      const res = onSubmitTransfer({
        fromAccountId,
        toAccountId,
        recipientName: targetAcc?.name ?? 'Internal Account',
        recipientAccount: targetAcc?.accountNumber ?? '',
        rail: 'Internal',
        amount: numericAmount,
        reference: transferReference.trim() || 'Internal Liquidity Transfer',
      });
      if (!res.ok) {
        setTransferFeedback({ type: 'error', text: res.error ?? 'Transfer failed.' });
        return;
      }
    } else {
      if (recipientName.trim().length < 2 || recipientAccount.trim().length < 4) {
        setTransferFeedback({ type: 'error', text: 'Enter recipient name and valid IBAN or routing/account number.' });
        return;
      }
      const res = onSubmitTransfer({
        fromAccountId,
        recipientName: recipientName.trim(),
        recipientAccount: recipientAccount.trim(),
        rail: transferRail,
        amount: numericAmount,
        reference: transferReference.trim() || `${transferRail} Settlement`,
      });
      if (!res.ok) {
        setTransferFeedback({ type: 'error', text: res.error ?? 'Wire failed.' });
        return;
      }
    }

    setTransferAmount('');
    setTransferReference('');
    setRecipientName('');
    setRecipientAccount('');
    setTransferFeedback({ type: 'success', text: 'Transfer recorded and ledger balances updated.' });
  };

  const handleCreateStandingOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(newOrderAmount);
    if (newPayee.trim().length < 2 || !Number.isFinite(amt) || amt <= 0) return;
    onAddScheduledPayment({
      payee: newPayee.trim(),
      accountId: newOrderAccountId,
      amount: amt,
      cadence: newOrderCadence,
      nextDate: newOrderDate,
      reference: newOrderRef.trim() || 'Scheduled Settlement',
    });
    setNewPayee('');
    setNewOrderAmount('');
    setNewOrderRef('');
    setShowNewOrderForm(false);
  };

  const currentTabTitle = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Overview';

  const renderLedgerRows = (transactions: LedgerTransaction[]) => {
    if (transactions.length === 0) {
      return (
        <tr>
          <td colSpan={6} className="py-10 px-5 text-center text-sm text-slate-500">
            No transactions match the active filter criteria.
          </td>
        </tr>
      );
    }
    return transactions.map((tx) => {
      const account = state.accounts.find((a) => a.id === tx.accountId);
      const isCredit = tx.direction === 'credit';
      return (
        <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
          <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
            {formatShortDate(tx.date)}
          </td>
          <td className="py-3 px-4">
            <div className="text-sm font-medium text-slate-900">{tx.counterparty}</div>
            <div className="text-xs text-slate-500">
              {tx.reference} · {tx.category}
            </div>
          </td>
          <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
            {account?.name ?? tx.accountId}
          </td>
          <td className="py-3 px-4 text-xs whitespace-nowrap">
            <span className={tx.status === 'Posted' ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
              {tx.status}
            </span>
          </td>
          <td
            className={`py-3 px-4 text-right font-mono text-sm font-medium whitespace-nowrap tabular-nums ${
              isCredit ? 'text-emerald-700' : 'text-slate-900'
            }`}
          >
            {isCredit ? '+' : '-'}
            {formatCurrency(tx.amount, tx.currency)}
          </td>
          <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
            {formatCurrency(tx.runningBalance, tx.currency)}
          </td>
        </tr>
      );
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-slate-200 shrink-0">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={onExitPortal}
            className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap cursor-pointer"
          >
            Cytitrustfund Bank
          </button>
        </div>

        <nav aria-label="Portal sections" className="flex-1 px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div>
            <div className="text-sm font-medium text-slate-900">{state.holderName}</div>
            <div className="text-xs font-mono text-slate-500">{state.clientCode}</div>
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={onResetDemoData}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Sample Balances
            </button>
            <button
              type="button"
              onClick={onExitPortal}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Return to Public Site
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="font-display font-bold text-slate-900">Cytitrustfund Bank</span>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-600 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onTabChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg ${
                      active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onExitPortal}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Return to Public Site
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>Client Portal</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-medium text-slate-900">{currentTabTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('transfers')}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-950 rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Transfer
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1200px] w-full mx-auto space-y-8">
          {/* OVERVIEW VIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-6 lg:p-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Consolidated Liquidity · USD Equivalent
                    </div>
                    <div className="font-mono text-3xl lg:text-4xl font-semibold text-slate-900 tabular-nums mt-1">
                      {formatCurrency(totalUsdEquivalent, 'USD')}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    {state.accounts.length} Active Accounts · {state.cards.filter((c) => !c.frozen).length} Active Cards · {state.scheduledPayments.filter((s) => s.active).length} Standing Orders
                  </div>
                </div>

                <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 pt-6">
                  {state.accounts.map((acc, index) => (
                    <div
                      key={acc.id}
                      className={`${index === 0 ? 'pb-5 md:pb-0 md:pr-6' : index === 1 ? 'py-5 md:py-0 md:px-6' : 'pt-5 md:pt-0 md:pl-6'}`}
                    >
                      <div className="text-xs text-slate-500">
                        {acc.type} · {acc.currency}
                      </div>
                      <div className="text-sm font-medium text-slate-900 mt-1">{acc.name}</div>
                      <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums mt-2">
                        {formatCurrency(acc.balance, acc.currency)}
                      </div>
                      <div className="font-mono text-xs text-slate-500 mt-2">
                        Acct {acc.accountNumber} · {acc.apy.toFixed(2)}% APY
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Recent Ledger Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => onTabChange('accounts')}
                    className="text-xs font-medium text-blue-950 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    View full ledger
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/50">
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Counterparty &amp; Reference</th>
                        <th className="py-3 px-4">Account</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {renderLedgerRows(state.transactions.slice(0, 5))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ACCOUNTS & LEDGER VIEW */}
          {activeTab === 'accounts' && (
            <>
              <div className="grid md:grid-cols-3 gap-4">
                {state.accounts.map((acc) => {
                  const isSelected = selectedAccountId === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedAccountId(isSelected ? 'all' : acc.id)}
                      className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className={`text-xs ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {acc.type} · {acc.currency}
                      </div>
                      <div className="text-sm font-semibold mt-1">{acc.name}</div>
                      <div className="font-mono text-xl font-semibold tabular-nums mt-3">
                        {formatCurrency(acc.balance, acc.currency)}
                      </div>
                      <div className={`font-mono text-xs mt-2 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {acc.routingOrIban}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {(['all', 'credit', 'debit', 'pending'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setLedgerFilter(mode)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            ledgerFilter === mode
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {mode === 'all'
                            ? 'All Entries'
                            : mode === 'credit'
                              ? 'Credits'
                              : mode === 'debit'
                                ? 'Debits'
                                : 'Pending'}
                        </button>
                      ))}
                    </div>
                    {selectedAccountId !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setSelectedAccountId('all')}
                        className="text-xs font-medium text-blue-950 hover:underline px-2 py-1 cursor-pointer"
                      >
                        Clear account filter
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="relative flex-1 md:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search counterparty or ref"
                        className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-950"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Download CSV
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/50">
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Counterparty &amp; Reference</th>
                        <th className="py-3 px-4">Account</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {renderLedgerRows(filteredTransactions)}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* TRANSFERS & WIRES VIEW */}
          {activeTab === 'transfers' && (
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 lg:p-8">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Initiate Transfer or Wire Settlement
                </h2>
                <p className="text-sm text-slate-600 mt-1 mb-6">
                  Move capital between internal Cytitrustfund accounts or settle external domestic ACH and international SWIFT wires.
                </p>

                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6">
                  {(['Internal', 'ACH', 'SWIFT'] as const).map((rail) => (
                    <button
                      key={rail}
                      type="button"
                      onClick={() => {
                        setTransferRail(rail);
                        setTransferFeedback(null);
                      }}
                      className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        transferRail === rail
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {rail === 'Internal' ? 'Internal Transfer' : rail === 'ACH' ? 'Domestic ACH' : 'SWIFT Wire'}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleTransferFormSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="from-account" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Source Account
                    </label>
                    <select
                      id="from-account"
                      value={fromAccountId}
                      onChange={(e) => setFromAccountId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-950"
                    >
                      {state.accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} ({formatCurrency(acc.balance, acc.currency)})
                        </option>
                      ))}
                    </select>
                  </div>

                  {transferRail === 'Internal' ? (
                    <div>
                      <label htmlFor="to-account" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Destination Account
                      </label>
                      <select
                        id="to-account"
                        value={toAccountId}
                        onChange={(e) => setToAccountId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-950"
                      >
                        {state.accounts.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name} ({acc.currency})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="recipient-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                          Beneficiary Name
                        </label>
                        <input
                          id="recipient-name"
                          type="text"
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          placeholder="Bishopsgate Clearing Ltd"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-950"
                        />
                      </div>
                      <div>
                        <label htmlFor="recipient-acct" className="block text-xs font-medium text-slate-700 mb-1.5">
                          {transferRail === 'SWIFT' ? 'IBAN / SWIFT BIC' : 'Routing & Account Number'}
                        </label>
                        <input
                          id="recipient-acct"
                          type="text"
                          value={recipientAccount}
                          onChange={(e) => setRecipientAccount(e.target.value)}
                          placeholder={transferRail === 'SWIFT' ? 'GB29 NWBK 6016 1331 9268 19' : '021000021 · 99401288'}
                          className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-950"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="transfer-amount" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Amount
                      </label>
                      <input
                        id="transfer-amount"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                        placeholder="5000.00"
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-950"
                      />
                    </div>
                    <div>
                      <label htmlFor="transfer-ref" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Payment Reference / Memo
                      </label>
                      <input
                        id="transfer-ref"
                        type="text"
                        value={transferReference}
                        onChange={(e) => setTransferReference(e.target.value)}
                        placeholder="Q4 Reserve Allocation"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-950"
                      />
                    </div>
                  </div>

                  {transferFeedback && (
                    <div
                      role="status"
                      className={`p-3.5 rounded-lg border text-sm flex items-center gap-2 ${
                        transferFeedback.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      {transferFeedback.type === 'success' && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      <span>{transferFeedback.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm font-medium text-white bg-blue-950 rounded-lg hover:bg-blue-900 transition-colors cursor-pointer"
                  >
                    Submit {transferRail} Settlement
                  </button>
                </form>
              </div>

              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Available Settlement Balances
                </h3>
                <div className="divide-y divide-slate-200">
                  {state.accounts.map((acc) => (
                    <div key={acc.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-slate-900">{acc.name}</div>
                        <div className="text-xs font-mono text-slate-500">{acc.accountNumber}</div>
                      </div>
                      <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(acc.balance, acc.currency)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
                  Internal transfers between USD and GBP accounts automatically apply interbank spot conversion without markup. SWIFT wires enter Pending verification until clearing cut-off.
                </div>
              </div>
            </div>
          )}

          {/* CARDS & LIMITS VIEW */}
          {activeTab === 'cards' && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                {state.cards.map((card) => {
                  const revealed = !!revealedCardIds[card.id];
                  const spendPct = Math.min(100, Math.round((card.monthlySpend / card.monthlyLimit) * 100));
                  return (
                    <div key={card.id} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-xs text-slate-500">
                            {card.tier} ·{' '}
                            <span className={card.frozen ? 'text-red-700 font-medium' : 'text-emerald-700 font-medium'}>
                              {card.frozen ? 'Frozen' : 'Active'}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
                            {card.label}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleCardFreeze(card.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                            card.frozen
                              ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
                          {card.frozen ? 'Unfreeze Card' : 'Freeze Card'}
                        </button>
                      </div>

                      <div className="p-5 rounded-xl bg-slate-900 text-white space-y-6">
                        <div className="flex items-center justify-between text-xs text-slate-300">
                          <span className="font-display font-medium">Cytitrustfund Bank</span>
                          <span>{card.tier}</span>
                        </div>
                        <div className="font-mono text-lg tracking-wider tabular-nums">
                          {revealed ? card.fullNumber : `•••• •••• •••• ${card.last4}`}
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <div>
                            <div className="text-slate-400">Cardholder</div>
                            <div className="font-medium mt-0.5">{card.cardholder}</div>
                          </div>
                          <div>
                            <div className="text-slate-400">Expires</div>
                            <div className="font-mono mt-0.5 tabular-nums">{card.expiry}</div>
                          </div>
                          <div>
                            <div className="text-slate-400">CVV</div>
                            <div className="font-mono mt-0.5 tabular-nums">{revealed ? card.cvv : '•••'}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedCardIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                          >
                            {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {revealed ? 'Hide' : 'Reveal'}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600">Monthly Spend Utilization</span>
                          <span className="font-mono font-medium text-slate-900 tabular-nums">
                            {formatCurrency(card.monthlySpend, 'USD')} / {formatCurrency(card.monthlyLimit, 'USD')}
                          </span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${card.frozen ? 'bg-red-600' : 'bg-blue-950'}`}
                            style={{ width: `${spendPct}%` }}
                          />
                        </div>
                        <div className="pt-2 flex items-center justify-between gap-4">
                          <label htmlFor={`limit-${card.id}`} className="text-xs font-medium text-slate-700">
                            Adjust Monthly Limit
                          </label>
                          <input
                            id={`limit-${card.id}`}
                            type="range"
                            min={5000}
                            max={100000}
                            step={2500}
                            value={card.monthlyLimit}
                            onChange={(e) => onUpdateCardLimit(card.id, Number(e.target.value))}
                            className="w-48 accent-blue-950 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4 aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                  {!cardImgFailed ? (
                    <img
                      src={cardShowcaseImg}
                      alt="Private Obsidian Metal Card presentation"
                      referrerPolicy="no-referrer"
                      onError={() => setCardImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white text-sm">
                      Private Metal Card
                    </div>
                  )}
                </div>
                <div className="md:col-span-8">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Hardware Card Custody &amp; Replacement
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Private Obsidian metal cards settle directly against your Premier Operating Account with zero foreign transaction fees worldwide. Lost cards can be frozen instantaneously above while recurring virtual subscriptions remain unaffected.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STANDING ORDERS VIEW */}
          {activeTab === 'scheduled' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Scheduled Payments &amp; Standing Orders
                  </h2>
                  <p className="text-sm text-slate-600">
                    Automated recurring transfers and supplier settlements.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewOrderForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-blue-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  {showNewOrderForm ? 'Close Form' : 'New Standing Order'}
                </button>
              </div>

              {showNewOrderForm && (
                <form
                  onSubmit={handleCreateStandingOrder}
                  className="bg-white rounded-xl border border-slate-200 p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
                >
                  <div>
                    <label htmlFor="order-payee" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Payee Name
                    </label>
                    <input
                      id="order-payee"
                      type="text"
                      value={newPayee}
                      onChange={(e) => setNewPayee(e.target.value)}
                      placeholder="Vanguard Logistics"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="order-account" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Source Account
                    </label>
                    <select
                      id="order-account"
                      value={newOrderAccountId}
                      onChange={(e) => setNewOrderAccountId(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {state.accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} ({acc.currency})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="order-amount" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Amount
                    </label>
                    <input
                      id="order-amount"
                      type="number"
                      step="0.01"
                      min="1"
                      value={newOrderAmount}
                      onChange={(e) => setNewOrderAmount(e.target.value)}
                      placeholder="2500.00"
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="order-cadence" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Cadence &amp; Next Date
                    </label>
                    <div className="flex gap-2">
                      <select
                        id="order-cadence"
                        value={newOrderCadence}
                        onChange={(e) =>
                          setNewOrderCadence(e.target.value as 'Monthly' | 'Bi-Weekly' | 'Quarterly')
                        }
                        className="w-1/2 px-2 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="Monthly">Monthly</option>
                        <option value="Bi-Weekly">Bi-Weekly</option>
                        <option value="Quarterly">Quarterly</option>
                      </select>
                      <input
                        type="date"
                        value={newOrderDate}
                        onChange={(e) => setNewOrderDate(e.target.value)}
                        className="w-1/2 px-2 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-950 rounded-lg hover:bg-blue-900 cursor-pointer"
                  >
                    Save Order
                  </button>
                </form>
              )}

              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/50">
                      <th className="py-3.5 px-5">Payee &amp; Reference</th>
                      <th className="py-3.5 px-5">Source Account</th>
                      <th className="py-3.5 px-5">Cadence</th>
                      <th className="py-3.5 px-5">Next Execution</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Amount</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {state.scheduledPayments.map((order) => {
                      const account = state.accounts.find((a) => a.id === order.accountId);
                      return (
                        <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-4 px-5">
                            <div className="font-medium text-slate-900">{order.payee}</div>
                            <div className="text-xs text-slate-500">{order.reference}</div>
                          </td>
                          <td className="py-4 px-5 text-xs text-slate-600">{account?.name ?? order.accountId}</td>
                          <td className="py-4 px-5 text-xs text-slate-600">{order.cadence}</td>
                          <td className="py-4 px-5 font-mono text-xs text-slate-600 tabular-nums">
                            {formatShortDate(order.nextDate)}
                          </td>
                          <td className="py-4 px-5 text-xs font-medium">
                            <span className={order.active ? 'text-emerald-700' : 'text-amber-700'}>
                              {order.active ? 'Active' : 'Paused'}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right font-mono font-medium text-slate-900 tabular-nums">
                            {formatCurrency(order.amount, order.currency)}
                          </td>
                          <td className="py-4 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => onToggleScheduledPayment(order.id)}
                              className="text-xs font-medium text-blue-950 hover:underline whitespace-nowrap cursor-pointer"
                            >
                              {order.active ? 'Pause' : 'Resume'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
