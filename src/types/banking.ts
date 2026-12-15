export type CurrencyCode = 'USD' | 'GBP' | 'EUR';

export type TransactionStatus = 'Posted' | 'Pending';
export type TransactionDirection = 'credit' | 'debit';

export interface BankAccount {
  id: string;
  name: string;
  type: 'Current' | 'Treasury Reserve' | 'Multi-Currency';
  accountNumber: string;
  routingOrIban: string;
  currency: CurrencyCode;
  balance: number;
  apy: number;
  dailyLimit: number;
}

export interface LedgerTransaction {
  id: string;
  accountId: string;
  date: string;
  counterparty: string;
  reference: string;
  category: string;
  direction: TransactionDirection;
  amount: number;
  currency: CurrencyCode;
  status: TransactionStatus;
  runningBalance: number;
}

export interface BankCard {
  id: string;
  label: string;
  tier: 'Private Metal' | 'Corporate Virtual';
  linkedAccountId: string;
  last4: string;
  fullNumber: string;
  expiry: string;
  cvv: string;
  cardholder: string;
  monthlyLimit: number;
  monthlySpend: number;
  frozen: boolean;
}

export interface ScheduledPayment {
  id: string;
  payee: string;
  accountId: string;
  amount: number;
  currency: CurrencyCode;
  cadence: 'Monthly' | 'Bi-Weekly' | 'Quarterly';
  nextDate: string;
  reference: string;
  active: boolean;
}

export interface BankingState {
  holderName: string;
  clientCode: string;
  accounts: BankAccount[];
  transactions: LedgerTransaction[];
  cards: BankCard[];
  scheduledPayments: ScheduledPayment[];
}
