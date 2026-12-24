import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Lock, LogOut, Plus, Printer, Trash2 } from 'lucide-react';
import { money } from '../data';
import { supabase } from '../lib/supabase';
import {
  createIncomeEntry,
  deleteIncomeEntry,
  fetchIncomeEntries,
  type IncomeEntryDb
} from '../services/income';
import {
  createExpenseEntry,
  deleteExpenseEntry,
  fetchExpenseEntries,
  type ExpenseEntryDb
} from '../services/expenses';

// Authorized email allowlist (no passwords are ever stored in frontend code).
const ALLOWED_FINANCE_EMAILS = ['suryaputhran2006@gmail.com'];

const AUTH_TIMEOUT_MS = 10000;

const INCOME_CATEGORIES: { value: string; label: string; labelMl: string }[] = [
  { value: 'pooja', label: 'Pooja Income', labelMl: 'പൂജ വരവ്' },
  { value: 'vazhipadu', label: 'Vazhipadu Collection', labelMl: 'വഴിപാട്' },
  { value: 'donation', label: 'General Donation', labelMl: 'സംഭാവന' },
  { value: 'festival', label: 'Festival / Ulsavam', labelMl: 'ഉത്സവ സംഭാവന' },
  { value: 'annadanam', label: 'Annadanam Donation', labelMl: 'അന്നദാനം' },
  { value: 'other', label: 'Other Income', labelMl: 'മറ്റ് വരവ്' }
];

const EXPENSE_CATEGORIES: { value: string; label: string; labelMl: string }[] = [
  { value: 'flowers', label: 'Flowers', labelMl: 'പൂക്കൾ' },
  { value: 'oil', label: 'Oil / Ghee', labelMl: 'എണ്ണ / നെയ്യ്' },
  { value: 'materials', label: 'Pooja Materials', labelMl: 'പൂജാ സാധനങ്ങൾ' },
  { value: 'electricity', label: 'Electricity', labelMl: 'വൈദ്യുതി' },
  { value: 'cleaning', label: 'Cleaning', labelMl: 'ശുചീകരണം' },
  { value: 'festival', label: 'Festival / Decoration', labelMl: 'ഉത്സവ ചെലവ്' },
  { value: 'maintenance', label: 'Maintenance', labelMl: 'അറ്റകുറ്റപ്പണി' },
  { value: 'other', label: 'Other Expenses', labelMl: 'മറ്റ് ചെലവ്' }
];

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

function getIncomeCategoryLabel(value: string): string {
  const match = INCOME_CATEGORIES.find(c => c.value === value);
  return match ? `${match.label} (${match.labelMl})` : value.toUpperCase();
}

