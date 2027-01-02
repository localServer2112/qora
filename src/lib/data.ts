// Figures come from the captured screens in design/before. CNY, EUR and GBP rates are
// sample values: those wallets hold zero, so no captured screen states a rate.
export const CURRENCIES = {
  USDT: { name: 'Tether', glyph: '₮', usd: 1 },
  USDC: { name: 'USD Coin', glyph: '$', usd: 1 },
  BTC: { name: 'Bitcoin', glyph: '₿', usd: 68000 },
  ETH: { name: 'Ethereum', glyph: 'Ξ', usd: 2600 },
  SOL: { name: 'Solana', glyph: '◎', usd: 165 },
  NGN: { name: 'Nigerian Naira', glyph: '₦', usd: 1 / 1600 },
  USD: { name: 'US Dollar', glyph: '$', usd: 1 },
  CNY: { name: 'Chinese Yuan (RMB)', glyph: '¥', usd: 0.138 },
  EUR: { name: 'Euro', glyph: '€', usd: 1.08 },
  GBP: { name: 'Pound Sterling', glyph: '£', usd: 1.27 },
} as const;

export type Code = keyof typeof CURRENCIES;
export const CODES = Object.keys(CURRENCIES) as Code[];

export type Balances = Record<Code, number>;
export const BALANCES: Balances = {
  USDT: 24850, USDC: 18200, BTC: 0.125, ETH: 2.4, SOL: 25, NGN: 4850000, USD: 0, CNY: 0, EUR: 0, GBP: 0,
};

export type Status = 'Completed' | 'Pending' | 'On hold' | 'Failed';
export type Kind = 'Received' | 'Sent' | 'Converted';
export type Transaction = {
  ref: string;
  day: number; // day of October 2026
  party: string;
  kind: Kind;
  amount: number;
  asset: Code;
  settled?: number;
  settledAs: Code;
  status: Status;
  /** Only the captured screens that state these have them. */
  network?: string;
  /** Payouts made in the prototype keep what a rejection must return. */
  funding?: Partial<Record<Code, number>>;
  beneficiary?: string;
  providerReference?: string;
  time?: string;
};

export const TRANSACTIONS: Transaction[] = [
  { ref: 'BQ-2026-0001', day: 30, party: 'Linear Studio', kind: 'Received', amount: 2500, asset: 'USDC', settled: 2500, settledAs: 'USDC', status: 'Completed', network: 'Ethereum', time: '11:30:00' },
  { ref: 'BQ-2026-0002', day: 30, party: 'Alex Morgan', kind: 'Sent', amount: 850, asset: 'USDT', settled: 850, settledAs: 'USDT', status: 'Completed', network: 'Tron', time: '11:30:00' },
  { ref: 'BQ-2026-0003', day: 29, party: 'Acme Technologies', kind: 'Received', amount: 1.25, asset: 'ETH', settled: 3250, settledAs: 'USDT', status: 'Pending' },
  { ref: 'BQ-2026-0004', day: 29, party: 'USDT to NGN', kind: 'Converted', amount: 1200, asset: 'USDT', settledAs: 'NGN', status: 'Completed' },
  { ref: 'BQ-2026-0005', day: 28, party: 'Orbit Digital', kind: 'Received', amount: 0.025, asset: 'BTC', settled: 0.025, settledAs: 'BTC', status: 'Completed' },
  { ref: 'BQ-2026-0006', day: 28, party: 'Sarah Williams', kind: 'Sent', amount: 620, asset: 'USDC', settled: 620, settledAs: 'USDC', status: 'On hold' },
  { ref: 'BQ-2026-0007', day: 27, party: 'Northstar Labs', kind: 'Received', amount: 1800, asset: 'USDT', settled: 1800, settledAs: 'USDT', status: 'Completed' },
  { ref: 'BQ-2026-0008', day: 26, party: 'Cloud Hosting', kind: 'Sent', amount: 240, asset: 'USDT', settled: 240, settledAs: 'USDT', status: 'Failed' },
];

