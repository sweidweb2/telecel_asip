-- Block 5: fill missing founded_at years from public company/press sources.
-- Year-only dates (1 Jan) match the site display rule (year only, no false day).
-- Review sources in Docs/founding-years-research.md, then run once in Supabase SQL editor.
-- Idempotent: only updates rows where founded_at IS NULL.

begin;

update public.startups
set founded_at = '2018-01-01'
where slug = 'agrix-tech' and founded_at is null;
-- Sources: company LinkedIn "Founded 2018"; Startup Cameroun; Quartz Africa (Aug 2018).

update public.startups
set founded_at = '2018-01-01'
where slug = 'ags-tribe-herconomy' and founded_at is null;
-- Sources: AGS Tribe founded 2018 (TechCabal; Lionesses of Africa). Herconomy rebrand 2021.

update public.startups
set founded_at = '2018-01-01'
where slug = 'dawa-health' and founded_at is null;
-- Sources: Disrupt Africa / CB Insights founded 2018; incorporated 2020.

update public.startups
set founded_at = '2021-01-01'
where slug = 'motito' and founded_at is null;
-- Sources: motito.co/about-us.html "Founded in 2021"; CB Insights; Propel Africa.

update public.startups
set founded_at = '2019-01-01'
where slug = 'nucleus-is' and founded_at is null;
-- Sources: Disrupt Africa; company/RIGO materials; We are Tech — founded 2019.

update public.startups
set founded_at = '2018-01-01'
where slug = 'thumeza' and founded_at is null;
-- Sources: StartupBiz Zimbabwe / TechMoran / PitchBook — founded April 2018.

update public.startups
set founded_at = '2019-01-01'
where slug = 'ustacky' and founded_at is null;
-- Sources: LinkedIn; PitchBook; CB Insights; Disrupt Africa — founded/launched 2019.

update public.startups
set founded_at = '2016-01-01'
where slug = 'weza-ventures' and founded_at is null;
-- Sources: weza.io LinkedIn; Disrupt Africa; Tracxn — founded 2016.

update public.startups
set founded_at = '2019-01-01'
where slug = 'worldbay-technologies-grocedy' and founded_at is null;
-- Sources: Grocedy / EuroQuity — product launched Sept 2019 (portfolio company is Grocedy).
-- Note: Worldbay Technologies Ltd was incorporated earlier (2012); ASIP listing is the Grocedy product.

commit;

-- Check: should return 0 rows
-- select name, slug, founded_at from public.startups
-- where slug in (
--   'agrix-tech','ags-tribe-herconomy','dawa-health','motito','nucleus-is',
--   'thumeza','ustacky','weza-ventures','worldbay-technologies-grocedy'
-- ) and founded_at is null;
