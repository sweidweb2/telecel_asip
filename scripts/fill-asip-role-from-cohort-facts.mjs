/**
 * Replace filler "Part of the ASIP 20XX cohort." ASIP-role lines with
 * source-backed programme membership + Demo Day presentation facts.
 *
 * Does NOT invent partnerships, mentors, funding, or outcomes.
 * Leaves Betapawa / Messenger / Ostafandy Achievements copy untouched.
 *
 * Usage: node scripts/fill-asip-role-from-cohort-facts.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import fs from "node:fs";
import path from "node:path";

config({ quiet: true });

const s = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);

const KEEP = new Set([
  "betapawa-solutions",
  "messenger",
  "ostafandy",
]);

const COHORT_ROLE = {
  2021:
    "Completed ASIP Accelerator Cohort 1 (5 July–30 September 2021), the programme's first fully virtual three-month accelerator powered by Startupbootcamp AfriTech, and presented at Demo Day.",
  2022:
    "Completed ASIP Accelerator Cohort 2 (11 April–6 July 2022), which combined the Accelerator Squared platform with in-person delivery in Dakar, and presented at Demo Day.",
  2023:
    "Completed ASIP Accelerator Cohort 3 (20 February–25 May 2023) and presented at Demo Day at the Museum of Black Civilisations.",
  2024:
    "Completed ASIP Accelerator Cohort 4 (13 November 2023–7 February 2024) and presented at Demo Day.",
};

const AGRODATA_ROLE =
  "Completed ASIP Accelerator Cohort 1 (2021) and Cohort 2 (2022), and presented at Demo Day in both years.";

function roleFor(slug, years) {
  if (slug === "agrodata") return AGRODATA_ROLE;
  const publishedYears = years.filter((y) =>
    [2021, 2022, 2023, 2024].includes(y),
  );
  if (publishedYears.length === 1) return COHORT_ROLE[publishedYears[0]];
  if (publishedYears.length > 1) {
    const labels = publishedYears
      .sort()
      .map((y) => {
        const n = y === 2021 ? 1 : y === 2022 ? 2 : y === 2023 ? 3 : 4;
        return `Cohort ${n} (${y})`;
      })
      .join(" and ");
    return `Completed ASIP Accelerator ${labels} and presented at Demo Day.`;
  }
  return null;
}

const { data: stories, error } = await s
  .from("founder_stories")
  .select("id,startup_id,the_asip_connection,startups!inner(slug,name)")
  .eq("publish_status", "published");
if (error) throw error;

const { data: cs } = await s.from("cohort_startups").select("startup_id,cohort_id");
const { data: cohorts } = await s
  .from("cohorts")
  .select("id,year,public_label,publish_status");
const cBy = Object.fromEntries(cohorts.map((c) => [c.id, c]));

const yearsByStartup = {};
for (const row of cs) {
  const c = cBy[row.cohort_id];
  if (!c || c.publish_status !== "published") continue;
  (yearsByStartup[row.startup_id] ??= []).push(c.year);
}

const updates = [];
for (const story of stories) {
  const slug = story.startups.slug;
  if (KEEP.has(slug)) continue;
  const years = [...new Set(yearsByStartup[story.startup_id] || [])];
  const next = roleFor(slug, years);
  if (!next) {
    console.log("SKIP no cohort", slug);
    continue;
  }
  if (story.the_asip_connection === next) continue;
  updates.push({
    id: story.id,
    slug,
    from: story.the_asip_connection,
    to: next,
  });
}

console.log("planned_updates", updates.length);
for (const u of updates) {
  const { error: upErr } = await s
    .from("founder_stories")
    .update({
      the_asip_connection: u.to,
      updated_at: new Date().toISOString(),
    })
    .eq("id", u.id);
  if (upErr) throw upErr;
  console.log("OK", u.slug);
}

// Remove Agrix Tech link to draft "cohort test"
const agrix = stories.find((x) => x.startups.slug === "agrix-tech");
if (agrix) {
  const draft = cohorts.find(
    (c) => c.public_label === "cohort test" || c.publish_status === "draft",
  );
  if (draft) {
    const { error: delErr, count } = await s
      .from("cohort_startups")
      .delete({ count: "exact" })
      .eq("startup_id", agrix.startup_id)
      .eq("cohort_id", draft.id);
    console.log("removed_agrix_draft_cohort", {
      delErr,
      count,
      draft: draft.public_label,
    });
  }
}

const { data: after } = await s
  .from("founder_stories")
  .select("the_asip_connection,startups!inner(slug)")
  .eq("publish_status", "published");
const filler = after.filter((r) =>
  /^Part of the ASIP/.test(r.the_asip_connection || ""),
);
console.log(
  "remaining_filler",
  filler.length,
  filler.map((r) => r.startups.slug),
);

const seedPath = path.join("data", "seed", "cms", "founder-stories.json");
const seed = JSON.parse(fs.readFileSync(seedPath, "utf8"));
let seedChanged = 0;
for (const rec of seed.records) {
  if (KEEP.has(rec.startup_slug)) continue;
  const st = stories.find((x) => x.startups.slug === rec.startup_slug);
  const years =
    rec.startup_slug === "agrodata"
      ? [2021, 2022]
      : st
        ? [...new Set(yearsByStartup[st.startup_id] || [])]
        : [];
  const next = roleFor(rec.startup_slug, years);
  if (next && rec.the_asip_connection !== next) {
    rec.the_asip_connection = next;
    seedChanged += 1;
  }
}
fs.writeFileSync(seedPath, `${JSON.stringify(seed, null, 2)}\n`);
console.log("seed_updated", seedChanged);