function getExpenseCategoryLabel(value: string): string {
  const match = EXPENSE_CATEGORIES.find(c => c.value === value);
  return match ? `${match.label} (${match.labelMl})` : value.toUpperCase();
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
  // Monday–Sunday week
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

const FinanceHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <section className="page-hero">
    <p className="eyebrow">Nerayathiri Sree Bagavathi Temple · Varavu / Chelavu</p>
    <h1>{title}</h1>
    {subtitle && (
      <p style={{ margin: '10px auto 0', maxWidth: '640px', color: 'rgba(255,248,231,0.85)', fontSize: '14px' }}>
        {subtitle}
      </p>
    )}
  </section>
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

  // Selected month/year for Monthly Balance card
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());

  // Search filters
  const [incomeSearch, setIncomeSearch] = useState('');
  const [expenseSearch, setExpenseSearch] = useState('');

  // Varavu (Income) form state
  const [incTitle, setIncTitle] = useState('');
  const [incCategory, setIncCategory] = useState('pooja');
  const [incPaymentMode, setIncPaymentMode] = useState<'Cash' | 'GPay' | 'Other'>('Cash');
  const [incAmount, setIncAmount] = useState('');
  const [incDate, setIncDate] = useState(getTodayIso());
  const [incNotes, setIncNotes] = useState('');
  const [savingIncome, setSavingIncome] = useState(false);

  // Chelavu (Expense) form state
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState('materials');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(getTodayIso());
  const [expNotes, setExpNotes] = useState('');
  const [savingExpense, setSavingExpense] = useState(false);

  // Report state
  const [reportType, setReportType] = useState<'weekly' | 'monthly'>('monthly');
  const [reportWeekAnchor, setReportWeekAnchor] = useState(getTodayIso());
  const [reportMonth, setReportMonth] = useState<number>(now.getMonth() + 1);
  const [reportYear, setReportYear] = useState<number>(now.getFullYear());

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

  const handleAddIncome = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(incAmount);
    if (!incTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
      alert('Please enter a valid individual name and amount.');
      return;
    }

    setSavingIncome(true);
    try {
      const modeLabel =
        incPaymentMode === 'Cash'
          ? 'Payment Mode: Cash (നേരിട്ട്)'
          : incPaymentMode === 'GPay'
          ? 'Payment Mode: GPay'
          : 'Payment Mode: Other';
      const combinedNotes = incNotes.trim() ? `${modeLabel} · ${incNotes.trim()}` : modeLabel;

      await createIncomeEntry({
        title: incTitle.trim(),
        category: incCategory,
        amount: amt,
        entry_date: incDate,
        notes: combinedNotes
      });

      setIncTitle('');
      setIncAmount('');
      setIncNotes('');
      await loadFinanceData();
    } catch (err) {
      alert(formatSupabaseError(err, 'Failed to save വരവ് (Varavu) entry.'));
    } finally {
      setSavingIncome(false);
    }
  };

  const handleAddExpense = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expTitle.trim() || !Number.isFinite(amt) || amt <= 0) {
      alert('Please enter a valid payee/item name and amount.');
      return;
    }

    setSavingExpense(true);
    try {
      await createExpenseEntry({
        title: expTitle.trim(),
        category: expCategory,
        amount: amt,
        entry_date: expDate,
        notes: expNotes.trim() || null
      });

      setExpTitle('');
      setExpAmount('');
      setExpNotes('');
      await loadFinanceData();
    } catch (err) {
      alert(formatSupabaseError(err, 'Failed to save ചെലവ് (Chelavu) entry.'));
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteIncome = async (entry: IncomeEntryDb) => {
    if (!confirm(`Delete വരവ് (Varavu) entry for "${entry.title}" (${money(entry.amount)})?`)) return;
    try {
      await deleteIncomeEntry(entry.id);
      await loadFinanceData();
    } catch (err) {
      alert(formatSupabaseError(err, 'Failed to delete income entry.'));
    }
  };

  const handleDeleteExpense = async (entry: ExpenseEntryDb) => {
    if (!confirm(`Delete ചെലവ് (Chelavu) entry for "${entry.title}" (${money(entry.amount)})?`)) return;
    try {
      await deleteExpenseEntry(entry.id);
      await loadFinanceData();
    } catch (err) {
      alert(formatSupabaseError(err, 'Failed to delete expense entry.'));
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
  const reportChelavuTotal = useMemo(
    () => reportExpenseRows.reduce((s, e) => s + Number(e.amount), 0),
    [reportExpenseRows]
  );
  const reportNetBalance = reportVaravuTotal - reportChelavuTotal;

  const reportPeriodLabel =
    reportType === 'weekly'
      ? `Weekly Report (പ്രതിവാര റിപ്പോർട്ട്): ${formatDateDisplay(reportBounds.start)} to ${formatDateDisplay(reportBounds.end)}`
      : `Monthly Report (പ്രതിമാസ റിപ്പോർട്ട്): ${new Date(reportYear, reportMonth - 1, 1).toLocaleString('en-IN', {
          month: 'long',
          year: 'numeric'
        })}`;

  const downloadCsvReport = () => {
    const lines: string[] = [];
    lines.push([escapeCsvCell('Nerayathiri Sree Bagavathi Temple — Finance Report')].join(','));
    lines.push([escapeCsvCell(reportPeriodLabel)].join(','));
    lines.push('');

    lines.push([escapeCsvCell('വരവ് (Varavu) — Income')].join(','));
    lines.push(['Date', 'Name (പേര്)', 'Category / Pooja (വിഭാഗം)', 'Notes (വിവരങ്ങൾ)', 'Amount (തുക ₹)'].map(escapeCsvCell).join(','));
    reportIncomeRows.forEach(r => {
      lines.push(
        [formatDateDisplay(r.entry_date), r.title, getIncomeCategoryLabel(r.category), r.notes || '', Number(r.amount).toFixed(2)]
          .map(escapeCsvCell)
          .join(',')
      );
    });
    lines.push(['', '', '', escapeCsvCell('ആകെ വരവ് (Total Varavu)'), escapeCsvCell(reportVaravuTotal.toFixed(2))].join(','));
    lines.push('');

    lines.push([escapeCsvCell('ചെലവ് (Chelavu) — Expenses')].join(','));
    lines.push(['Date', 'Payee / Item Name (പേര്)', 'Category (വിഭാഗം)', 'Notes (വിവരങ്ങൾ)', 'Amount (തുക ₹)'].map(escapeCsvCell).join(','));
    reportExpenseRows.forEach(r => {
      lines.push(
        [formatDateDisplay(r.entry_date), r.title, getExpenseCategoryLabel(r.category), r.notes || '', Number(r.amount).toFixed(2)]
          .map(escapeCsvCell)
          .join(',')
      );
    });
    lines.push(['', '', '', escapeCsvCell('ആകെ ചെലവ് (Total Chelavu)'), escapeCsvCell(reportChelavuTotal.toFixed(2))].join(','));
    lines.push('');

    lines.push([escapeCsvCell('Summary (സംഗ്രഹം)'), escapeCsvCell('Amount (₹)')].join(','));
    lines.push([escapeCsvCell('Total Varavu (ആകെ വരവ്)'), escapeCsvCell(reportVaravuTotal.toFixed(2))].join(','));
    lines.push([escapeCsvCell('Total Chelavu (ആകെ ചെലവ്)'), escapeCsvCell(reportChelavuTotal.toFixed(2))].join(','));
    lines.push([escapeCsvCell('Balance (ബാക്കി തുക)'), escapeCsvCell(reportNetBalance.toFixed(2))].join(','));

    // UTF-8 BOM so Excel renders Malayalam Unicode cleanly
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      reportType === 'weekly'
        ? `nerayathiri-finance-weekly-${reportBounds.start}-to-${reportBounds.end}.csv`
        : `nerayathiri-finance-monthly-${reportYear}-${String(reportMonth).padStart(2, '0')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const openPrintableReport = () => {
    const win = window.open('', '_blank', 'width=960,height=780');
    if (!win) {
      alert('Please allow pop-ups to open the printable PDF report.');
      return;
    }

    const incomeRowsHtml =
      reportIncomeRows.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#666;">ഈ കാലയളവിൽ വരവ് രേഖപ്പെടുത്തിയിട്ടില്ല (No income records)</td></tr>`
        : reportIncomeRows
            .map(
              r => `
              <tr>
                <td>${escapeHtml(formatDateDisplay(r.entry_date))}</td>
                <td>${escapeHtml(r.title)}</td>
                <td>${escapeHtml(getIncomeCategoryLabel(r.category))}</td>
                <td>${escapeHtml(r.notes || '—')}</td>
                <td style="text-align:right;font-weight:600;">${escapeHtml(money(Number(r.amount)))}</td>
              </tr>`
            )
            .join('');

    const expenseRowsHtml =
      reportExpenseRows.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#666;">ഈ കാലയളവിൽ ചെലവ് രേഖപ്പെടുത്തിയിട്ടില്ല (No expense records)</td></tr>`
        : reportExpenseRows
            .map(
              r => `
              <tr>
                <td>${escapeHtml(formatDateDisplay(r.entry_date))}</td>
                <td>${escapeHtml(r.title)}</td>
                <td>${escapeHtml(getExpenseCategoryLabel(r.category))}</td>
                <td>${escapeHtml(r.notes || '—')}</td>
                <td style="text-align:right;font-weight:600;">${escapeHtml(money(Number(r.amount)))}</td>
              </tr>`
            )
            .join('');

    const html = `<!doctype html>
<html lang="ml">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(reportPeriodLabel)} — Nerayathiri Sree Bagavathi Temple</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    body {
      font-family: 'Noto Sans Malayalam', system-ui, sans-serif;
      color: #271313;
      margin: 24px;
      line-height: 1.5;
    }
    h1 { color: #4a0e0e; margin: 0 0 4px; font-size: 22px; }
    h2 { color: #4a0e0e; margin: 22px 0 8px; font-size: 16px; border-bottom: 2px solid #c89b3c; padding-bottom: 4px; }
    .meta { color: #5c3d3d; font-size: 13px; margin-bottom: 18px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12.5px; }
    th, td { border: 1px solid #d9c59a; padding: 8px 10px; text-align: left; }
    th { background: #4a0e0e; color: #fff8e7; font-weight: 600; }
    tfoot td { background: #fff4d6; font-weight: 700; }
    .summary { margin-top: 24px; border: 2px solid #c89b3c; border-radius: 6px; padding: 14px 18px; background: #fffdf5; max-width: 440px; }
    .summary-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dotted #d9c59a; font-size: 14px; }
    .summary-row:last-child { border-bottom: none; font-size: 16px; font-weight: 700; padding-top: 10px; color: #4a0e0e; }
    .print-bar { margin-bottom: 16px; }
    .print-btn { background: #4a0e0e; color: #fff8e7; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-family: inherit; }
    @media print {
      .print-bar { display: none; }
      body { margin: 12px; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <h1>Nerayathiri Sree Bagavathi Temple</h1>
  <div class="meta">
    ${escapeHtml(reportPeriodLabel)}<br/>
    Generated on: ${escapeHtml(new Date().toLocaleString('en-IN'))}
  </div>

  <h2>വരവ് (Varavu) — Income</h2>
  <table>
    <thead>
      <tr>
        <th style="width:14%;">Date</th>
        <th style="width:24%;">Name (പേര്)</th>
        <th style="width:22%;">Category / Pooja</th>
        <th style="width:26%;">Notes (വിവരങ്ങൾ)</th>
        <th style="width:14%;text-align:right;">Amount (₹)</th>
      </tr>
    </thead>
    <tbody>${incomeRowsHtml}</tbody>
    <tfoot>
      <tr>
        <td colspan="4" style="text-align:right;">Total Varavu (ആകെ വരവ്)</td>
        <td style="text-align:right;color:#155724;">${escapeHtml(money(reportVaravuTotal))}</td>
      </tr>
    </tfoot>
  </table>

  <h2>ചെലവ് (Chelavu) — Expenses</h2>
  <table>
    <thead>
      <tr>
        <th style="width:14%;">Date</th>
        <th style="width:24%;">Payee / Item (പേര്)</th>
        <th style="width:22%;">Category</th>
        <th style="width:26%;">Notes (വിവരങ്ങൾ)</th>
        <th style="width:14%;text-align:right;">Amount (₹)</th>
      </tr>
    </thead>
    <tbody>${expenseRowsHtml}</tbody>
    <tfoot>
      <tr>
        <td colspan="4" style="text-align:right;">Total Chelavu (ആകെ ചെലവ്)</td>
        <td style="text-align:right;color:#721c24;">${escapeHtml(money(reportChelavuTotal))}</td>
      </tr>
    </tfoot>
  </table>

  <div class="summary">
    <div class="summary-row">
      <span>Total Varavu (ആകെ വരവ്)</span>
      <span style="color:#155724;">${escapeHtml(money(reportVaravuTotal))}</span>
    </div>
    <div class="summary-row">
      <span>Total Chelavu (ആകെ ചെലവ്)</span>
      <span style="color:#721c24;">${escapeHtml(money(reportChelavuTotal))}</span>
    </div>
    <div class="summary-row">
      <span>Balance (ബാക്കി തുക)</span>
      <span style="color:${reportNetBalance >= 0 ? '#155724' : '#721c24'};">${escapeHtml(money(reportNetBalance))}</span>
    </div>
  </div>
  <script>
    window.addEventListener('load', function() {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function() { setTimeout(function() { window.print(); }, 250); });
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
                style={{ paddingRight: '55px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(s => !s)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  bottom: '10px',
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
            <button className="button gold" disabled={signingIn} type="submit">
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
        title="വരവ് / ചെലവ് — Finance Portal"
        subtitle={`Signed in as ${userEmail}`}
      />
      <section className="page cream" style={{ fontFamily: "'Noto Sans Malayalam', 'Plus Jakarta Sans', sans-serif" }}>
        <style>{`
          .fin-nav-link {
            cursor: pointer;
            padding: 8px 12px;
            border-radius: 4px;
            transition: all 0.2s;
            opacity: 0.85;
            display: block;
          }
          .fin-nav-link:hover {
            background: rgba(200, 155, 60, 0.15);
            opacity: 1;
          }
          .fin-nav-link.active {
            background: var(--gold);
            color: #260606 !important;
            font-weight: 700;
            opacity: 1;
          }
          .fin-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
            font-size: 13px;
          }
          .fin-table th, .fin-table td {
            border: 1px solid #ead9b1;
            padding: 9px 10px;
            text-align: left;
          }
          .fin-table th {
            background: #4a0e0e;
            color: #fff1cb;
          }
          .fin-form {
            display: grid;
            gap: 12px;
            background: #fffdf5;
            border: 1px solid #d6b66d;
            padding: 18px;
            border-radius: 6px;
            margin-top: 12px;
          }
          .fin-ml {
            font-family: 'Noto Sans Malayalam', 'Manjari', sans-serif;
          }
          .fin-section-card {
            background: #fffdf5;
            border: 1px solid #d6b66d;
            border-radius: 6px;
            padding: 16px;
            margin-top: 16px;
          }
        `}</style>

        <div className="dash">
          <aside>
            <b className="fin-ml">Finance (വരവ് / ചെലവ്)</b>
            <a className={tab === 'overview' ? 'fin-nav-link active' : 'fin-nav-link'} onClick={() => setTab('overview')}>
              Summary (സംഗ്രഹം)
            </a>
            <a className={tab === 'varavu' ? 'fin-nav-link active' : 'fin-nav-link'} onClick={() => setTab('varavu')}>
              വരവ് (Varavu)
            </a>
            <a className={tab === 'chelavu' ? 'fin-nav-link active' : 'fin-nav-link'} onClick={() => setTab('chelavu')}>
              ചെലവ് (Chelavu)
            </a>
            <a className={tab === 'reports' ? 'fin-nav-link active' : 'fin-nav-link'} onClick={() => setTab('reports')}>
              Reports (റിപ്പോർട്ട്)
            </a>
            <button
              onClick={handleSignOut}
              className="button outline"
              style={{ marginTop: '20px', width: '100%', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </aside>

          <div>
            {dataError && <p className="notice">{dataError}</p>}
            {loadingData ? (
              <p>Loading finance records…</p>
            ) : (
              <>
                {tab === 'overview' && (
                  <div>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'end', marginBottom: '16px' }}>
                      <label style={{ display: 'grid', gap: '4px', minWidth: '150px' }}>
                        <small>Selected Month</small>
                        <select value={selectedMonth} onChange={e => setSelectedMonth(Number(e.target.value))}>
                          {Array.from({ length: 12 }, (_, i) => (
                            <option key={i} value={i + 1}>
                              {new Date(2027, i, 1).toLocaleString('en-IN', { month: 'long' })}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label style={{ display: 'grid', gap: '4px', minWidth: '120px' }}>
                        <small>Selected Year</small>
                        <select value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>
                          {availableYears.map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <h3 className="fin-ml" style={{ margin: '8px 0 10px', color: 'var(--maroon)' }}>
                      Monthly Balance — {new Date(selectedYear, selectedMonth - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="metrics">
                      <article>
                        <small className="fin-ml">Monthly വരവ് (Varavu)</small>
                        <strong style={{ color: '#155724' }}>{money(monthlyVaravu)}</strong>
                        {(monthlyCashVaravu > 0 || monthlyGpayVaravu > 0) && (
                          <div style={{ fontSize: '11.5px', color: '#4d6b53', marginTop: '4px' }}>
                            Cash: {money(monthlyCashVaravu)} · GPay: {money(monthlyGpayVaravu)}
                          </div>
                        )}
                      </article>
                      <article>
                        <small className="fin-ml">Monthly ചെലവ് (Chelavu)</small>
                        <strong style={{ color: '#721c24' }}>{money(monthlyChelavu)}</strong>
                      </article>
                      <article style={{ border: '2px solid var(--gold)' }}>
                        <small className="fin-ml">Monthly ബാക്കി തുക (Balance)</small>
                        <strong style={{ color: monthlyBalance >= 0 ? '#155724' : '#721c24' }}>
                          {money(monthlyBalance)}
                        </strong>
                      </article>
                    </div>

                    <h3 className="fin-ml" style={{ margin: '24px 0 10px', color: 'var(--maroon)' }}>
                      Total Balance (Overall)
                    </h3>
                    <div className="metrics">
                      <article>
                        <small className="fin-ml">ആകെ വരവ് (Total Varavu)</small>
                        <strong style={{ color: '#155724' }}>{money(totalVaravu)}</strong>
                      </article>
                      <article>
                        <small className="fin-ml">ആകെ ചെലവ് (Total Chelavu)</small>
                        <strong style={{ color: '#721c24' }}>{money(totalChelavu)}</strong>
                      </article>
                      <article style={{ border: '2px solid var(--gold)' }}>
                        <small className="fin-ml">ബാക്കി തുക (Total Balance)</small>
                        <strong style={{ color: totalBalance >= 0 ? '#155724' : '#721c24' }}>
                          {money(totalBalance)}
                        </strong>
                      </article>
                    </div>

                    <div className="fin-section-card">
                      <h4 style={{ margin: '0 0 10px', color: 'var(--maroon)' }}>Monthly Breakdown by Category</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                        <div>
                          <strong className="fin-ml" style={{ color: '#155724' }}>വരവ് (Varavu)</strong>
                          <div style={{ display: 'grid', gap: '6px', marginTop: '8px', fontSize: '13px' }}>
                            {INCOME_CATEGORIES.map(c => {
                              const sum = monthlyIncome
                                .filter(e => e.category === c.value)
                                .reduce((s, e) => s + Number(e.amount), 0);
                              return (
                                <div key={c.value} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted #ead9b1', paddingBottom: '3px' }}>
                                  <span className="fin-ml">{c.label} ({c.labelMl})</span>
                                  <strong>{money(sum)}</strong>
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
                                  <span className="fin-ml">{c.label} ({c.labelMl})</span>
                                  <strong>{money(sum)}</strong>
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
                    <h3 className="fin-ml" style={{ color: 'var(--maroon)' }}>വരവ് (Varavu) — Pooja & General Income</h3>
                    <form onSubmit={handleAddIncome} className="fin-form">
                      <strong className="fin-ml">Add വരവ് Entry (By Individual Name)</strong>
                      <div className="form-grid">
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
                        <label>
                          Payment Mode
                          <select value={incPaymentMode} onChange={e => setIncPaymentMode(e.target.value as 'Cash' | 'GPay' | 'Other')}>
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
                          />
                        </label>
                        <label>
                          Date
                          <input type="date" value={incDate} onChange={e => setIncDate(e.target.value)} required />
                        </label>
                      </div>
                      <label>
                        Notes (വിവരങ്ങൾ)
                        <input
                          value={incNotes}
                          onChange={e => setIncNotes(e.target.value)}
                          placeholder="Pooja star, purpose, etc."
                        />
                      </label>
                      <button className="button gold" disabled={savingIncome} style={{ maxWidth: '220px' }}>
                        <Plus size={16} /> {savingIncome ? 'Saving…' : 'Add വരവ് (Varavu)'}
                      </button>
                    </form>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginTop: '22px', flexWrap: 'wrap' }}>
                      <h4 className="fin-ml" style={{ margin: 0 }}>വരവ് Ledger ({filteredIncomeList.length})</h4>
                      <input
                        placeholder="Search by individual name, category, notes…"
                        value={incomeSearch}
                        onChange={e => setIncomeSearch(e.target.value)}
                        style={{ minWidth: '240px', padding: '7px 10px' }}
                      />
                    </div>
                    <div className="table-wrap">
                      <table className="fin-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Individual Name (പേര്)</th>
                            <th>Pooja / Category</th>
                            <th>Notes (വിവരങ്ങൾ)</th>
                            <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                            <th>Action</th>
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
                                <td>{formatDateDisplay(entry.entry_date)}</td>
                                <td><strong>{entry.title}</strong></td>
                                <td className="fin-ml">{getIncomeCategoryLabel(entry.category)}</td>
                                <td>{entry.notes || '—'}</td>
                                <td style={{ textAlign: 'right', color: '#155724', fontWeight: 700 }}>{money(entry.amount)}</td>
                                <td>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteIncome(entry)}
                                    title="Delete entry"
                                    style={{ color: '#721c24', background: 'none', border: 'none', cursor: 'pointer' }}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {tab === 'chelavu' && (
                  <div>
                    <h3 className="fin-ml" style={{ color: 'var(--maroon)' }}>ചെലവ് (Chelavu) — Temple Expenses</h3>
                    <form onSubmit={handleAddExpense} className="fin-form">
                      <strong className="fin-ml">Add ചെലവ് Entry (By Payee / Item Name)</strong>
                      <div className="form-grid">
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
                        <label>
                          Amount (₹)
                          <input
                            type="number"
                            min="1"
                            step="0.01"
                            value={expAmount}
                            onChange={e => setExpAmount(e.target.value)}
                            required
                          />
                        </label>
                        <label>
                          Date
                          <input type="date" value={expDate} onChange={e => setExpDate(e.target.value)} required />
                        </label>
                      </div>
                      <label>
                        Notes (വിവരങ്ങൾ)
                        <input
                          value={expNotes}
                          onChange={e => setExpNotes(e.target.value)}
                          placeholder="Vendor details, bill number, purpose, etc."
                        />
                      </label>
                      <button className="button gold" disabled={savingExpense} style={{ maxWidth: '220px' }}>
                        <Plus size={16} /> {savingExpense ? 'Saving…' : 'Add ചെലവ് (Chelavu)'}
                      </button>
                    </form>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginTop: '22px', flexWrap: 'wrap' }}>
                      <h4 className="fin-ml" style={{ margin: 0 }}>ചെലവ് Ledger ({filteredExpenseList.length})</h4>
                      <input
                        placeholder="Search by payee/item name, category, notes…"
                        value={expenseSearch}
                        onChange={e => setExpenseSearch(e.target.value)}
                        style={{ minWidth: '240px', padding: '7px 10px' }}
                      />
                    </div>
                    <div className="table-wrap">
                      <table className="fin-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Payee / Item Name (പേര്)</th>
                            <th>Category</th>
                            <th>Notes (വിവരങ്ങൾ)</th>
                            <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                            <th>Action</th>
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
                                <td>{formatDateDisplay(entry.entry_date)}</td>
                                <td><strong>{entry.title}</strong></td>
                                <td className="fin-ml">{getExpenseCategoryLabel(entry.category)}</td>
                                <td>{entry.notes || '—'}</td>
                                <td style={{ textAlign: 'right', color: '#721c24', fontWeight: 700 }}>{money(entry.amount)}</td>
                                <td>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteExpense(entry)}
                                    title="Delete entry"
                                    style={{ color: '#721c24', background: 'none', border: 'none', cursor: 'pointer' }}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {tab === 'reports' && (
                  <div>
                    <h3 className="fin-ml" style={{ color: 'var(--maroon)' }}>Download Reports (റിപ്പോർട്ട്)</h3>
                    <div className="fin-form">
                      <div className="form-grid">
                        <label>
                          Report Type
                          <select value={reportType} onChange={e => setReportType(e.target.value as 'weekly' | 'monthly')}>
                            <option value="weekly">Weekly Report (പ്രതിവാര റിപ്പോർട്ട്)</option>
                            <option value="monthly">Monthly Report (പ്രതിമാസ റിപ്പോർട്ട്)</option>
                          </select>
                        </label>
                        {reportType === 'weekly' ? (
                          <label>
                            Pick any date in the week (Mon–Sun)
                            <input type="date" value={reportWeekAnchor} onChange={e => setReportWeekAnchor(e.target.value)} />
                          </label>
                        ) : (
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
                      </div>

                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '6px' }}>
                        <button type="button" className="button gold" onClick={downloadCsvReport}>
                          <Download size={16} /> Download CSV (Excel / Malayalam)
                        </button>
                        <button type="button" className="button outline" onClick={openPrintableReport}>
                          <Printer size={16} /> Printable / Save PDF (Malayalam)
                        </button>
                      </div>
                    </div>

                    <div className="metrics" style={{ marginTop: '18px' }}>
                      <article>
                        <small className="fin-ml">Total Varavu (ആകെ വരവ്)</small>
                        <strong style={{ color: '#155724' }}>{money(reportVaravuTotal)}</strong>
                      </article>
                      <article>
                        <small className="fin-ml">Total Chelavu (ആകെ ചെലവ്)</small>
                        <strong style={{ color: '#721c24' }}>{money(reportChelavuTotal)}</strong>
                      </article>
                      <article style={{ border: '2px solid var(--gold)' }}>
                        <small className="fin-ml">Balance (ബാക്കി തുക)</small>
                        <strong style={{ color: reportNetBalance >= 0 ? '#155724' : '#721c24' }}>
                          {money(reportNetBalance)}
                        </strong>
                      </article>
                    </div>

                    <p style={{ marginTop: '12px', fontSize: '13px', color: '#5c3d3d' }}>
                      {reportPeriodLabel} · {reportIncomeRows.length} Varavu entries · {reportExpenseRows.length} Chelavu entries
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