export type InvoiceStatus = 'Awaiting payment' | 'Pending confirmation' | 'Paid' | 'Expired';
export type Invoice = {
  ref: string;
  customer: string;
  email?: string;
  description?: string;
  amount: number;
  asset: Code;
  settleAs: Code | 'original';
  created?: string; // ISO dates
  expires: string;
  status: InvoiceStatus;
};
export const INVOICES: Invoice[] = [
  { ref: 'INV-2026-001', customer: 'Linear Studio', email: 'finance@linear.example', description: 'Brand strategy & design services', amount: 2500, asset: 'USDC', settleAs: 'original', created: '2026-10-25', expires: '2026-11-25', status: 'Paid' },
  { ref: 'INV-2026-002', customer: 'Acme Technologies', email: 'finance@acme.example', description: 'October consulting retainer', amount: 3250, asset: 'USDT', settleAs: 'USDT', created: '2026-10-28', expires: '2026-11-28', status: 'Pending confirmation' },
  { ref: 'INV-2026-003', customer: 'Northstar Labs', amount: 1800, asset: 'USDC', settleAs: 'original', created: '2026-10-15', expires: '2026-10-29', status: 'Expired' },
];

/** The sample data's "today". */
export const TODAY = '2026-10-30';
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Value of payments still pending or on hold; not part of available balances. */
export const pendingUsd = (rows: Transaction[]) =>
  rows
    .filter((t) => t.status === 'Pending' || t.status === 'On hold')
    .reduce((sum, t) => sum + toUsd(t.settled ?? t.amount, t.settled === undefined ? t.asset : t.settledAs), 0);

export const toUsd = (amount: number, code: Code) => amount * CURRENCIES[code].usd;
export const formatUsd = (value: number) =>
  value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatAsset = (amount: number, code: Code) =>
  `${amount.toLocaleString('en-US', { maximumFractionDigits: code === 'BTC' || code === 'ETH' ? 6 : 2 })} ${code}`;

export type Role = 'Owner' | 'Admin' | 'Finance' | 'Viewer';
/** Areas of the workspace; each member gets a level of access to every one. */
export const PERMISSIONS = [
  { id: 'wallets', label: 'Wallets and activity' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'payments', label: 'Payments and conversions' },
  { id: 'reports', label: 'Reports' },
  { id: 'team', label: 'Team members' },
  { id: 'workspace', label: 'Workspace settings' },
] as const;
export const LEVELS = [
  { id: 'none', label: 'Off' },
  { id: 'view', label: 'View' },
  { id: 'edit', label: 'Edit' },
] as const;
export type Permissions = Record<(typeof PERMISSIONS)[number]['id'], (typeof LEVELS)[number]['id']>;

const FULL: Permissions = { wallets: 'edit', invoices: 'edit', payments: 'edit', reports: 'edit', team: 'edit', workspace: 'edit' };

/** `grants` is what a role starts with; each member's permissions can then be changed. */
export const ROLES: { role: Exclude<Role, 'Owner'>; can: string; grants: Permissions }[] = [
  { role: 'Admin', can: 'Manage the workspace, team, and payments.', grants: FULL },
  { role: 'Finance', can: 'Create invoices, send payments, and export reports.', grants: { wallets: 'view', invoices: 'edit', payments: 'edit', reports: 'edit', team: 'none', workspace: 'none' } },
  { role: 'Viewer', can: 'View balances and activity. No payment access.', grants: { wallets: 'view', invoices: 'view', payments: 'none', reports: 'none', team: 'none', workspace: 'none' } },
];
export const grantsFor = (role: Role) => ROLES.find((r) => r.role === role)?.grants ?? FULL;

export type Business = { id: string; name: string; location?: string };
export const PARENT: Business = { id: 'main', name: 'Acme Studio' };

export type Member = { email: string; name: string; role: Role; status: 'Active' | 'Invited'; access: string[]; permissions: Permissions };
export const MEMBERS: Member[] = [
  { email: 'business-demo@example.test', name: 'Demo Business Owner', role: 'Owner', status: 'Active', access: [], permissions: grantsFor('Owner') },
  { email: 'sarah@example.com', name: 'Sarah Johnson', role: 'Finance', status: 'Active', access: ['main'], permissions: grantsFor('Finance') },
  { email: 'alex@example.com', name: 'Alex Morgan', role: 'Viewer', status: 'Invited', access: ['main'], permissions: grantsFor('Viewer') },
];

export const REFERRAL_CODE = 'BQ-BIZ-EMO1CQ';
export const initials = (name: string) => name.split(' ').map((word) => word[0]).join('').slice(0, 2).toUpperCase();

/** Sample sign-in for the preview; there is no real authentication. */
export const SAMPLE_LOGIN = { email: MEMBERS[0].email, password: 'sandbox-demo' };
export const STAFF = [
  { name: 'BitQora Administrator', email: 'admin@staff.example' },
  { name: 'Sales & Operations', email: 'sales@staff.example' },
];
