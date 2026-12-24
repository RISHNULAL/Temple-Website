import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  FileText,
  Home,
  Lock,
  LogOut,
  Pencil,
  PieChart,
  Plus,
  Printer,
  Trash2,
  X
} from 'lucide-react';
import { money } from '../data';
import { supabase } from '../lib/supabase';
import {
  createIncomeEntry,
  deleteIncomeEntry,
  fetchIncomeEntries,
  updateIncomeEntry,
  type IncomeEntryDb
} from '../services/income';
import {
  createExpenseEntry,
  deleteExpenseEntry,
  fetchExpenseEntries,
  updateExpenseEntry,
  type ExpenseEntryDb
} from '../services/expenses';

// Authorized email allowlist (no passwords are ever stored in frontend code).
const ALLOWED_FINANCE_EMAILS = ['suryaputhran2006@gmail.com'];

const AUTH_TIMEOUT_MS = 10000;

const INCOME_CATEGORIES: { value: string; label: string; labelMl: string }[] = [
  { value: 'pooja', label: 'Pooja Income', labelMl: 'പൂജ വരവ്' },
  { value: 'vazhipadu', label: 'Vazhipadu', labelMl: 'വഴിപാട്' },
  { value: 'donation', label: 'General Donation', labelMl: 'സംഭാവന' },
  { value: 'festival', label: 'Festival', labelMl: 'ഉത്സവ സംഭാവന' },
  { value: 'annadanam', label: 'Annadanam', labelMl: 'അന്നദാനം' },
  { value: 'other', label: 'Other Income', labelMl: 'മറ്റ് വരവ്' }
];

const EXPENSE_CATEGORIES: { value: string; label: string; labelMl: string }[] = [
  { value: 'flowers', label: 'Flowers', labelMl: 'പൂക്കൾ' },
  { value: 'oil', label: 'Oil / Ghee', labelMl: 'എണ്ണ / നെയ്യ്' },
  { value: 'materials', label: 'Pooja Materials', labelMl: 'പൂജാ സാധനങ്ങൾ' },
  { value: 'electricity', label: 'Electricity', labelMl: 'വൈദ്യുതി' },
  { value: 'cleaning', label: 'Cleaning', labelMl: 'ശുചീകരണം' },
  { value: 'festival', label: 'Festival Expense', labelMl: 'ഉത്സവ ചെലവ്' },
  { value: 'maintenance', label: 'Maintenance', labelMl: 'അറ്റകുറ്റപ്പണി' },
  { value: 'other', label: 'Other Expenses', labelMl: 'മറ്റ് ചെലവ്' }
];

type PaymentMode = 'Cash' | 'GPay' | 'Other';
type ReportType = 'weekly' | 'monthly' | 'annual';

function isEmailAuthorized(email?: string | null): boolean {
  if (!email) return false;
  return ALLOWED_FINANCE_EMAILS.includes(email.trim().toLowerCase());
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoParts(dateStr: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateStr.split('T')[0].split('-').map(Number);
  return { year: y, month: m, day: d };
}

function formatDateDisplay(dateStr: string): string {
  const { year, month, day } = parseIsoParts(dateStr);
  return `${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year}`;
}

function getIncomeCategoryShort(value: string): string {
  return INCOME_CATEGORIES.find(c => c.value === value)?.label ?? value.toUpperCase();
}

function getIncomeCategoryLabel(value: string): string {
  const match = INCOME_CATEGORIES.find(c => c.value === value);
  return match ? `${match.label} (${match.labelMl})` : value.toUpperCase();
}

function getExpenseCategoryShort(value: string): string {
  return EXPENSE_CATEGORIES.find(c => c.value === value)?.label ?? value.toUpperCase();
}

function getExpenseCategoryLabel(value: string): string {
  const match = EXPENSE_CATEGORIES.find(c => c.value === value);
  return match ? `${match.label} (${match.labelMl})` : value.toUpperCase();
}

function parsePaymentModeFromNotes(rawNotes: string | null): { mode: PaymentMode; cleanNotes: string } {
  const notes = (rawNotes || '').trim();
  if (!notes) return { mode: 'Cash', cleanNotes: '' };

  let mode: PaymentMode = 'Other';
  if (/\bgpay\b/i.test(notes)) mode = 'GPay';
  else if (/\bcash\b/i.test(notes)) mode = 'Cash';

  // Remove leading "Payment Mode: Cash (നേരിട്ട്) · " or "Payment Mode: GPay · " prefix when editing
  const cleaned = notes
    .replace(/^Payment\s*Mode\s*:\s*(Cash\s*\([^)]*\)|Cash|GPay|Other)\s*(?:[·\-–|]\s*)?/i, '')
    .trim();

  return { mode, cleanNotes: cleaned };
}

function buildIncomeNotes(mode: PaymentMode, userNotes: string): string {
  const modeLabel =
    mode === 'Cash'
      ? 'Payment Mode: Cash (നേരിട്ട്)'
      : mode === 'GPay'
      ? 'Payment Mode: GPay'
      : 'Payment Mode: Other';
  const trimmed = userNotes.trim();
  return trimmed ? `${modeLabel} · ${trimmed}` : modeLabel;
}

function getCompactPaymentMode(rawNotes: string | null): string {
  const notes = rawNotes || '';
  if (/\bgpay\b/i.test(notes)) return 'GPay';
  if (/\bcash\b/i.test(notes)) return 'Cash';
  if (/\bother\b/i.test(notes)) return 'Other';
  return '—';
}

function getCompactNotes(rawNotes: string | null): string {
  const notes = (rawNotes || '').trim();
  if (!notes) return '—';
  // Strip verbose "Payment Mode: ..." prefix and month suffixes for crisp A4 rows
  const cleaned = notes
    .replace(/^Payment\s*Mode\s*:\s*(Cash\s*\([^)]*\)|Cash|GPay|Other)\s*(?:[·\-–|]\s*)?/i, '')
    .replace(/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\s*(?:[·\-–|]\s*)?/i, '')
    .replace(/(?:[·\-–|]\s*)?(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}$/i, '')
    .trim();
  return cleaned || '—';
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

function escapeHtml(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getWeekBounds(anchorIso: string): { start: string; end: string } {
  const { year, month, day } = parseIsoParts(anchorIso);
  const dt = new Date(year, month - 1, day);
  const weekday = dt.getDay();
  const diffToMon = weekday === 0 ? -6 : 1 - weekday;
  const mon = new Date(year, month - 1, day + diffToMon);
  const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  const fmt = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  return { start: fmt(mon), end: fmt(sun) };
}

function getMonthBounds(year: number, month: number): { start: string; end: string } {
  const lastDay = new Date(year, month, 0).getDate();
  const m = String(month).padStart(2, '0');
  return { start: `${year}-${m}-01`, end: `${year}-${m}-${String(lastDay).padStart(2, '0')}` };
}

function formatSupabaseError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const e = err as { code?: string; message?: string; details?: string; hint?: string };
    console.error('[finance] Supabase error:', {
      code: e.code,
      message: e.message,
      details: e.details,
      hint: e.hint,
      raw: err
    });
    if (typeof e.message === 'string' && e.message.trim().length > 0) {
      return e.code ? `${e.message} (code: ${e.code})` : e.message;
    }
  } else {
    console.error('[finance] Unexpected error:', err);
  }
  if (err instanceof Error && err.message.trim().length > 0) return err.message;
  return fallback;
}

