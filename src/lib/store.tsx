'use client';

import * as React from 'react';

import { BALANCES, INVOICES, MEMBERS, PARENT, TODAY, TRANSACTIONS, type Balances, type Business, type Code, type Invoice, type Member, type Transaction } from './data';

type NewTransaction = Omit<Transaction, 'ref' | 'day'>;

type Store = {
  balances: Balances;
  transactions: Transaction[];
  invoices: Invoice[];
  notice: string;
  query: string;
  setQuery: (query: string) => void;
  dark: boolean;
  toggleTheme: () => void;
  /** Records a transaction and moves the given amounts out of (negative) or into balances. */
  record: (entry: NewTransaction, changes: Partial<Balances>, notice: string) => void;
  createInvoice: (invoice: Omit<Invoice, 'ref' | 'created' | 'status'>, notice: string) => string;
  preferred: Code | null;
  togglePreferred: (code: Code) => void;
  /** Empty wallets the business chose not to display. */
  hiddenWallets: Code[];
  toggleWallet: (code: Code) => void;
  settlement: Code | 'original';
  setSettlement: (settlement: Code | 'original') => void;
  clearNotice: () => void;
  notify: (message: string) => void;
  members: Member[];
  saveMember: (member: Member, notice: string) => void;
  removeMember: (email: string) => void;
  businesses: Business[];
  addBusiness: (name: string, location: string) => void;
  notifications: boolean;
  setNotifications: (on: boolean) => void;
  /** Settles a pending payout; rejecting it returns the funds to their wallets. */
  resolvePayout: (ref: string, outcome: 'Completed' | 'Failed', providerReference: string) => void;
  resetDemo: () => void;
  /** An account created or reset in this session. Preview only, kept in memory. */
  account: { email: string; password: string } | null;
  setAccount: (account: { email: string; password: string }) => void;
};

const StoreContext = React.createContext<Store | null>(null);

// In memory only: reloading the page restores the sample data.
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [balances, setBalances] = React.useState(BALANCES);
  const [transactions, setTransactions] = React.useState(TRANSACTIONS);
  const [invoices, setInvoices] = React.useState(INVOICES);
  const [notice, setNotice] = React.useState('');
  const [query, setQuery] = React.useState('');
  const [dark, setDark] = React.useState(false);
  const [preferred, setPreferred] = React.useState<Code | null>(null);
  const [hiddenWallets, setHiddenWallets] = React.useState<Code[]>([]);
  const [settlement, setSettlement] = React.useState<Code | 'original'>('original');

  const [members, setMembers] = React.useState(MEMBERS);
  const [businesses, setBusinesses] = React.useState([PARENT]);
  const [notifications, setNotifications] = React.useState(true);

  const [account, setAccount] = React.useState<Store['account']>(null);

  // Stable, so the notice's own timer is not restarted by every render.
  const clearNotice = React.useCallback(() => setNotice(''), []);

  const value: Store = {
    balances,
    transactions,
    invoices,
    notice,
    query,
    setQuery,
    dark,
    toggleTheme: () => {
      document.documentElement.classList.toggle('dark', !dark);
      setDark(!dark);
    },
    record: (entry, changes, message) => {
      setBalances((current) => {
        const next = { ...current };
        for (const [code, delta] of Object.entries(changes)) next[code as Code] += delta;
        return next;
      });
      setTransactions((current) => [
        { ...entry, ref: `BQ-2026-${String(current.length + 1).padStart(4, '0')}`, day: 30 },
        ...current,
      ]);
      setNotice(message);
    },
    createInvoice: (invoice, message) => {
      const ref = `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`;
      setInvoices((current) => [...current, { ...invoice, ref, created: TODAY, status: 'Awaiting payment' }]);
      setNotice(message);
      return ref;
    },
    preferred,
    togglePreferred: (code) => setPreferred((current) => (current === code ? null : code)),
    hiddenWallets,
    toggleWallet: (code) =>
      setHiddenWallets((current) => (current.includes(code) ? current.filter((c) => c !== code) : [...current, code])),
    settlement,
    setSettlement,
    clearNotice,
    notify: setNotice,
    members,
    saveMember: (member, message) => {
      setMembers((current) =>
        current.some((m) => m.email === member.email)
          ? current.map((m) => (m.email === member.email ? member : m))
          : [...current, member],
      );
      setNotice(message);
    },
    removeMember: (email) => {
      setMembers((current) => current.filter((m) => m.email !== email || m.role === 'Owner'));
      setNotice('Team member removed.');
    },
    businesses,
    addBusiness: (name, location) => {
      setBusinesses((current) => [...current, { id: `branch-${current.length}`, name, location }]);
      setNotice(`${name} created. It starts with its own empty balances.`);
    },
    notifications,
    setNotifications,
    resolvePayout: (ref, outcome, providerReference) => {
      const payout = transactions.find((t) => t.ref === ref);
      if (!payout || payout.status !== 'Pending') return;
      setTransactions((current) => current.map((t) => (t.ref === ref ? { ...t, status: outcome, providerReference } : t)));
      if (outcome === 'Failed') {
        setBalances((current) => {
          const next = { ...current };
          for (const [code, amount] of Object.entries(payout.funding ?? {})) next[code as Code] += amount;
          return next;
        });
      }
      setNotice(outcome === 'Completed' ? `${ref} marked completed.` : `${ref} rejected. Funds returned to your wallets.`);
    },
    account,
    setAccount,
    resetDemo: () => {
      setAccount(null);
      setBalances(BALANCES);
      setTransactions(TRANSACTIONS);
      setInvoices(INVOICES);
      setMembers(MEMBERS);
      setBusinesses([PARENT]);
      setNotifications(true);
      setPreferred(null);
      setHiddenWallets([]);
      setSettlement('original');
      setQuery('');
      setNotice('Demo workspace reset to its sample data.');
    },
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = React.useContext(StoreContext);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}
