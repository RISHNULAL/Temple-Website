-- Update Annual Ulsavam / Thalappoli Mahotsavam dates to January 23–24, 2027
-- (Saturday–Sunday, Malayalam era: 1202 Makaram 9–10)

-- 1. Update the Annual Ulsavam program description
update public.programs
set description = 'Thalappoli Mahotsavam — January 23–24, 2027 (Saturday–Sunday, 1202 Makaram 9–10). Festival offerings. Availability may change according to the official programme.'
where id = '01919ea3-4c9f-7ecb-9d41-0b5c1ab1f0f2'
   or name = 'Annual Ulsavam';

-- 2. Replace any previous festival entries in calendar_events, or insert the 2027 dates
delete from public.calendar_events
where event_type = 'festival'
  and (
    title ilike '%ulsavam%'
    or title ilike '%thalappoli%'
    or title ilike '%mahotsavam%'
  );

insert into public.calendar_events (event_date, title, title_ml, event_time, description, event_type) values
  (
    '2027-01-23',
    'Annual Ulsavam / Thalappoli Mahotsavam — Day 1',
    'വാർഷിക ഉത്സവം / താലപ്പൊലി മഹോത്സവം — ഒന്നാം ദിവസം (1202 മകരം 9)',
    '4:30 AM onwards',
    'Saturday, January 23, 2027 (1202 Makaram 9). Special poojas, rituals, and devotional programmes.',
    'festival'
  ),
  (
    '2027-01-24',
    'Annual Ulsavam / Thalappoli Mahotsavam — Day 2',
    'വാർഷിക ഉത്സവം / താലപ്പൊലി മഹോത്സവം — രണ്ടാം ദിവസം (1202 മകരം 10)',
    'Concludes at 10:00 AM',
    'Sunday, January 24, 2027 (1202 Makaram 10). Concluding festival rituals and blessings.',
    'festival'
  );