const FinanceTopBar: React.FC<{ onSignOut?: () => void; showSignOut?: boolean }> = ({ onSignOut, showSignOut }) => (
  <>
    <style>{`
      .fin-topbar {
        position: sticky;
        top: 0;
        z-index: 40;
        flex-shrink: 0;
        background: rgba(38, 6, 6, 0.98);
        color: #fff8e7;
        border-bottom: 1px solid #c89b3c55;
        padding: 0 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        height: 48px;
      }
      .fin-topbar-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .fin-topbar-brand img {
        width: 30px;
        height: 30px;
        object-fit: contain;
        flex: 0 0 auto;
      }
      .fin-topbar-titles {
        display: grid;
        line-height: 1.15;
        min-width: 0;
      }
      .fin-topbar-titles strong {
        font-family: Cinzel, serif;
        font-size: 11.5px;
        color: #e5c76b;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .fin-topbar-titles span {
        font-size: 9.5px;
        color: rgba(255, 248, 231, 0.74);
        white-space: nowrap;
      }
      .fin-topbar-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 0 0 auto;
      }
      .fin-topbar-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 32px;
        width: 32px;
        padding: 0;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 600;
        border: 1px solid #c89b3c77;
        background: rgba(200, 155, 60, 0.12);
        color: #fff8e7;
        cursor: pointer;
        text-decoration: none;
        white-space: nowrap;
      }
      .fin-topbar-btn:hover {
        background: rgba(200, 155, 60, 0.25);
      }
      .fin-topbar-btn.home {
        width: auto;
        height: 30px;
        padding: 4px 10px;
        background: var(--gold);
        color: #260606;
        border-color: var(--gold);
      }
      .fin-topbar-btn-label {
        display: none;
      }
      .fin-brand-full {
        display: none;
      }
      .fin-hero-desktop {
        display: none;
      }
      .fin-hero-mobile-strip {
        background: #3a0d0d;
        color: rgba(255, 248, 231, 0.85);
        font-size: 11px;
        padding: 5px 12px;
        border-bottom: 1px solid #c89b3c44;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      @media (min-width: 768px) {
        .fin-topbar {
          height: 56px;
          padding: 0 clamp(20px, 4vw, 48px);
        }
        .fin-topbar-brand img {
          width: 36px;
          height: 36px;
        }
        .fin-topbar-btn {
          width: auto;
          height: 34px;
          padding: 6px 12px;
        }
        .fin-topbar-btn.home {
          height: 34px;
          padding: 6px 12px;
        }
        .fin-topbar-btn-label {
          display: inline;
        }
        .fin-brand-short {
          display: none;
        }
        .fin-brand-full {
          display: inline;
        }
        .fin-topbar-titles strong {
          font-size: 14px;
        }
        .fin-topbar-titles span {
          font-size: 10.5px;
        }
        .fin-hero-mobile-strip {
          display: none;
        }
        .fin-hero-desktop {
          display: block;
        }
      }
    `}</style>
    <div className="fin-topbar">
      <div className="fin-topbar-brand">
        <img src="/asset/nbk_logo.png" alt="Nerathiri Sree Bhagavathi Temple Logo" />
        <div className="fin-topbar-titles">
          <strong>
            <span className="fin-brand-short">Nerathiri Temple</span>
            <span className="fin-brand-full">Nerathiri Sree Bhagavathi Temple</span>
          </strong>
          <span>Finance · വരവ് / ചെലവ്</span>
        </div>
      </div>
      <div className="fin-topbar-actions">
        <Link to="/" className="fin-topbar-btn home" aria-label="Go to Home">
          <Home size={15} />
          <span>Home</span>
        </Link>
        {showSignOut && onSignOut && (
          <button type="button" className="fin-topbar-btn" onClick={onSignOut} aria-label="Sign Out">
            <LogOut size={15} />
            <span className="fin-topbar-btn-label">Sign Out</span>
          </button>
        )}
      </div>
    </div>
  </>
);

const FinanceHeader: React.FC<{ title: string; subtitle?: string; onSignOut?: () => void; showSignOut?: boolean }> = ({
  title,
  subtitle,
  onSignOut,
  showSignOut
}) => (
  <>
    <FinanceTopBar onSignOut={onSignOut} showSignOut={showSignOut} />
    {subtitle && (
      <div className="fin-hero-mobile-strip">
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{subtitle}</span>
      </div>
    )}
    <section className="page-hero fin-hero-desktop" style={{ padding: '30px clamp(20px, 4vw, 48px)' }}>
      <h1 style={{ margin: 0, fontSize: '30px' }}>{title}</h1>
      {subtitle && (
        <p style={{ margin: '6px auto 0', maxWidth: '640px', color: 'rgba(255,248,231,0.85)', fontSize: '13px' }}>
          {subtitle}
        </p>
      )}
    </section>
  </>
);

