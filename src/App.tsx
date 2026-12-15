import { useEffect, useState } from 'react';
import { BankingPortal, PortalTab } from './components/BankingPortal';
import { LandingPage } from './components/LandingPage';
import { INITIAL_BANKING_STATE } from './data/initialBankingData';
import { BankingState, LedgerTransaction } from './types/banking';

const STORAGE_KEY = 'cytitrustfund_bank_state_v1';

function loadInitialState(): BankingState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BANKING_STATE;
    const parsed = JSON.parse(raw) as BankingState;
    if (!parsed || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.transactions)) {
      return INITIAL_BANKING_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_BANKING_STATE;
  }
}

export function App() {
  const [bankingState, setBankingState] = useState<BankingState>(() => loadInitialState());
  const [viewMode, setViewMode] = useState<'landing' | 'portal'>('landing');
  const [portalTab, setPortalTab] = useState<PortalTab>('overview');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bankingState));
    } catch {
      // Ignore storage quota issues
    }
  }, [bankingState]);

  const handleEnterPortal = (initialTab: PortalTab = 'overview') => {
    setPortalTab(initialTab);
    setViewMode('portal');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSubmitTransfer = (payload: {
    fromAccountId: string;
    toAccountId?: string;
    recipientName: string;
    recipientAccount: string;
    rail: 'Internal' | 'ACH' | 'SWIFT';
    amount: number;
    reference: string;
  }): { ok: boolean; error?: string } => {
    const sourceAcc = bankingState.accounts.find((a) => a.id === payload.fromAccountId);
    if (!sourceAcc) {
      return { ok: false, error: 'Source account not found.' };
    }
    if (payload.amount > sourceAcc.balance) {
      return { ok: false, error: 'Insufficient balance in selected source account.' };
    }
    if (payload.amount > sourceAcc.dailyLimit) {
      return { ok: false, error: 'Amount exceeds account daily settlement limit.' };
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const updatedSourceBalance = Number((sourceAcc.balance - payload.amount).toFixed(2));
    const newTransactions: LedgerTransaction[] = [];

    const debitTx: LedgerTransaction = {
      id: `tx-${Date.now()}`,
      accountId: sourceAcc.id,
      date: todayStr,
      counterparty: payload.recipientName,
      reference: payload.reference,
      category: payload.rail === 'Internal' ? 'Internal Transfer' : `${payload.rail} Wire`,
      direction: 'debit',
      amount: payload.amount,
      currency: sourceAcc.currency,
      status: payload.rail === 'SWIFT' ? 'Pending' : 'Posted',
      runningBalance: updatedSourceBalance,
    };
    newTransactions.push(debitTx);

    const updatedAccounts = bankingState.accounts.map((acc) => {
      if (acc.id === sourceAcc.id) {
        return { ...acc, balance: updatedSourceBalance };
      }
      if (payload.rail === 'Internal' && payload.toAccountId && acc.id === payload.toAccountId) {
        const fxFactor =
          sourceAcc.currency === acc.currency
            ? 1
            : sourceAcc.currency === 'USD' && acc.currency === 'GBP'
              ? 1 / 1.27
              : sourceAcc.currency === 'GBP' && acc.currency === 'USD'
                ? 1.27
                : 1;
        const creditedAmount = Number((payload.amount * fxFactor).toFixed(2));
        const nextBalance = Number((acc.balance + creditedAmount).toFixed(2));
        newTransactions.push({
          id: `tx-${Date.now() + 1}`,
          accountId: acc.id,
          date: todayStr,
          counterparty: sourceAcc.name,
          reference: payload.reference,
          category: 'Internal Transfer',
          direction: 'credit',
          amount: creditedAmount,
          currency: acc.currency,
          status: 'Posted',
          runningBalance: nextBalance,
        });
        return { ...acc, balance: nextBalance };
      }
      return acc;
    });

    setBankingState((prev) => ({
      ...prev,
      accounts: updatedAccounts,
      transactions: [...newTransactions, ...prev.transactions],
    }));

    return { ok: true };
  };

  const handleToggleCardFreeze = (cardId: string) => {
    setBankingState((prev) => ({
      ...prev,
      cards: prev.cards.map((card) =>
        card.id === cardId ? { ...card, frozen: !card.frozen } : card
      ),
    }));
  };

  const handleUpdateCardLimit = (cardId: string, newLimit: number) => {
    setBankingState((prev) => ({
      ...prev,
      cards: prev.cards.map((card) =>
        card.id === cardId ? { ...card, monthlyLimit: newLimit } : card
      ),
    }));
  };

  const handleToggleScheduledPayment = (paymentId: string) => {
    setBankingState((prev) => ({
      ...prev,
      scheduledPayments: prev.scheduledPayments.map((order) =>
        order.id === paymentId ? { ...order, active: !order.active } : order
      ),
    }));
  };

  const handleAddScheduledPayment = (payload: {
    payee: string;
    accountId: string;
    amount: number;
    cadence: 'Monthly' | 'Bi-Weekly' | 'Quarterly';
    nextDate: string;
    reference: string;
  }) => {
    const account = bankingState.accounts.find((a) => a.id === payload.accountId);
    setBankingState((prev) => ({
      ...prev,
      scheduledPayments: [
        {
          id: `sched-${Date.now()}`,
          payee: payload.payee,
          accountId: payload.accountId,
          amount: payload.amount,
          currency: account?.currency ?? 'USD',
          cadence: payload.cadence,
          nextDate: payload.nextDate,
          reference: payload.reference,
          active: true,
        },
        ...prev.scheduledPayments,
      ],
    }));
  };

  const handleResetDemoData = () => {
    setBankingState(INITIAL_BANKING_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  if (viewMode === 'portal') {
    return (
      <BankingPortal
        state={bankingState}
        activeTab={portalTab}
        onTabChange={setPortalTab}
        onExitPortal={() => setViewMode('landing')}
        onResetDemoData={handleResetDemoData}
        onSubmitTransfer={handleSubmitTransfer}
        onToggleCardFreeze={handleToggleCardFreeze}
        onUpdateCardLimit={handleUpdateCardLimit}
        onToggleScheduledPayment={handleToggleScheduledPayment}
        onAddScheduledPayment={handleAddScheduledPayment}
      />
    );
  }

  return <LandingPage onEnterPortal={handleEnterPortal} />;
}

export default App;
