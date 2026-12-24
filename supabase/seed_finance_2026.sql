-- Idempotent Seed Script for public.finance_records (November 2026 & December 2026)
-- Project: Nerayathiri Sree Bagavathi Temple
-- Safe to re-run in Supabase SQL Editor (uses WHERE NOT EXISTS to prevent duplicates).
--
-- Schema:
--   public.finance_records (id, type, title, category, amount, entry_date, notes, created_at)
--   type is 'varavu' (income) or 'chelavu' (expense).
--
-- Expected Totals:
--   November 2026 Varavu  : ₹500   (Cash ₹500)
--   December 2026 Varavu  : ₹4,220 (Cash ₹2,820 + GPay ₹1,400)
--   December 2026 Chelavu : ₹2,577
--   December 2026 Balance : ₹1,643
--   Overall Total Varavu  : ₹4,720
--   Overall Total Chelavu : ₹2,577
--   Overall Total Balance : ₹2,143
--
-- Note: If there is a missing ₹200 expense item to reach ₹2,777, add it later via /finance.

insert into public.finance_records (type, title, category, amount, entry_date, notes)
select v.type, v.title, v.category, v.amount, v.entry_date::date, v.notes
from (values
  -- November 2026 — വരവ് (Varavu / Cash)
  ('varavu', 'കോരുകുട്ടി (Korukutty)',                'donation', 500.00,  '2026-11-06', 'Payment Mode: Cash (നേരിട്ട്) · November 2026'),

  -- December 2026 — വരവ് (Varavu / Cash — നേരിട്ട്) [Subtotal: ₹2,820]
  ('varavu', 'പുഷ്പാഞ്ജലി (Pushpanjali)',             'pooja',    20.00,   '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'അനിൽ പുളിക്കൽ (Anil Pulikkal)',           'donation', 100.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'സജി കരിപ്പൂർ (Saji Karippoor)',            'donation', 100.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'ഗോപാലകൃഷ്ണൻ (Gopalakrishnan)',             'donation', 100.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'ജയേഷ് (Jayesh)',                           'donation', 200.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'മോഹനൻ (Mohanan)',                          'donation', 200.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'ബിജു (Biju)',                              'donation', 300.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'ഉഷ (Usha)',                                'donation', 500.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'റാണി (Rani)',                              'donation', 500.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'സുക്കുട്ടൻ (Sukkuttan)',                    'donation', 300.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),
  ('varavu', 'രജനി (Rajani)',                            'donation', 500.00,  '2026-12-04', 'Payment Mode: Cash (നേരിട്ട്) · December 2026'),

  -- December 2026 — വരവ് (Varavu / GPay) [Subtotal: ₹1,400]
  ('varavu', 'ബിന്ദു എൻ (Bindu N)',                        'donation', 100.00,  '2026-12-04', 'Payment Mode: GPay · December 2026'),
  ('varavu', 'വിഷ്ണുലാൽ (Vishnulal)',                       'donation', 500.00,  '2026-12-04', 'Payment Mode: GPay · December 2026'),
  ('varavu', 'ബീന രാമചന്ദ്രൻ (Beena Ramachandran)',         'donation', 200.00,  '2026-12-04', 'Payment Mode: GPay · December 2026'),
  ('varavu', 'നളിനി (Nalini)',                              'donation', 100.00,  '2026-12-04', 'Payment Mode: GPay · December 2026'),
  ('varavu', 'ബേബി ലത (Baby Latha)',                        'donation', 500.00,  '2026-12-04', 'Payment Mode: GPay · December 2026'),

  -- December 2026 — ചെലവ് (Chelavu / Expense) [Subtotal: ₹2,577]
  ('chelavu', 'കടല, ശർക്കര, കാപ്പി (Kadala, Jaggery, Coffee)',  'materials', 547.00,  '2026-12-04', 'December 2026 · Pooja offering / prasadam items'),
  ('chelavu', 'ഇളനീർ (Tender Coconut / Ilaneer)',               'materials', 330.00,  '2026-12-04', 'December 2026 · Tender coconut'),
  ('chelavu', 'പൂജാദ്രവ്യങ്ങൾ (Pooja Items / Poojadravyangal)',  'materials', 1700.00, '2026-12-04', 'December 2026 · Pooja materials')
) as v(type, title, category, amount, entry_date, notes)
where not exists (
  select 1 from public.finance_records t
  where t.type = v.type
    and t.entry_date = v.entry_date::date
    and t.title = v.title
    and t.amount = v.amount
);