export function FinancePage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  // Navigation tab
  const [tab, setTab] = useState<'overview' | 'varavu' | 'chelavu' | 'reports'>('overview');

  // Data state (backed by public.finance_records)
  const [incomeEntries, setIncomeEntries] = useState<IncomeEntryDb[]>([]);
  const [expenseEntries, setExpenseEntries] = useState<ExpenseEntryDb[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Selected month/year for Monthly Balance card
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());

  // Search filters
  const [incomeSearch, setIncomeSearch] = useState('');
  const [expenseSearch, setExpenseSearch] = useState('');

  // Refs for smooth scroll on Edit
  const incomeFormRef = useRef<HTMLFormElement | null>(null);
  const expenseFormRef = useRef<HTMLFormElement | null>(null);

  // Varavu (Income) form & edit state
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [incTitle, setIncTitle] = useState('');
  const [incCategory, setIncCategory] = useState('pooja');
  const [incPaymentMode, setIncPaymentMode] = useState<PaymentMode>('Cash');
  const [incAmount, setIncAmount] = useState('');
  const [incDate, setIncDate] = useState(getTodayIso());
  const [incNotes, setIncNotes] = useState('');
  const [savingIncome, setSavingIncome] = useState(false);

  // Chelavu (Expense) form & edit state
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState('materials');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(getTodayIso());
  const [expNotes, setExpNotes] = useState('');
  const [savingExpense, setSavingExpense] = useState(false);

  // Report state
  const [reportType, setReportType] = useState<ReportType>('monthly');
  const [reportWeekAnchor, setReportWeekAnchor] = useState(getTodayIso());
  const [reportMonth, setReportMonth] = useState<number>(now.getMonth() + 1);
  const [reportYear, setReportYear] = useState<number>(now.getFullYear());

  const showToast = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setStatusMessage(prev => (prev?.text === text ? null : prev));
      }, 4500);
    }
  };

  // Safe session check with timeout + try/catch/finally
  useEffect(() => {
    let isMounted = true;
    if (!supabase) {
      setCheckingAuth(false);
      setAuthError('Supabase is not configured. Please check your environment variables.');
      return;
    }

    const client = supabase;

    const verifySession = async () => {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Session verification timed out. Please sign in again.')), AUTH_TIMEOUT_MS)
        );
        const result = await Promise.race([client.auth.getSession(), timeoutPromise]);
        if (!isMounted) return;

        if (result.error) {
          setUserEmail(null);
          setAuthError(result.error.message || 'Unable to verify session. Please sign in.');
          return;
        }

        const session = result.data.session;
        if (!session?.user) {
          setUserEmail(null);
          return;
        }

        if (!isEmailAuthorized(session.user.email)) {
          await client.auth.signOut().catch(() => undefined);
          if (!isMounted) return;
          setUserEmail(null);
          setAuthError('Access denied: Unauthorized email.');
          return;
        }

        setUserEmail(session.user.email ?? null);
        setAuthError('');
      } catch (err) {
        if (!isMounted) return;
        setUserEmail(null);
        setAuthError(err instanceof Error ? err.message : 'Unable to verify credentials.');
      } finally {
        if (isMounted) setCheckingAuth(false);
      }
    };

    verifySession();

    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === 'SIGNED_OUT' || !session?.user) {
        setUserEmail(null);
        return;
      }
      if (!isEmailAuthorized(session.user.email)) {
        setTimeout(() => {
          client.auth.signOut().catch(() => undefined);
        }, 0);
        setUserEmail(null);
        setAuthError('Access denied: Unauthorized email.');
      } else {
        setUserEmail(session.user.email ?? null);
        setAuthError('');
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadFinanceData = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const [inc, exp] = await Promise.all([fetchIncomeEntries(), fetchExpenseEntries()]);
      setIncomeEntries(inc);
      setExpenseEntries(exp);
    } catch (err) {
      setDataError(formatSupabaseError(err, 'Failed to load finance records.'));
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (userEmail) {
      loadFinanceData();
    }
  }, [userEmail, loadFinanceData]);

  const resetIncomeForm = () => {
    setEditingIncomeId(null);
    setIncTitle('');
    setIncCategory('pooja');
    setIncPaymentMode('Cash');
    setIncAmount('');
    setIncDate(getTodayIso());
    setIncNotes('');
  };

  const resetExpenseForm = () => {
    setEditingExpenseId(null);
    setExpTitle('');
    setExpCategory('materials');
    setExpAmount('');
    setExpDate(getTodayIso());
    setExpNotes('');
  };

  const handleStartEditIncome = (entry: IncomeEntryDb) => {
    const { mode, cleanNotes } = parsePaymentModeFromNotes(entry.notes);
    setEditingIncomeId(entry.id);
    setIncTitle(entry.title);
    setIncCategory(entry.category);
    setIncPaymentMode(mode);
    setIncAmount(String(entry.amount));
    setIncDate(entry.entry_date.split('T')[0]);
    setIncNotes(cleanNotes);
    setStatusMessage(null);
    setTimeout(() => {
      incomeFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const handleStartEditExpense = (entry: ExpenseEntryDb) => {
    setEditingExpenseId(entry.id);
    setExpTitle(entry.title);
    setExpCategory(entry.category);
    setExpAmount(String(entry.amount));
    setExpDate(entry.entry_date.split('T')[0]);
    setExpNotes(entry.notes || '');
    setStatusMessage(null);
    setTimeout(() => {
      expenseFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (signingIn) return;
    if (!supabase) {
      setAuthError('Supabase is not configured. Please check your environment variables.');
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setAuthError('Please enter both email and password.');
      return;
    }

    setSigningIn(true);
    setAuthError('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password
      });

      if (error) {
        if (error.message.includes('Invalid login credentials') || error.message.includes('Email not confirmed')) {
          setAuthError('Invalid email or password.');
        } else {
          setAuthError(error.message || 'Sign in failed. Please try again.');
        }
        return;
      }

      if (!isEmailAuthorized(data.user?.email)) {
        await supabase.auth.signOut().catch(() => undefined);
        setUserEmail(null);
        setAuthError('Access denied: Unauthorized email.');
        return;
      }

      setUserEmail(data.user?.email ?? trimmedEmail);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unexpected error during sign in.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase?.auth.signOut();
    } finally {
      setUserEmail(null);
      setIncomeEntries([]);
      setExpenseEntries([]);
    }
  };

  const handleSubmitIncome = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(incAmount);
    if (!incTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
      showToast('error', 'Please enter a valid individual name and amount.');
      return;
    }

    setSavingIncome(true);
    try {
      const payload = {
        title: incTitle.trim(),
        category: incCategory,
        amount: amt,
        entry_date: incDate,
        notes: buildIncomeNotes(incPaymentMode, incNotes)
      };

      if (editingIncomeId) {
        await updateIncomeEntry(editingIncomeId, payload);
        resetIncomeForm();
        showToast('success', 'വരവ് (Varavu) entry updated successfully.');
      } else {
        await createIncomeEntry(payload);
        setIncTitle('');
        setIncAmount('');
        setIncNotes('');
        showToast('success', 'വരവ് (Varavu) entry added successfully.');
      }

      await loadFinanceData();
    } catch (err) {
      showToast('error', formatSupabaseError(err, 'Failed to save വരവ് (Varavu) entry.'));
    } finally {
      setSavingIncome(false);
    }
  };

  const handleSubmitExpense = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
      showToast('error', 'Please enter a valid payee/item name and amount.');
      return;
    }

    setSavingExpense(true);
    try {
      const payload = {
        title: expTitle.trim(),
        category: expCategory,
        amount: amt,
        entry_date: expDate,
        notes: expNotes.trim() || null
      };

      if (editingExpenseId) {
        await updateExpenseEntry(editingExpenseId, payload);
        resetExpenseForm();
        showToast('success', 'ചെലവ് (Chelavu) entry updated successfully.');
      } else {
        await createExpenseEntry(payload);
        setExpTitle('');
        setExpAmount('');
        setExpNotes('');
        showToast('success', 'ചെലവ് (Chelavu) entry added successfully.');
      }

      await loadFinanceData();
    } catch (err) {
      showToast('error', formatSupabaseError(err, 'Failed to save ചെലവ് (Chelavu) entry.'));
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteIncome = async (entry: IncomeEntryDb) => {
    if (!confirm(`Delete വരവ് (Varavu) entry for "${entry.title}" (${money(entry.amount)})?`)) return;
    try {
      await deleteIncomeEntry(entry.id);
      if (editingIncomeId === entry.id) resetIncomeForm();
      showToast('success', 'വരവ് (Varavu) entry deleted.');
      await loadFinanceData();
    } catch (err) {
      showToast('error', formatSupabaseError(err, 'Failed to delete income entry.'));
    }
  };

  const handleDeleteExpense = async (entry: ExpenseEntryDb) => {
    if (!confirm(`Delete ചെലവ് (Chelavu) entry for "${entry.title}" (${money(entry.amount)})?`)) return;
    try {
      await deleteExpenseEntry(entry.id);
      if (editingExpenseId === entry.id) resetExpenseForm();
      showToast('success', 'ചെലവ് (Chelavu) entry deleted.');
      await loadFinanceData();
    } catch (err) {
      showToast('error', formatSupabaseError(err, 'Failed to delete expense entry.'));
    }
  };

  // Available years for selectors
  const availableYears = useMemo(() => {
    const years = new Set<number>([now.getFullYear(), 2026, 2027]);
    incomeEntries.forEach(e => years.add(parseIsoParts(e.entry_date).year));
    expenseEntries.forEach(e => years.add(parseIsoParts(e.entry_date).year));
    return Array.from(years).sort((a, b) => a - b);
  }, [incomeEntries, expenseEntries]);

  // Overall totals
  const totalVaravu = useMemo(
    () => incomeEntries.reduce((sum, e) => sum + Number(e.amount), 0),
    [incomeEntries]
  );
  const totalChelavu = useMemo(
    () => expenseEntries.reduce((sum, e) => sum + Number(e.amount), 0),
    [expenseEntries]
  );
  const totalBalance = totalVaravu - totalChelavu;

  // Selected month totals
  const monthlyIncome = useMemo(
    () =>
      incomeEntries.filter(e => {
        const p = parseIsoParts(e.entry_date);
        return p.year === selectedYear && p.month === selectedMonth;
      }),
    [incomeEntries, selectedYear, selectedMonth]
  );
  const monthlyExpenses = useMemo(
    () =>
      expenseEntries.filter(e => {
        const p = parseIsoParts(e.entry_date);
        return p.year === selectedYear && p.month === selectedMonth;
      }),
    [expenseEntries, selectedYear, selectedMonth]
  );
  const monthlyVaravu = useMemo(
    () => monthlyIncome.reduce((sum, e) => sum + Number(e.amount), 0),
    [monthlyIncome]
  );
  const monthlyCashVaravu = useMemo(
    () => monthlyIncome.filter(e => /\bcash\b/i.test(e.notes || '')).reduce((sum, e) => sum + Number(e.amount), 0),
    [monthlyIncome]
  );
  const monthlyGpayVaravu = useMemo(
    () => monthlyIncome.filter(e => /\bgpay\b/i.test(e.notes || '')).reduce((sum, e) => sum + Number(e.amount), 0),
    [monthlyIncome]
  );
  const monthlyChelavu = useMemo(
    () => monthlyExpenses.reduce((sum, e) => sum + Number(e.amount), 0),
    [monthlyExpenses]
  );
  const monthlyBalance = monthlyVaravu - monthlyChelavu;

  // Filtered ledger tables
  const filteredIncomeList = useMemo(() => {
    const q = incomeSearch.trim().toLowerCase();
    if (!q) return incomeEntries;
    return incomeEntries.filter(
      e =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        (e.notes || '').toLowerCase().includes(q)
    );
  }, [incomeEntries, incomeSearch]);

  const filteredExpenseList = useMemo(() => {
    const q = expenseSearch.trim().toLowerCase();
    if (!q) return expenseEntries;
    return expenseEntries.filter(
      e =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        (e.notes || '').toLowerCase().includes(q)
    );
  }, [expenseEntries, expenseSearch]);

  // Report period & rows
  const reportBounds = useMemo(() => {
    if (reportType === 'weekly') return getWeekBounds(reportWeekAnchor);
    if (reportType === 'annual') return { start: `${reportYear}-01-01`, end: `${reportYear}-12-31` };
    return getMonthBounds(reportYear, reportMonth);
  }, [reportType, reportWeekAnchor, reportYear, reportMonth]);

  const reportIncomeRows = useMemo(
    () =>
      incomeEntries
        .filter(e => {
          const d = e.entry_date.split('T')[0];
          return d >= reportBounds.start && d <= reportBounds.end;
        })
        .sort((a, b) => a.entry_date.localeCompare(b.entry_date)),
    [incomeEntries, reportBounds]
  );

  const reportExpenseRows = useMemo(
    () =>
      expenseEntries
        .filter(e => {
          const d = e.entry_date.split('T')[0];
          return d >= reportBounds.start && d <= reportBounds.end;
        })
        .sort((a, b) => a.entry_date.localeCompare(b.entry_date)),
    [expenseEntries, reportBounds]
  );

  const reportVaravuTotal = useMemo(
    () => reportIncomeRows.reduce((s, e) => s + Number(e.amount), 0),
    [reportIncomeRows]
  );
  const reportCashTotal = useMemo(
    () => reportIncomeRows.filter(e => /\bcash\b/i.test(e.notes || '')).reduce((s, e) => s + Number(e.amount), 0),
    [reportIncomeRows]
  );
  const reportGpayTotal = useMemo(
    () => reportIncomeRows.filter(e => /\bgpay\b/i.test(e.notes || '')).reduce((s, e) => s + Number(e.amount), 0),
    [reportIncomeRows]
  );
  const reportChelavuTotal = useMemo(
    () => reportExpenseRows.reduce((s, e) => s + Number(e.amount), 0),
    [reportExpenseRows]
  );
  const reportNetBalance = reportVaravuTotal - reportChelavuTotal;

  const reportPeriodSubtitle =
    reportType === 'weekly'
      ? `Weekly Financial Report — ${formatDateDisplay(reportBounds.start)} to ${formatDateDisplay(reportBounds.end)}`
      : reportType === 'annual'
      ? `Annual Financial Report — ${reportYear}`
      : `Monthly Financial Report — ${new Date(reportYear, reportMonth - 1, 1).toLocaleString('en-IN', {
          month: 'long',
          year: 'numeric'
        })}`;

  const downloadCsvReport = () => {
    const lines: string[] = [];
    lines.push([escapeCsvCell('Nerathiri Sree Bhagavathi Temple — Finance Report')].join(','));
    lines.push([escapeCsvCell(reportPeriodSubtitle)].join(','));
    lines.push('');

    lines.push([escapeCsvCell('വരവ് (Varavu) — Income')].join(','));
    lines.push(['Date', 'Name (പേര്)', 'Category', 'Mode', 'Notes', 'Amount (₹)'].map(escapeCsvCell).join(','));
    reportIncomeRows.forEach(r => {
      lines.push(
        [
          formatDateDisplay(r.entry_date),
          r.title,
          getIncomeCategoryShort(r.category),
          getCompactPaymentMode(r.notes),
          getCompactNotes(r.notes),
          Number(r.amount).toFixed(2)
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    });
    lines.push(['', '', '', '', escapeCsvCell('Total Varavu (ആകെ വരവ്)'), escapeCsvCell(reportVaravuTotal.toFixed(2))].join(','));
    lines.push('');

    lines.push([escapeCsvCell('ചെലവ് (Chelavu) — Expenses')].join(','));
    lines.push(['Date', 'Payee / Item (പേര്)', 'Category', 'Notes', 'Amount (₹)'].map(escapeCsvCell).join(','));
    reportExpenseRows.forEach(r => {
      lines.push(
        [
          formatDateDisplay(r.entry_date),
          r.title,
          getExpenseCategoryShort(r.category),
          getCompactNotes(r.notes),
          Number(r.amount).toFixed(2)
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    });
    lines.push(['', '', '', escapeCsvCell('Total Chelavu (ആകെ ചെലവ്)'), escapeCsvCell(reportChelavuTotal.toFixed(2))].join(','));
    lines.push('');

    lines.push([escapeCsvCell('Summary (സംഗ്രഹം)'), escapeCsvCell('Amount (₹)')].join(','));
    lines.push([escapeCsvCell('Total Varavu (ആകെ വരവ്)'), escapeCsvCell(reportVaravuTotal.toFixed(2))].join(','));
    lines.push([escapeCsvCell('Total Chelavu (ആകെ ചെലവ്)'), escapeCsvCell(reportChelavuTotal.toFixed(2))].join(','));
    lines.push([escapeCsvCell('Net Balance (ബാക്കി തുക)'), escapeCsvCell(reportNetBalance.toFixed(2))].join(','));

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      reportType === 'weekly'
        ? `nerathiri-finance-weekly-${reportBounds.start}-to-${reportBounds.end}.csv`
        : reportType === 'annual'
        ? `nerathiri-finance-annual-${reportYear}.csv`
        : `nerathiri-finance-monthly-${reportYear}-${String(reportMonth).padStart(2, '0')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const openPrintableReport = () => {
    const win = window.open('', '_blank', 'width=880,height=1020');
    if (!win) {
      showToast('error', 'Please allow pop-ups to open the printable A4 PDF report.');
      return;
    }

    const totalRowCount = reportIncomeRows.length + reportExpenseRows.length;
    const isDense = totalRowCount > 24;
    const fontSize = isDense ? '9px' : '10px';
    const cellPad = isDense ? '2px 5px' : '3px 6px';

    const incomeRowsHtml =
      reportIncomeRows.length === 0
        ? `<tr><td colspan="5" class="empty-row">No Varavu records for this period (വരവ് രേഖപ്പെടുത്തിയിട്ടില്ല)</td></tr>`
        : reportIncomeRows
            .map(
              (r, i) => `
              <tr class="${i % 2 === 1 ? 'alt' : ''}">
                <td class="nowrap">${escapeHtml(formatDateDisplay(r.entry_date))}</td>
                <td class="name-cell">${escapeHtml(r.title)}</td>
                <td class="nowrap">${escapeHtml(getIncomeCategoryShort(r.category))}</td>
                <td class="nowrap mode-cell">${escapeHtml(getCompactPaymentMode(r.notes))}</td>
                <td class="amt pos">${escapeHtml(money(Number(r.amount)))}</td>
              </tr>`
            )
            .join('');

    const expenseRowsHtml =
      reportExpenseRows.length === 0
        ? `<tr><td colspan="4" class="empty-row">No Chelavu records for this period (ചെലവ് രേഖപ്പെടുത്തിയിട്ടില്ല)</td></tr>`
        : reportExpenseRows
            .map(
              (r, i) => `
              <tr class="${i % 2 === 1 ? 'alt' : ''}">
                <td class="nowrap">${escapeHtml(formatDateDisplay(r.entry_date))}</td>
                <td class="name-cell">${escapeHtml(r.title)}</td>
                <td class="nowrap">${escapeHtml(getExpenseCategoryShort(r.category))}</td>
                <td class="amt neg">${escapeHtml(money(Number(r.amount)))}</td>
              </tr>`
            )
            .join('');

    const generatedOn = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const cashGpayNote =
      reportCashTotal > 0 || reportGpayTotal > 0
        ? `Cash ${escapeHtml(money(reportCashTotal))} · GPay ${escapeHtml(money(reportGpayTotal))}`
        : '';

    const logoAbsUrl = `${window.location.origin}/asset/nbk_logo.png`;

    const html = `<!doctype html>
<html lang="ml">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(reportPeriodSubtitle)} — Nerathiri Sree Bhagavathi Temple</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&family=Noto+Sans+Malayalam:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #271313;
      font-family: 'Noto Sans', 'Noto Sans Malayalam', sans-serif;
      font-size: ${fontSize};
      line-height: 1.28;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      width: 100%;
      max-width: 190mm;
      margin: 0 auto;
      padding: 8px 0;
    }
    .print-bar {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-bottom: 10px;
      padding: 8px 12px;
      background: #faf6ef;
      border: 1px solid #e2d9c8;
      border-radius: 4px;
    }
    .print-btn {
      background: #4a1414;
      color: #fff8e7;
      border: none;
      padding: 6px 14px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
    }
    .report-header {
      text-align: center;
      padding-bottom: 7px;
      margin-bottom: 10px;
      border-bottom: 2px solid #4a1414;
      box-shadow: 0 2px 0 #c89b3c;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .report-header h1 {
      margin: 0;
      font-size: 15.5px;
      font-weight: 700;
      color: #4a1414;
      letter-spacing: 0.3px;
    }
    .report-header .subtitle {
      margin: 2px 0 1px;
      font-size: 11.5px;
      font-weight: 600;
      color: #6b2b18;
    }
    .report-header .meta {
      font-size: 9px;
      color: #6d574c;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin: 10px 0 3px;
      padding-bottom: 2px;
      border-bottom: 1px solid #c89b3c;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .section-head h2 {
      margin: 0;
      font-size: 11px;
      font-weight: 700;
      color: #4a1414;
    }
    .section-head span {
      font-size: 9px;
      color: #6d574c;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      margin: 0 0 6px;
    }
    thead {
      display: table-header-group;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    th, td {
      border: 1px solid #e2d9c8;
      padding: ${cellPad};
      text-align: left;
      vertical-align: middle;
    }
    th {
      background: #4a1414;
      color: #fff8e7;
      font-size: 9.2px;
      font-weight: 600;
      white-space: nowrap;
    }
    tr.alt td {
      background: #faf6ef;
    }
    .nowrap {
      white-space: nowrap;
    }
    .name-cell {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mode-cell {
      text-align: center;
      font-weight: 500;
    }
    .amt {
      text-align: right;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }
    .pos { color: #165928; }
    .neg { color: #7a1c1c; }
    .empty-row {
      text-align: center;
      color: #77665c;
      padding: 6px;
      font-style: italic;
    }
    /* Regular final row inside tbody prevents browsers from duplicating totals across page breaks */
    tr.total-row td {
      background: #f5ebd4 !important;
      font-weight: 700;
      border-top: 1.5px solid #c89b3c;
      color: #4a1414;
      font-size: ${isDense ? '9.5px' : '10.2px'};
    }
    .summary-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 12px;
      padding: 8px 10px;
      background: #faf6ef;
      border: 1.5px solid #c89b3c;
      border-radius: 4px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sum-item {
      text-align: center;
      padding: 2px 6px;
      border-right: 1px solid #e2d9c8;
    }
    .sum-item:last-child { border-right: none; }
    .sum-label {
      display: block;
      font-size: 8.8px;
      color: #5c4338;
      font-weight: 600;
      margin-bottom: 2px;
    }
    .sum-val {
      display: block;
      font-size: 13px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .sig-footer {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      margin-top: 26px;
      padding-top: 4px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sig-box {
      text-align: center;
      font-size: 9px;
      color: #5c4338;
    }
    .sig-line {
      border-top: 1px solid #8a7263;
      margin-bottom: 4px;
    }
    @media print {
      .print-bar { display: none !important; }
      .sheet { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="print-bar">
      <button class="print-btn" onclick="window.print()">Print / Save as PDF (A4)</button>
    </div>

    <div class="report-header">
      <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:2px;">
        <img src="${escapeHtml(logoAbsUrl)}" alt="Nerathiri Sree Bhagavathi Temple Logo" style="width:36px;height:36px;object-fit:contain;flex-shrink:0;" />
        <h1>Nerathiri Sree Bhagavathi Temple</h1>
      </div>
      <div class="subtitle">${escapeHtml(reportPeriodSubtitle)}</div>
      <div class="meta">Kodikuthiparamba, Kozhikode &nbsp;|&nbsp; Generated on: ${escapeHtml(generatedOn)}${cashGpayNote ? ` &nbsp;|&nbsp; ${cashGpayNote}` : ''}</div>
    </div>

    <div class="section-head">
      <h2>വരവ് (Varavu) — Income</h2>
      <span>${reportIncomeRows.length} entries</span>
    </div>
    <table>
      <colgroup>
        <col style="width: 14%;" />
        <col style="width: 41%;" />
        <col style="width: 21%;" />
        <col style="width: 10%;" />
        <col style="width: 14%;" />
      </colgroup>
      <thead>
        <tr>
          <th>Date</th>
          <th>Name (പേര്)</th>
          <th>Category</th>
          <th style="text-align:center;">Mode</th>
          <th style="text-align:right;">Amount (₹)</th>
        </tr>
      </thead>
      <tbody>
        ${incomeRowsHtml}
        <tr class="total-row">
          <td colspan="4" style="text-align:right;">Total Varavu (ആകെ വരവ്)</td>
          <td class="amt pos">${escapeHtml(money(reportVaravuTotal))}</td>
        </tr>
      </tbody>
    </table>

    <div class="section-head">
      <h2>ചെലവ് (Chelavu) — Expenses</h2>
      <span>${reportExpenseRows.length} entries</span>
    </div>
    <table>
      <colgroup>
        <col style="width: 14%;" />
        <col style="width: 51%;" />
        <col style="width: 21%;" />
        <col style="width: 14%;" />
      </colgroup>
      <thead>
        <tr>
          <th>Date</th>
          <th>Payee / Item (പേര്)</th>
          <th>Category</th>
          <th style="text-align:right;">Amount (₹)</th>
        </tr>
      </thead>
      <tbody>
        ${expenseRowsHtml}
        <tr class="total-row">
          <td colspan="3" style="text-align:right;">Total Chelavu (ആകെ ചെലവ്)</td>
          <td class="amt neg">${escapeHtml(money(reportChelavuTotal))}</td>
        </tr>
      </tbody>
    </table>

    <div class="summary-strip">
      <div class="sum-item">
        <span class="sum-label">Total Varavu (ആകെ വരവ്)</span>
        <span class="sum-val pos">${escapeHtml(money(reportVaravuTotal))}</span>
      </div>
      <div class="sum-item">
        <span class="sum-label">Total Chelavu (ആകെ ചെലവ്)</span>
        <span class="sum-val neg">${escapeHtml(money(reportChelavuTotal))}</span>
      </div>
      <div class="sum-item">
        <span class="sum-label">Net Balance (ബാക്കി തുക)</span>
        <span class="sum-val ${reportNetBalance >= 0 ? 'pos' : 'neg'}">${escapeHtml(money(reportNetBalance))}</span>
      </div>
    </div>

    <div class="sig-footer">
      <div class="sig-box"><div class="sig-line"></div>Prepared by</div>
      <div class="sig-box"><div class="sig-line"></div>Treasurer</div>
      <div class="sig-box"><div class="sig-line"></div>President</div>
    </div>
  </div>
  <script>
    window.addEventListener('load', function() {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function() { setTimeout(function() { window.print(); }, 300); });
      }
    });
  </script>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  if (checkingAuth) {
    return (
      <>
        <FinanceHeader title="Temple Finance" />
        <section className="page cream">
          <p style={{ textAlign: 'center', margin: '40px' }}>Verifying finance credentials…</p>
        </section>
      </>
    );
  }

  if (!userEmail) {
    return (
      <>
        <FinanceHeader
          title="Finance Login"
          subtitle="Restricted temple accounts portal for authorized personnel only."
        />
        <section className="page cream">
          <form className="auth" onSubmit={handleLogin}>
            <label style={{ display: 'grid', gap: '6px' }}>
              Authorized Email
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="username"
                placeholder="authorized-email@example.com"
                style={{ minHeight: '44px' }}
              />
            </label>
            <label style={{ display: 'grid', gap: '6px', position: 'relative' }}>
              Password
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                style={{ paddingRight: '58px', minHeight: '44px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(s => !s)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  bottom: '12px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '12px',
                  color: 'var(--gold)',
                  fontWeight: 'bold'
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </label>
            {authError && <p className="notice">{authError}</p>}
            <button className="button gold" disabled={signingIn} type="submit" style={{ minHeight: '44px', justifyContent: 'center' }}>
              <Lock size={16} /> {signingIn ? 'Signing in…' : 'Sign in to Finance'}
            </button>
          </form>
        </section>
      </>
    );
  }

  return (
    <>
      <FinanceHeader
        title="വരവ് / ചെലവ് — Finance"
        subtitle={`Signed in as ${userEmail}`}
        showSignOut
        onSignOut={handleSignOut}
      />
      <section className="page cream fin-page">
        <style>{`
          .fin-page {
            font-family: 'Noto Sans', 'Noto Sans Malayalam', 'Plus Jakarta Sans', sans-serif;
            background: #fdf8ee;
            padding: 12px 12px 74px !important;
          }
          .fin-section-heading {
            color: var(--maroon);
            font-size: 16px;
            font-weight: 600;
            letter-spacing: -0.01em;
            margin: 0 0 8px;
          }
          .fin-form-title {
            color: var(--maroon);
            font-size: 13.5px;
            font-weight: 600;
            margin: 0;
          }
          .fin-pair-row {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }
          .fin-ml {
            font-family: 'Noto Sans Malayalam', 'Noto Sans', 'Manjari', sans-serif;
          }
          .fin-layout {
            display: grid;
            grid-template-columns: 1fr;
            gap: 16px;
            max-width: 1200px;
            margin: 0 auto;
          }
          /* Desktop sidebar — hidden completely on mobile */
          .fin-desktop-sidebar {
            display: none;
          }
          .fin-sidebar-brand {
            color: #e5c76b;
            font-size: 13px;
            font-weight: 700;
            padding: 4px 10px 10px;
            border-bottom: 1px solid #c89b3c44;
            margin-bottom: 6px;
          }
          .fin-nav-link {
            cursor: pointer;
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: flex-start;
            gap: 9px;
            min-height: 42px;
            padding: 9px 12px;
            border-radius: 6px;
            transition: background 0.18s, color 0.18s;
            background: transparent;
            color: rgba(255, 248, 231, 0.88);
            border: none;
            font-family: inherit;
            font-size: 13.5px;
            font-weight: 500;
            text-align: left;
            width: 100%;
          }
          .fin-nav-link:hover {
            background: rgba(200, 155, 60, 0.16);
          }
          .fin-nav-link.active {
            background: #c9a24b;
            color: #2a0a0a !important;
            font-weight: 700;
          }
          .fin-sidebar-signout {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            margin-top: 14px;
            width: 100%;
            min-height: 40px;
            padding: 8px 12px;
            border-radius: 6px;
            background: transparent;
            color: #f3dfb0;
            border: 1px solid #c89b3c88;
            font-size: 13px;
            cursor: pointer;
          }
          .fin-sidebar-signout:hover {
            background: rgba(200, 155, 60, 0.16);
          }
          /* Mobile fixed compact 4-column bottom navigation bar (uses <div> to avoid global nav rules) */
          .fin-mobile-bottom-nav {
            position: fixed;
            top: auto;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 50;
            height: 56px;
            background: #2a0a0a;
            border-top: 1px solid rgba(201, 162, 75, 0.4);
            padding: 0 4px env(safe-area-inset-bottom);
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            align-items: center;
            gap: 2px;
            box-shadow: 0 -4px 14px rgba(0, 0, 0, 0.22);
          }
          .fin-mobile-tab {
            height: 44px;
            max-height: 44px;
            width: calc(100% - 6px);
            margin: 6px 3px;
            padding: 4px 2px;
            border: none;
            border-radius: 8px;
            background: transparent;
            color: rgba(245, 234, 214, 0.8);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            font-family: inherit;
            font-size: 10px;
            font-weight: 500;
            line-height: 1.05;
            cursor: pointer;
            transition: background 0.16s, color 0.16s;
          }
          .fin-mobile-tab.active {
            background: #c9a24b;
            color: #2a0a0a;
            font-weight: 700;
          }
          .fin-content {
            min-width: 0;
          }
          .fin-toast {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 11px 14px;
            border-radius: 6px;
            margin-bottom: 14px;
            font-size: 13.5px;
            font-weight: 500;
          }
          .fin-toast.success {
            background: #e6f4ea;
            color: #155724;
            border: 1px solid #a8dab5;
          }
          .fin-toast.error {
            background: #fce8e6;
            color: #721c24;
            border: 1px solid #f5c6cb;
          }
          .fin-metrics {
            display: grid;
            grid-template-columns: 1fr;
            gap: 10px;
          }
          .fin-metric-card {
            background: #fffdf5;
            border: 1px solid #d6b66d;
            border-radius: 8px;
            padding: 14px 16px;
          }
          .fin-metric-card.highlight {
            border: 2px solid var(--gold);
          }
          .fin-metric-card small {
            display: block;
            font-size: 12px;
            color: #6b4e43;
            margin-bottom: 4px;
          }
          .fin-metric-card strong {
            font-size: 21px;
            font-variant-numeric: tabular-nums;
          }
          .fin-form {
            display: grid;
            gap: 10px;
            background: #fffdf5;
            border: 1px solid #e6d7bd;
            padding: 14px;
            border-radius: 12px;
            box-shadow: 0 1px 4px rgba(38, 6, 6, 0.06);
            margin-top: 6px;
            scroll-margin-top: 64px;
          }
          .fin-form.editing {
            border: 2px solid var(--gold);
            box-shadow: 0 0 0 3px rgba(200, 155, 60, 0.16);
          }
          .fin-form-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 10px;
          }
          .fin-form label {
            display: grid;
            gap: 4px;
            font-size: 11.5px;
            font-weight: 500;
            color: #5a3b2c;
          }
          .fin-form input,
          .fin-form select {
            width: 100%;
            height: 38px;
            min-height: 38px;
            padding: 6px 10px;
            border: 1px solid #dfd0b8;
            border-radius: 8px;
            background: #ffffff;
            font-size: 13.5px;
            color: #271313;
          }
          .fin-form-actions {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 2px;
          }
          .fin-form-actions .button {
            min-height: 40px;
            padding: 8px 16px;
            font-size: 13.5px;
            border-radius: 8px;
            width: 100%;
            justify-content: center;
          }
          .fin-filter-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            margin-bottom: 12px;
          }
          .fin-filter-row select {
            width: 100%;
            height: 38px;
            min-height: 38px;
            padding: 6px 10px;
            border: 1px solid #dfd0b8;
            border-radius: 8px;
            background: #fffdf5;
            font-size: 13px;
          }
          .fin-ledger-header {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 18px;
          }
          .fin-search {
            width: 100%;
            height: 38px;
            min-height: 38px;
            padding: 6px 11px;
            border: 1px solid #dfd0b8;
            border-radius: 8px;
            background: #ffffff;
            font-size: 13.5px;
          }
          .fin-section-card {
            background: #fffdf5;
            border: 1px solid #d6b66d;
            border-radius: 8px;
            padding: 16px;
            margin-top: 16px;
          }
          .fin-desktop-table {
            display: none;
          }
          .fin-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
            font-size: 13px;
            background: #fffdf5;
          }
          .fin-table th, .fin-table td {
            border: 1px solid #ead9b1;
            padding: 9px 10px;
            text-align: left;
            vertical-align: middle;
          }
          .fin-table th {
            background: #4a0e0e;
            color: #fff1cb;
            white-space: nowrap;
          }
          .fin-table tbody tr:nth-child(even) td {
            background: #faf6ef;
          }
          .fin-action-group {
            display: inline-flex;
            align-items: center;
            gap: 6px;
          }
          .fin-btn-edit {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 5px 9px;
            border-radius: 5px;
            border: 1px solid #c89b3c;
            background: #fff8e7;
            color: #4a1414;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
          }
          .fin-btn-delete {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 5px 9px;
            border-radius: 5px;
            border: 1px solid #e6b8b8;
            background: #fff5f5;
            color: #721c24;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
          }
          .fin-mobile-cards {
            display: grid;
            gap: 10px;
            margin-top: 12px;
          }
          .fin-entry-card {
            background: #fffdf5;
            border: 1px solid #dfc99b;
            border-radius: 8px;
            padding: 12px 14px;
            display: grid;
            gap: 8px;
          }
          .fin-entry-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 10px;
          }
          .fin-entry-name {
            font-weight: 700;
            font-size: 14.5px;
            color: #271313;
            word-break: break-word;
          }
          .fin-entry-amt {
            font-weight: 700;
            font-size: 16px;
            white-space: nowrap;
            font-variant-numeric: tabular-nums;
          }
          .fin-entry-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            font-size: 12px;
          }
          .fin-pill {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 999px;
            background: #f5ebd4;
            color: #4a261f;
            font-weight: 500;
          }
          .fin-pill.mode {
            background: #e9eef7;
            color: #223b66;
          }
          .fin-entry-notes {
            font-size: 12.5px;
            color: #5c4338;
          }
          .fin-entry-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            padding-top: 4px;
            border-top: 1px dashed #e7d4ab;
          }
          .fin-entry-actions .fin-btn-edit,
          .fin-entry-actions .fin-btn-delete {
            justify-content: center;
            min-height: 38px;
          }
          .fin-report-buttons {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 4px;
          }
          .fin-report-buttons .button {
            min-height: 44px;
            width: 100%;
            justify-content: center;
          }
          @media (min-width: 640px) {
            .fin-metrics {
              grid-template-columns: repeat(3, minmax(0, 1fr));
            }
            .fin-report-buttons {
              flex-direction: row;
            }
            .fin-report-buttons .button {
              width: auto;
            }
          }
          @media (min-width: 768px) {
            .fin-page {
              padding: 24px clamp(20px, 4vw, 48px) 40px !important;
            }
            .fin-section-heading {
              font-size: 22px;
            }
            .fin-form {
              padding: 22px;
              gap: 14px;
            }
            .fin-form-title {
              font-size: 16.5px;
            }
            .fin-form label {
              font-size: 12.5px;
            }
            .fin-form input,
            .fin-form select {
              height: 42px;
              min-height: 42px;
              font-size: 14px;
            }
            .fin-layout {
              grid-template-columns: 240px minmax(0, 1fr);
              gap: 20px;
              align-items: start;
            }
            .fin-desktop-sidebar {
              display: flex;
              flex-direction: column;
              width: 240px;
              flex-shrink: 0;
              position: sticky;
              top: 72px;
              background: #2a0a0a;
              color: #fff8e7;
              padding: 14px 12px;
              border-radius: 8px;
              border: 1px solid rgba(201, 162, 75, 0.4);
              gap: 4px;
            }
            .fin-mobile-bottom-nav {
              display: none;
            }
            .fin-form-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            .fin-form-actions {
              flex-direction: row;
              align-items: center;
            }
            .fin-form-actions .button {
              width: auto;
              min-width: 200px;
            }
            .fin-filter-row {
              display: flex;
              gap: 12px;
              max-width: 360px;
            }
            .fin-ledger-header {
              flex-direction: row;
              align-items: center;
              justify-content: space-between;
            }
            .fin-search {
              max-width: 320px;
            }
            .fin-desktop-table {
              display: block;
            }
            .fin-mobile-cards {
              display: none;
            }
          }
        `}</style>

        <div className="fin-layout">
          {/* Desktop Sidebar — rendered on >= 768px only */}
          <aside className="fin-desktop-sidebar" role="tablist" aria-label="Finance Sections">
            <div className="fin-sidebar-brand fin-ml">Finance (വരവ് / ചെലവ്)</div>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'overview'}
              className={tab === 'overview' ? 'fin-nav-link active' : 'fin-nav-link'}
              onClick={() => setTab('overview')}
            >
              <PieChart size={18} />
              <span>Summary (സംഗ്രഹം)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'varavu'}
              className={tab === 'varavu' ? 'fin-nav-link active' : 'fin-nav-link'}
              onClick={() => setTab('varavu')}
            >
              <ArrowDownLeft size={18} />
              <span>Varavu (വരവ്)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'chelavu'}
              className={tab === 'chelavu' ? 'fin-nav-link active' : 'fin-nav-link'}
              onClick={() => setTab('chelavu')}
            >
              <ArrowUpRight size={18} />
              <span>Chelavu (ചെലവ്)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'reports'}
              className={tab === 'reports' ? 'fin-nav-link active' : 'fin-nav-link'}
              onClick={() => setTab('reports')}
            >
              <FileText size={18} />
              <span>Reports (റിപ്പോർട്ട്)</span>
            </button>
            <button type="button" onClick={handleSignOut} className="fin-sidebar-signout">
              <LogOut size={14} /> Sign Out
            </button>
          </aside>

          {/* Mobile Fixed Bottom 4-Tab Bar — rendered on < 768px only, avoids global <nav> CSS */}
          <div className="fin-mobile-bottom-nav" role="tablist" aria-label="Finance Navigation">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'overview'}
              className={tab === 'overview' ? 'fin-mobile-tab active' : 'fin-mobile-tab'}
              onClick={() => setTab('overview')}
            >
              <PieChart size={16} />
              <span>Summary</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'varavu'}
              className={tab === 'varavu' ? 'fin-mobile-tab active' : 'fin-mobile-tab'}
              onClick={() => setTab('varavu')}
            >
              <ArrowDownLeft size={16} />
              <span>Varavu</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'chelavu'}
              className={tab === 'chelavu' ? 'fin-mobile-tab active' : 'fin-mobile-tab'}
              onClick={() => setTab('chelavu')}
            >
              <ArrowUpRight size={16} />
              <span>Chelavu</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'reports'}
              className={tab === 'reports' ? 'fin-mobile-tab active' : 'fin-mobile-tab'}
              onClick={() => setTab('reports')}
            >
              <FileText size={16} />
              <span>Reports</span>
            </button>
          </div>

          <div className="fin-content">
            {statusMessage && (
              <div className={`fin-toast ${statusMessage.type}`} role="status">
                <span>{statusMessage.text}</span>
                <button
                  type="button"
                  onClick={() => setStatusMessage(null)}
                  aria-label="Dismiss notification"
                  style={{ background: 'none', border: 'none', color: 'inherit', padding: '2px', display: 'flex' }}
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {dataError && <p className="notice">{dataError}</p>}

            {loadingData ? (
              <p style={{ padding: '24px 0' }}>Loading finance records…</p>
            ) : (
              <>
                {tab === 'overview' && (
                  <div>
                    <div className="fin-filter-row">
                      <select
                        aria-label="Select Month"
                        value={selectedMonth}
                        onChange={e => setSelectedMonth(Number(e.target.value))}
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i} value={i + 1}>
                            {new Date(2027, i, 1).toLocaleString('en-IN', { month: 'long' })}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Select Year"
                        value={selectedYear}
                        onChange={e => setSelectedYear(Number(e.target.value))}
                      >
                        {availableYears.map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>

                    <h3 className="fin-ml" style={{ margin: '6px 0 10px', color: 'var(--maroon)', fontSize: '16.5px' }}>
                      Monthly Balance — {new Date(selectedYear, selectedMonth - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="fin-metrics">
                      <article className="fin-metric-card">
                        <small className="fin-ml">Monthly വരവ് (Varavu)</small>
                        <strong style={{ color: '#155724' }}>{money(monthlyVaravu)}</strong>
                        {(monthlyCashVaravu > 0 || monthlyGpayVaravu > 0) && (
                          <div style={{ fontSize: '11.5px', color: '#4d6b53', marginTop: '4px' }}>
                            Cash: {money(monthlyCashVaravu)} · GPay: {money(monthlyGpayVaravu)}
                          </div>
                        )}
                      </article>
                      <article className="fin-metric-card">
                        <small className="fin-ml">Monthly ചെലവ് (Chelavu)</small>
                        <strong style={{ color: '#721c24' }}>{money(monthlyChelavu)}</strong>
                      </article>
                      <article className="fin-metric-card highlight">
                        <small className="fin-ml">Monthly ബാക്കി തുക (Balance)</small>
                        <strong style={{ color: monthlyBalance >= 0 ? '#155724' : '#721c24' }}>
                          {money(monthlyBalance)}
                        </strong>
                      </article>
                    </div>

                    <h3 className="fin-ml" style={{ margin: '22px 0 10px', color: 'var(--maroon)', fontSize: '16.5px' }}>
                      Total Balance (Overall)
                    </h3>
                    <div className="fin-metrics">
                      <article className="fin-metric-card">
                        <small className="fin-ml">ആകെ വരവ് (Total Varavu)</small>
                        <strong style={{ color: '#155724' }}>{money(totalVaravu)}</strong>
                      </article>
                      <article className="fin-metric-card">
                        <small className="fin-ml">ആകെ ചെലവ് (Total Chelavu)</small>
                        <strong style={{ color: '#721c24' }}>{money(totalChelavu)}</strong>
                      </article>
                      <article className="fin-metric-card highlight">
                        <small className="fin-ml">ബാക്കി തുക (Total Balance)</small>
                        <strong style={{ color: totalBalance >= 0 ? '#155724' : '#721c24' }}>
                          {money(totalBalance)}
                        </strong>
                      </article>
                    </div>

                    <div className="fin-section-card">
                      <h4 style={{ margin: '0 0 10px', color: 'var(--maroon)' }}>Monthly Breakdown by Category</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '18px' }}>
                        <div>
                          <strong className="fin-ml" style={{ color: '#155724' }}>വരവ് (Varavu)</strong>
                          <div style={{ display: 'grid', gap: '6px', marginTop: '8px', fontSize: '13px' }}>
                            {INCOME_CATEGORIES.map(c => {
                              const sum = monthlyIncome
                                .filter(e => e.category === c.value)
                                .reduce((s, e) => s + Number(e.amount), 0);
                              return (
                                <div key={c.value} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted #ead9b1', paddingBottom: '3px' }}>
                                  <span className="fin-ml">{c.label}</span>
                                  <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{money(sum)}</strong>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        <div>
                          <strong className="fin-ml" style={{ color: '#721c24' }}>ചെലവ് (Chelavu)</strong>
                          <div style={{ display: 'grid', gap: '6px', marginTop: '8px', fontSize: '13px' }}>
                            {EXPENSE_CATEGORIES.map(c => {
                              const sum = monthlyExpenses
                                .filter(e => e.category === c.value)
                                .reduce((s, e) => s + Number(e.amount), 0);
                              return (
                                <div key={c.value} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted #ead9b1', paddingBottom: '3px' }}>
                                  <span className="fin-ml">{c.label}</span>
                                  <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{money(sum)}</strong>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'varavu' && (
                  <div>
                    <h3 className="fin-ml fin-section-heading">
                      വരവ് (Varavu) — Income
                    </h3>
                    <form
                      ref={incomeFormRef}
                      onSubmit={handleSubmitIncome}
                      className={`fin-form ${editingIncomeId ? 'editing' : ''}`}
                    >
                      <strong className="fin-ml fin-form-title">
                        {editingIncomeId ? 'Edit വരവ് (Varavu) Entry' : 'Add വരവ് Entry'}
                      </strong>
                      <div className="fin-form-grid">
                        <label>
                          Devotee / Donor Name (പേര്)
                          <input
                            value={incTitle}
                            onChange={e => setIncTitle(e.target.value)}
                            required
                            placeholder="e.g. Krishnan Nair — Pushpanjali"
                          />
                        </label>
                        <label>
                          Pooja / Category (വിഭാഗം)
                          <select value={incCategory} onChange={e => setIncCategory(e.target.value)}>
                            {INCOME_CATEGORIES.map(c => (
                              <option key={c.value} value={c.value}>
                                {c.label} ({c.labelMl})
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className="fin-pair-row">
                          <label>
                            Payment Mode
                            <select
                              value={incPaymentMode}
                              onChange={e => setIncPaymentMode(e.target.value as PaymentMode)}
                            >
                              <option value="Cash">Cash (നേരിട്ട്)</option>
                              <option value="GPay">GPay</option>
                              <option value="Other">Other</option>
                            </select>
                          </label>
                          <label>
                            Amount (₹)
                            <input
                              type="number"
                              min="1"
                              step="0.01"
                              value={incAmount}
                              onChange={e => setIncAmount(e.target.value)}
                              required
                              placeholder="0"
                            />
                          </label>
                        </div>
                        <div className="fin-pair-row">
                          <label>
                            Date
                            <input type="date" value={incDate} onChange={e => setIncDate(e.target.value)} required />
                          </label>
                          <label>
                            Notes (Optional)
                            <input
                              value={incNotes}
                              onChange={e => setIncNotes(e.target.value)}
                              placeholder="Star / purpose"
                            />
                          </label>
                        </div>
                      </div>
                      <div className="fin-form-actions">
                        <button className="button gold" disabled={savingIncome} type="submit">
                          {editingIncomeId ? <Pencil size={15} /> : <Plus size={16} />}
                          {savingIncome
                            ? 'Saving…'
                            : editingIncomeId
                            ? 'Update വരവ് (Varavu)'
                            : 'Add വരവ് (Varavu)'}
                        </button>
                        {editingIncomeId && (
                          <button type="button" className="button outline" onClick={resetIncomeForm}>
                            Cancel Edit
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="fin-ledger-header">
                      <h4 className="fin-ml" style={{ margin: 0 }}>വരവ് Ledger ({filteredIncomeList.length})</h4>
                      <input
                        className="fin-search"
                        placeholder="Search name, category, notes…"
                        value={incomeSearch}
                        onChange={e => setIncomeSearch(e.target.value)}
                      />
                    </div>

                    {/* Desktop Table */}
                    <div className="fin-desktop-table table-wrap">
                      <table className="fin-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Individual Name (പേര്)</th>
                            <th>Category</th>
                            <th>Mode / Notes</th>
                            <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredIncomeList.length === 0 ? (
                            <tr>
                              <td colSpan={6} style={{ textAlign: 'center', color: '#666' }}>No income records found.</td>
                            </tr>
                          ) : (
                            filteredIncomeList.map(entry => (
                              <tr key={entry.id}>
                                <td style={{ whiteSpace: 'nowrap' }}>{formatDateDisplay(entry.entry_date)}</td>
                                <td><strong>{entry.title}</strong></td>
                                <td style={{ whiteSpace: 'nowrap' }}>{getIncomeCategoryShort(entry.category)}</td>
                                <td>{entry.notes || '—'}</td>
                                <td style={{ textAlign: 'right', color: '#155724', fontWeight: 700, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                                  {money(entry.amount)}
                                </td>
                                <td style={{ whiteSpace: 'nowrap' }}>
                                  <div className="fin-action-group">
                                    <button
                                      type="button"
                                      className="fin-btn-edit"
                                      onClick={() => handleStartEditIncome(entry)}
                                    >
                                      <Pencil size={13} /> Edit
                                    </button>
                                    <button
                                      type="button"
                                      className="fin-btn-delete"
                                      onClick={() => handleDeleteIncome(entry)}
                                    >
                                      <Trash2 size={13} /> Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="fin-mobile-cards">
                      {filteredIncomeList.length === 0 ? (
                        <div className="fin-entry-card" style={{ textAlign: 'center', color: '#666' }}>
                          No income records found.
                        </div>
                      ) : (
                        filteredIncomeList.map(entry => {
                          const mode = getCompactPaymentMode(entry.notes);
                          const shortNote = getCompactNotes(entry.notes);
                          return (
                            <article className="fin-entry-card" key={entry.id}>
                              <div className="fin-entry-top">
                                <div className="fin-entry-name">{entry.title}</div>
                                <div className="fin-entry-amt" style={{ color: '#155724' }}>{money(entry.amount)}</div>
                              </div>
                              <div className="fin-entry-meta">
                                <span className="fin-pill">{formatDateDisplay(entry.entry_date)}</span>
                                <span className="fin-pill">{getIncomeCategoryShort(entry.category)}</span>
                                {mode !== '—' && <span className="fin-pill mode">{mode}</span>}
                              </div>
                              {shortNote !== '—' && <div className="fin-entry-notes">{shortNote}</div>}
                              <div className="fin-entry-actions">
                                <button
                                  type="button"
                                  className="fin-btn-edit"
                                  onClick={() => handleStartEditIncome(entry)}
                                >
                                  <Pencil size={14} /> Edit
                                </button>
                                <button
                                  type="button"
                                  className="fin-btn-delete"
                                  onClick={() => handleDeleteIncome(entry)}
                                >
                                  <Trash2 size={14} /> Delete
                                </button>
                              </div>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {tab === 'chelavu' && (
                  <div>
                    <h3 className="fin-ml fin-section-heading">
                      ചെലവ് (Chelavu) — Expenses
                    </h3>
                    <form
                      ref={expenseFormRef}
                      onSubmit={handleSubmitExpense}
                      className={`fin-form ${editingExpenseId ? 'editing' : ''}`}
                    >
                      <strong className="fin-ml fin-form-title">
                        {editingExpenseId ? 'Edit ചെലവ് (Chelavu) Entry' : 'Add ചെലവ് Entry'}
                      </strong>
                      <div className="fin-form-grid">
                        <label>
                          Payee / Item Name (പേര്)
                          <input
                            value={expTitle}
                            onChange={e => setExpTitle(e.target.value)}
                            required
                            placeholder="e.g. Raman Flowers — Garland"
                          />
                        </label>
                        <label>
                          Category (വിഭാഗം)
                          <select value={expCategory} onChange={e => setExpCategory(e.target.value)}>
                            {EXPENSE_CATEGORIES.map(c => (
                              <option key={c.value} value={c.value}>
                                {c.label} ({c.labelMl})
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className="fin-pair-row">
                          <label>
                            Amount (₹)
                            <input
                              type="number"
                              min="1"
                              step="0.01"
                              value={expAmount}
                              onChange={e => setExpAmount(e.target.value)}
                              required
                              placeholder="0"
                            />
                          </label>
                          <label>
                            Date
                            <input type="date" value={expDate} onChange={e => setExpDate(e.target.value)} required />
                          </label>
                        </div>
                        <label>
                          Notes (Optional)
                          <input
                            value={expNotes}
                            onChange={e => setExpNotes(e.target.value)}
                            placeholder="Vendor details, purpose, etc."
                          />
                        </label>
                      </div>
                      <div className="fin-form-actions">
                        <button className="button gold" disabled={savingExpense} type="submit">
                          {editingExpenseId ? <Pencil size={15} /> : <Plus size={16} />}
                          {savingExpense
                            ? 'Saving…'
                            : editingExpenseId
                            ? 'Update ചെലവ് (Chelavu)'
                            : 'Add ചെലവ് (Chelavu)'}
                        </button>
                        {editingExpenseId && (
                          <button type="button" className="button outline" onClick={resetExpenseForm}>
                            Cancel Edit
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="fin-ledger-header">
                      <h4 className="fin-ml" style={{ margin: 0 }}>ചെലവ് Ledger ({filteredExpenseList.length})</h4>
                      <input
                        className="fin-search"
                        placeholder="Search payee/item, category, notes…"
                        value={expenseSearch}
                        onChange={e => setExpenseSearch(e.target.value)}
                      />
                    </div>

                    {/* Desktop Table */}
                    <div className="fin-desktop-table table-wrap">
                      <table className="fin-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Payee / Item Name (പേര്)</th>
                            <th>Category</th>
                            <th>Notes (വിവരങ്ങൾ)</th>
                            <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredExpenseList.length === 0 ? (
                            <tr>
                              <td colSpan={6} style={{ textAlign: 'center', color: '#666' }}>No expense records found.</td>
                            </tr>
                          ) : (
                            filteredExpenseList.map(entry => (
                              <tr key={entry.id}>
                                <td style={{ whiteSpace: 'nowrap' }}>{formatDateDisplay(entry.entry_date)}</td>
                                <td><strong>{entry.title}</strong></td>
                                <td style={{ whiteSpace: 'nowrap' }}>{getExpenseCategoryShort(entry.category)}</td>
                                <td>{entry.notes || '—'}</td>
                                <td style={{ textAlign: 'right', color: '#721c24', fontWeight: 700, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                                  {money(entry.amount)}
                                </td>
                                <td style={{ whiteSpace: 'nowrap' }}>
                                  <div className="fin-action-group">
                                    <button
                                      type="button"
                                      className="fin-btn-edit"
                                      onClick={() => handleStartEditExpense(entry)}
                                    >
                                      <Pencil size={13} /> Edit
                                    </button>
                                    <button
                                      type="button"
                                      className="fin-btn-delete"
                                      onClick={() => handleDeleteExpense(entry)}
                                    >
                                      <Trash2 size={13} /> Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="fin-mobile-cards">
                      {filteredExpenseList.length === 0 ? (
                        <div className="fin-entry-card" style={{ textAlign: 'center', color: '#666' }}>
                          No expense records found.
                        </div>
                      ) : (
                        filteredExpenseList.map(entry => (
                          <article className="fin-entry-card" key={entry.id}>
                            <div className="fin-entry-top">
                              <div className="fin-entry-name">{entry.title}</div>
                              <div className="fin-entry-amt" style={{ color: '#721c24' }}>{money(entry.amount)}</div>
                            </div>
                            <div className="fin-entry-meta">
                              <span className="fin-pill">{formatDateDisplay(entry.entry_date)}</span>
                              <span className="fin-pill">{getExpenseCategoryShort(entry.category)}</span>
                            </div>
                            {entry.notes && <div className="fin-entry-notes">{entry.notes}</div>}
                            <div className="fin-entry-actions">
                              <button
                                type="button"
                                className="fin-btn-edit"
                                onClick={() => handleStartEditExpense(entry)}
                              >
                                <Pencil size={14} /> Edit
                              </button>
                              <button
                                type="button"
                                className="fin-btn-delete"
                                onClick={() => handleDeleteExpense(entry)}
                              >
                                <Trash2 size={14} /> Delete
                              </button>
                            </div>
                          </article>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {tab === 'reports' && (
                  <div>
                    <h3 className="fin-ml" style={{ color: 'var(--maroon)', margin: '0 0 6px' }}>
                      Download Reports (റിപ്പോർട്ട്)
                    </h3>
                    <div className="fin-form">
                      <div className="fin-form-grid">
                        <label>
                          Report Type
                          <select value={reportType} onChange={e => setReportType(e.target.value as ReportType)}>
                            <option value="weekly">Weekly Report (പ്രതിവാര റിപ്പോർട്ട്)</option>
                            <option value="monthly">Monthly Report (പ്രതിമാസ റിപ്പോർട്ട്)</option>
                            <option value="annual">Annual Report (വാർഷിക റിപ്പോർട്ട്)</option>
                          </select>
                        </label>
                        {reportType === 'weekly' && (
                          <label>
                            Pick any date in the week (Mon–Sun)
                            <input
                              type="date"
                              value={reportWeekAnchor}
                              onChange={e => setReportWeekAnchor(e.target.value)}
                            />
                          </label>
                        )}
                        {reportType === 'monthly' && (
                          <>
                            <label>
                              Month
                              <select value={reportMonth} onChange={e => setReportMonth(Number(e.target.value))}>
                                {Array.from({ length: 12 }, (_, i) => (
                                  <option key={i} value={i + 1}>
                                    {new Date(2027, i, 1).toLocaleString('en-IN', { month: 'long' })}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Year
                              <select value={reportYear} onChange={e => setReportYear(Number(e.target.value))}>
                                {availableYears.map(y => (
                                  <option key={y} value={y}>{y}</option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
                        {reportType === 'annual' && (
                          <label>
                            Year
                            <select value={reportYear} onChange={e => setReportYear(Number(e.target.value))}>
                              {availableYears.map(y => (
                                <option key={y} value={y}>{y}</option>
                              ))}
                            </select>
                          </label>
                        )}
                      </div>

                      <div className="fin-report-buttons">
                        <button type="button" className="button gold" onClick={openPrintableReport}>
                          <Printer size={16} /> Printable 1-Page A4 PDF
                        </button>
                        <button type="button" className="button outline" onClick={downloadCsvReport}>
                          <Download size={16} /> Download CSV (Excel)
                        </button>
                      </div>
                    </div>

                    <div className="fin-metrics" style={{ marginTop: '16px' }}>
                      <article className="fin-metric-card">
                        <small className="fin-ml">Total Varavu (ആകെ വരവ്)</small>
                        <strong style={{ color: '#155724' }}>{money(reportVaravuTotal)}</strong>
                        {(reportCashTotal > 0 || reportGpayTotal > 0) && (
                          <div style={{ fontSize: '11.5px', color: '#4d6b53', marginTop: '4px' }}>
                            Cash: {money(reportCashTotal)} · GPay: {money(reportGpayTotal)}
                          </div>
                        )}
                      </article>
                      <article className="fin-metric-card">
                        <small className="fin-ml">Total Chelavu (ആകെ ചെലവ്)</small>
                        <strong style={{ color: '#721c24' }}>{money(reportChelavuTotal)}</strong>
                      </article>
                      <article className="fin-metric-card highlight">
                        <small className="fin-ml">Net Balance (ബാക്കി തുക)</small>
                        <strong style={{ color: reportNetBalance >= 0 ? '#155724' : '#721c24' }}>
                          {money(reportNetBalance)}
                        </strong>
                      </article>
                    </div>

                    <p style={{ marginTop: '12px', fontSize: '13px', color: '#5c3d3d' }}>
                      {reportPeriodSubtitle} · {reportIncomeRows.length} Varavu · {reportExpenseRows.length} Chelavu
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
