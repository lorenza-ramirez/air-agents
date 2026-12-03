import React, { useState, useRef, useEffect, useLayoutEffect, useMemo } from "react";
import {
  ShieldPlus, Lightbulb, Calendar, Wrench, BookOpen, ChevronDown, ChevronsDownUp, Bell, Search, Mic, Sparkles,
  Settings, CircleHelp, Users, Ban, Repeat1, Circle, CircleCheck, UserPlus, Split, FilePlus, ListX,
  X, Command, Info, SearchX, Plus, ClipboardCheck, FileText, Pencil, ShieldCheck, ArrowUp, MailOpen, Wallet, CircleSlash, FileX, Gavel, RefreshCw, LayoutGrid, Trash2, Pause, Play, Zap, Clock, ArrowLeft, ThumbsUp, ThumbsDown, ExternalLink, Check, CircleAlert, ListChecks, HeartPulse, Code, Home, MessageSquare, ListFilter, ArrowUpDown, Plug, MoreHorizontal, Send, Stethoscope, Mail, ChevronLeft, ChevronRight, ArrowRight, Lock, PanelRightOpen, PanelRightClose, Maximize2, Minimize2, Gauge, Power, AlertTriangle, RotateCcw, CalendarDays, SlidersHorizontal, Activity, ClipboardList, LayoutDashboard, TrendingUp, Landmark, BarChart3, ScrollText, Headphones, Receipt, Banknote, UserRound, History, Database, CalendarPlus, CalendarCheck, Bot, FileBarChart, FileSpreadsheet, FileSearch, Inbox, Copy,
} from "lucide-react";

/* ============================================================
   AIR: App shell, side navigation, Claims container
   Step 1 of the assignment project. No claim rows yet.
   All data is synthetic. No patient information is used.
   ============================================================ */

/* ---------- Data ---------- */

const NAV = [
  { id: "ehr", label: "EHR", icon: ShieldPlus, items: ["Calendar", "Patients", "Inbox", "Preferences", "Interventions", "Orders"].map((l) => ({ l })) },
  { id: "insights", label: "Insights", icon: Lightbulb, items: [
    { l: "Overview" }, { l: "Dashboards", dot: "peach" }, { l: "Performance Analysis" }, { l: "Revenue Analysis" },
    { l: "Denials Analysis" }, { l: "A/R Report", dot: "blue" }, { l: "EHR Reports" }, { l: "My Reports" }, { l: "AI Report Builder", dot: "peach" },
  ] },
  { id: "daily", label: "Daily Operations", icon: Calendar, items: [
    { l: "Onboarding" }, { l: "Appointments (New)", dot: "peach" }, { l: "Prior Authorizations", page: "prior-auth" }, { l: "Call Center" },
    { l: "Agents Center" }, { l: "Claims", page: "claims" }, { l: "Claim Details" }, { l: "Remittances", dot: "peach" }, { l: "Patient Responsibility" },
  ] },
  { id: "utilities", label: "Utilities", icon: Wrench, items: ["Posting Tool", "EOB Creation", "Remittances (Old)"].map((l) => ({ l })) },
  { id: "admin", label: "Admin Panel", icon: BookOpen, items: [{ l: "Practice Data" }] },
];

/* ---------- Synthetic data (no real people) ---------- */

const ME = "lr";
const MY_PER_GROUP = 3; /* how many claims in each group are yours (the first group gets 6) */
const AGENTS = [
  { id: "hv", name: "Hana Verdi", init: "HV", color: "green", kind: "person" },
  { id: "ta", name: "Tomas Alder", init: "TA", color: "teal", kind: "person" },
  { id: "tb", name: "Tess Boone", init: "TB", color: "orange", kind: "person" },
  { id: "wm", name: "Wes Marlow", init: "WM", color: "red", kind: "person" },
  { id: "ab", name: "Aria Bell", init: "AB", color: "cyan", kind: "person" },
  { id: "cd", name: "Cleo Dunn", init: "CD", color: "pink", kind: "person" },
  { id: "ef", name: "Eli Ford", init: "EF", color: "purple", kind: "person" },
  { id: "lr", name: "Lena Rowe (you)", init: "LR", color: "blue", kind: "person" },
  { id: "q1", name: "Intake Tech", init: "IT", color: "lilac", kind: "queue" },
  { id: "q2", name: "Posting Tech", init: "PT", color: "indigo", kind: "queue" },
  { id: "q3", name: "Appeals Tech", init: "AT", color: "lime", kind: "queue" },
  { id: "q4", name: "Rejections Tech", init: "RT", color: "mint", kind: "queue" },
];
const AGENT = Object.fromEntries(AGENTS.map((a) => [a.id, a]));

/* Group names, chips, amounts and counts come from the product screenshot of Nov 23, 2026.
   Tag colors follow that screenshot: gray = neutral, blue = Decision Pending, red = denials, rejections and errors, orange = partial denials and balances.
   Chips given as an array render as one overlapping set (adjustment and remark codes). */
const STATUS = {
  "Payment Posting": { icon: FilePlus, tone: "neutral", row: "Payment Posting" },
  "Decision Pending": { icon: Split, tone: "info", row: "Decision Pending" },
  "Unsubmitted": { icon: MailOpen, tone: "neutral", row: "Unsubmitted" },
  "Rejections": { icon: ListX, tone: "danger", row: "Rejections" },
  "Full Denials": { icon: Ban, tone: "danger", row: "Full Denial" },
  "Unresolved Balances": { icon: Wallet, tone: "orange", row: "Unresolved Balance" },
  "Partial Denials": { icon: CircleSlash, tone: "orange", row: "Partial Denial" },
  "Submission Errors": { icon: FileX, tone: "danger", row: "Submission Error" },
  "Packet Pending": { icon: Gavel, tone: "info", row: "Packet Pending" },
  "Decision Inconclusive": { icon: RefreshCw, tone: "info", row: "Decision Inconclusive" },
};
const EOB = "Upload EOB: Payer sends EOB by mail";
const GROUPS = [
  { key: "g1", status: "Payment Posting", chips: ["Awaiting Deposit Verification"], amount: 1303908.41, count: "8,470" },
  { key: "g2", status: "Decision Pending", chips: ["TOM FOWLER LAW (INVOICE)", EOB, "EMAIL"], amount: 312346.24, count: "510", payer: "TOM FOWLER LAW (INVOICE)" },
  { key: "g3", status: "Unsubmitted", chips: ["Unsupported by Clearinghouse"], amount: 294885.53, count: "1,230" },
  { key: "g4", status: "Rejections", chips: ["WELLCARE HEALTH PLAN SIMPLE MA", "Acknowledgement/Rejected for Invalid Information - The claim/encounter has invalid information as specified by the payer"], amount: 36011.0, count: "162", payer: "WELLCARE HEALTH PLAN SIMPLE MA" },
  { key: "g5", status: "Decision Pending", chips: ["ST AMBROSE UNIVERSITY IN CLINIC (EPS)", EOB, "EMAIL"], amount: 27085.12, count: "205", payer: "ST AMBROSE UNIVERSITY IN CLINIC (EPS)" },
  { key: "g6", status: "Full Denials", chips: ["UNITED MEDICAL RESOURCES", "Documentation", ["CO45", "PI252"], "M127"], amount: 22480.44, count: "107", payer: "UNITED MEDICAL RESOURCES" },
  { key: "g7", status: "Unresolved Balances", chips: [], amount: 17932.49, count: "102" },
  { key: "g8", status: "Decision Pending", chips: ["PEPPING BALK KINCAID & OLSON LTD (INVOICE)", EOB, "EMAIL"], amount: 17703.5, count: "3", payer: "PEPPING BALK KINCAID & OLSON LTD (INVOICE)" },
  { key: "g9", status: "Decision Pending", chips: ["UNITED MEDICAL RESOURCES", "No decision information available, pending manual investigation", "WAYSTAR"], amount: 16513.22, count: "101", payer: "UNITED MEDICAL RESOURCES" },
  { key: "g10", status: "Full Denials", chips: ["IOWA BLUE SHIELD", "Prior Auth", ["CO197", "CO45"]], amount: 15379.0, count: "53", payer: "IOWA BLUE SHIELD" },
  { key: "g11", status: "Decision Pending", chips: ["WC-ONE CALL PT", EOB, "WAYSTAR"], amount: 15106.0, count: "42", payer: "WC-ONE CALL PT" },
  { key: "g12", status: "Decision Pending", chips: ["WAUKEE COMMUNITY SCHOOL DISTRICT (EPS)", EOB, "EMAIL"], amount: 12450.0, count: "83", payer: "WAUKEE COMMUNITY SCHOOL DISTRICT (EPS)" },
  { key: "g13", status: "Partial Denials", chips: ["HARVARD PILGRIM HEALTH CARE - HMO", "Contractual Adjustment", ["CO273", "CO45"]], amount: 12408.51, count: "130", payer: "HARVARD PILGRIM HEALTH CARE - HMO" },
  { key: "g14", status: "Decision Pending", chips: ["KURT NIERMANN (INVOICE)", EOB, "EMAIL"], amount: 11630.0, count: "1", payer: "KURT NIERMANN (INVOICE)" },
  { key: "g15", status: "Submission Errors", chips: ["This straight Medicare claim is on hold because the date of service was within the past six weeks. Please review the claim."], amount: 11254.0, count: "43", payer: "MEDICARE PART B" },
  { key: "g16", status: "Decision Pending", chips: ["RAYMOND MUSCATINE INC (EPS)", EOB, "EMAIL"], amount: 11110.0, count: "83", payer: "RAYMOND MUSCATINE INC (EPS)" },
  { key: "g17", status: "Full Denials", chips: ["WELLMARK BLUE CROSS BLUE SHIELD OF IOWA", "Diagnosis Code", "CO16", "M76"], amount: 10975.0, count: "38", payer: "WELLMARK BLUE CROSS BLUE SHIELD OF IOWA" },
  { key: "g18", status: "Full Denials", chips: ["IOWA BLUE SHIELD", "Bundled", "PR59"], amount: 10928.0, count: "41", payer: "IOWA BLUE SHIELD" },
  { key: "g19", status: "Rejections", chips: ["WELLCARE HEALTH PLAN SIMPLE MA", "Acknowledgement/Rejected for Invalid Information - The claim/encounter has invalid information as specified by the payer"], amount: 9743.0, count: "46", payer: "WELLCARE HEALTH PLAN SIMPLE MA" },
  { key: "g20", status: "Decision Pending", chips: ["IOWA BLUE SHIELD", EOB, "WAYSTAR"], amount: 9485.0, count: "30", payer: "IOWA BLUE SHIELD" },
  { key: "g21", status: "Full Denials", chips: ["ILLINOIS BLUE SHIELD", ["Patient Coverage", "Wrong Payer"], "CO109", "N418"], amount: 9411.0, count: "36", payer: "ILLINOIS BLUE SHIELD" },
  { key: "g22", status: "Decision Pending", chips: ["NF-STATE FARM AUTO", EOB, "WAYSTAR"], amount: 9203.0, count: "36", payer: "NF-STATE FARM AUTO" },
  { key: "g23", status: "Decision Pending", chips: ["BLACK & JONES ATTORNEYS (INVOICE)", EOB, "EMAIL"], amount: 9103.0, count: "1", payer: "BLACK & JONES ATTORNEYS (INVOICE)" },
  { key: "g24", status: "Packet Pending", chips: ["Medical Record Packet"], amount: 9101.28, count: "37" },
  { key: "g25", status: "Payment Posting", chips: ["Awaiting Automatic Posting"], amount: 9078.94, count: "79" },
  { key: "g26", status: "Decision Pending", chips: ["UNITED HEALTHCARE MA", "No decision information available, pending manual investigation", "WAYSTAR"], amount: 8716.0, count: "40", payer: "UNITED HEALTHCARE MA" },
  { key: "g27", status: "Decision Inconclusive", chips: ["TENNESSEE BLUE SHIELD", "Payment details missing from EOB", "WAYSTAR"], amount: 8522.92, count: "35", payer: "TENNESSEE BLUE SHIELD" },
  { key: "g28", status: "Full Denials", chips: ["IOWA BLUE SHIELD", "Coordination of Benefits", ["PR22", "PR59"]], amount: 8481.0, count: "30", payer: "IOWA BLUE SHIELD" },
  { key: "g29", status: "Full Denials", chips: ["WELLMARK BLUE CROSS BLUE SHIELD OF IOWA", "Prior Auth", "CO198"], amount: 8397.0, count: "33", payer: "WELLMARK BLUE CROSS BLUE SHIELD OF IOWA" },
  { key: "g30", status: "Decision Pending", chips: ["NESTLE (EPS)", EOB, "EMAIL"], amount: 8366.0, count: "33", payer: "NESTLE (EPS)" },
  { key: "g31", status: "Full Denials", chips: ["IOWA BLUE SHIELD", "Prior Auth", ["PR197", "PR59"]], amount: 8330.0, count: "32", payer: "IOWA BLUE SHIELD" },
  { key: "g32", status: "Full Denials", chips: ["IOWA BLUE SHIELD", "Diagnosis Code", "CO16", "M76"], amount: 7888.0, count: "29", payer: "IOWA BLUE SHIELD" },
  { key: "g33", status: "Decision Pending", chips: ["UNITED MEDICAL RESOURCES", "Update Portal Access: Configure 2FA for Athelas", "WAYSTAR"], amount: 7796.0, count: "36", payer: "UNITED MEDICAL RESOURCES" },
];
const FN = ["Marcus", "Elena", "Jonah", "Priya", "Tobias", "Imani", "Callum", "Noor", "Rafael", "Greta", "Dmitri", "Lucia", "Owen", "Mei", "Silas", "Farah", "Anders", "Zoe", "Mateo", "Ingrid"];
const LN = ["Ashworth", "Bellamy", "Castellano", "Duarte", "Eskridge", "Fairbanks", "Galloway", "Hargrove", "Iverson", "Jaramillo", "Kessler", "Lindqvist", "Marchetti", "Nakagawa", "Okafor", "Pemberton", "Quintero", "Rasmussen", "Sandoval", "Thackeray"];
const PROVIDERS = ["Noel Tanaka", "Ruth Calloway", "Ibrahim Sayed", "Petra Lindholm", "Gavin Ortiz", "Dana Whitcomb", "Hugo Brandt", "Selene Park"];
const PAYERS = ["MEDICARE PART B", "NORTHGATE MEDICAID", "SUMMIT HEALTH PLAN", "CASCADE MUTUAL", "BLUEFIELD PPO", "HARBOR CARE MA", "RIVERSTONE HMO"];
const TODAY = new Date(2026, 10, 23);

/* ---------- Agents ---------- */
/* The claim detail panel opens from the agent page only. Set to true to also open it from the Claims page. */
const CLAIMS_PANEL = false;
/* Only Medicare Agent is seeded, from the brief. Payer groups for the rule are an assumption. */
const PAYER_GROUPS = ["Medicare", "Medicaid", "Commercial"];
const payerGroup = (payer) => (payer.startsWith("MEDICARE") ? "Medicare" : payer.includes("MEDICAID") ? "Medicaid" : "Commercial");
const SEED_AGENTS = [
  {
    id: "daily-planning", name: "Daily Planning", init: "DP", icon: "daily-planning", fromTemplate: "daily-planning",
    description: "Plans the biller's day: what to submit, fix, post and defer, oldest claims first.",
    instructions: ["Every morning, plan the biller's day. Only read and suggest. Never change a claim.", "Start with the oldest claims, and keep up with the new ones.", "For each claim, name the next step: submit or resubmit, work the denial, correct it with claim frequency code 7, post the payment, write off or push the balance to the next party, defer it with a reason and an expiry, or mark it Updated in EHR.", "When a claim is denied, pull up the patient's other claims. They may have the same cause.", "Flag the supporting work too: claim notes, eligibility checks, claim status inquiries (276), appeals and medical records requests, and deferrals to extend or cancel.", "Use /rcm-ar-followup for the aged accounts, check status with /rcm-claim-status and warn about deadlines with /rcm-timely-filing-watch."].join("\n"),
    context: [], skills: ["rcm-ar-followup", "rcm-claim-status", "rcm-timely-filing-watch"],
    triggers: [{ id: "seed-dp", type: "time", freq: "weekly", day: "weekdays", dom: "1", month: 0, date: "", at: { h: 8, m: 0, ap: "AM" } }],
    rule: null, chats: [],
  },
  {
    id: "claim-status", name: "Claim Status Agent", init: "CS", icon: "claim-status", fromTemplate: "claim-status",
    description: "Checks where submitted claims stand and recommends the next action.",
    instructions: ["Check the status of submitted claims. Never send, post or appeal on your own. Leave every result for review.", "Look up each claim with /rcm-claim-status and say how fresh the answer is.", "If a payer response is hard to read, break it down with /x12-edi-handling.", "Recommend one next action per claim: wait, resubmit, appeal, call the payer or fix the data."].join("\n"),
    context: ["Payer portal guides", "Claim status code reference"], skills: ["rcm-claim-status", "x12-edi-handling"],
    triggers: [{ id: "seed-cs", type: "time", freq: "weekly", day: "weekdays", dom: "1", month: 0, date: "", at: { h: 7, m: 0, ap: "AM" } }],
    rule: null, chats: [],
  },
  {
    id: "prior-auth", name: "Prior Authorization Agent", init: "PA", icon: "prior-auth", fromTemplate: "prior-auth",
    description: "Finds out if a service needs authorization and prepares the request.",
    instructions: ["Prepare authorization requests. Never send, post or appeal on your own. Leave every result for review.", "Decide if authorization is needed with /rcm-prior-auth and name the rule you used.", "Check coverage with /rcm-eligibility-check.", "Prepare the document checklist and draft the clinical summary from structured fields only."].join("\n"),
    context: ["Payer authorization rules", "Clinical documentation checklist"], skills: ["rcm-prior-auth", "rcm-eligibility-check"],
    triggers: [{ id: "seed-pa", type: "event", event: "assigned" }],
    rule: null, chats: [],
  },
  {
    id: "appeals", name: "Appeals Agent", init: "AA", icon: "appeals", fromTemplate: "appeals",
    description: "Drafts payer-specific appeal letters and tracks the appeal deadline.",
    instructions: ["Work denied claims as a first pass. Never send, post or appeal on your own. Leave every result for review.", "Draft the appeal with /rcm-appeal-letter and quote the payer policy for every claim you make.", "Check the deadline with /rcm-timely-filing-watch and escalate if it is under 3 days.", "Check where the claim stands with /rcm-claim-status before you draft, so you do not appeal a claim that was already paid.", "If a fact is missing, list it instead of guessing."].join("\n"),
    context: ["Payer appeal rules", "Appeals guide"], skills: ["rcm-appeal-letter", "rcm-timely-filing-watch", "rcm-claim-status"],
    triggers: [{ id: "seed-ap", type: "event", event: "denied" }],
    rule: null, chats: [],
  },
  {
    id: "underpayment", name: "Underpayment Review Agent", init: "UR", icon: "underpayment", fromTemplate: "underpayment",
    description: "Compares what was paid with the contract and flags underpayments.",
    instructions: ["Review payments against the contract. Never send, post or appeal on your own. Leave every result for review.", "Read the remittance with /rcm-eob-parse.", "Compare it with the contract using /rcm-underpayment-review.", "List underpaid claims as appeal candidates."].join("\n"),
    context: ["Contract and fee schedule"], skills: ["rcm-underpayment-review", "rcm-eob-parse"],
    triggers: [{ id: "seed-ur", type: "event", event: "payment" }],
    rule: null, chats: [],
  },
];
/* ---------- Agents menu pages: Skills, Documents, Chats (example content) ---------- */
/* The catalog: skills, connectors and plugins for the agent platform. scope: you = created by you, org = installed (P0 and P1), discover = available to add (P2) */
const sk = (name, cat, desc, agents, d, scope = "org", extra = {}) => ({ id: name, name, cat, desc, agents, d, scope, icon: FileText, ...extra });
const SK = (name, cat, pri, eff, tier, appr, desc, users, owner, metric, agents, note) => sk(name, cat, desc, agents, pri === "P0" ? 2 : pri === "P1" ? 4 : 0, pri === "P2" ? "discover" : "org", { pri, eff, tier, appr, users, owner, metric, note });
const cn = (name, cat, desc, icon, connected, d, scope = "org") => ({ id: name, name, cat, desc, icon, connected, d, scope });
const pl = (name, cat, desc, skills, connectors, d, scope = "org") => ({ id: name, name, cat, desc, skills, connectors, d, scope, icon: LayoutGrid });
const CAT_ORDER = ["Engineering patterns", "Operations", "Revenue cycle", "Healthcare integration", "Compliance and security", "Business", "Meta"];
const TIER_TEXT = { T0: "Public or non-sensitive content", T1: "Internal confidential, no patient data", T2: "Tokenized or de-identified data", T3: "PHI at runtime, tokenized by the data gateway" };
const APPR_TEXT = { A0: "No approval needed", A1: "A human reviews the output", A2: "A human approves before any external effect", A3: "Two people approve" };
const EXT = {
  skills: [
    sk("weekly-billing-review", "Revenue cycle", "Your weekly review of denied claims and the Monday update to the billing team.", "all", 14, "you"),
  SK("integration-engine-scaffold", "Engineering patterns", "P0", "M", "T1", "A3", "Use when adding or changing an interface in the Integration Engine, before writing connector code.", "Integration engineers", "Integration Engine tech lead", "Time from interface spec to first green contract test", [], ""),
  SK("temporal-workflow-patterns", "Engineering patterns", "P0", "M", "T1", "A3", "Use when writing, reviewing or debugging a Temporal workflow or activity.", "Backend and platform engineers", "Platform lead", "Share of workflow PRs with replay tests", [], ""),
  SK("service-auth-patterns", "Engineering patterns", "P1", "M", "T1", "A3", "Use when adding authentication, service-to-service auth, token handling or SMART and OAuth flows.", "Backend engineers", "Security engineering", "Auth findings per release", [], ""),
  SK("design-system-ui", "Engineering patterns", "P1", "M", "T1", "A1", "Use when building or changing user interfaces.", "Frontend engineers, designers", "Design systems lead", "Component adoption and accessibility defects", [], ""),
  SK("db-query-performance", "Engineering patterns", "P1", "S", "T1", "A3", "Use when writing or tuning SQL or ORM queries, indexes or migrations on large tables.", "Backend engineers", "Backend lead", "Slow query count", [], "Extends the existing SQLAlchemy skill"),
  SK("ci-flake-debugging", "Engineering patterns", "P1", "M", "T1", "A2", "Use when a test or pipeline fails intermittently.", "Engineers", "Developer experience lead", "Flake rate", [], "Partly overlaps the PR babysitting skill"),
  SK("incident-triage", "Operations", "P0", "M", "T2", "A2", "Use when an alert fires or an incident is declared and a first assessment is needed.", "On-call engineers, incident commanders", "SRE lead", "Time to first useful triage note", [], "Uses the incident.io connector"),
  SK("observability-queries", "Operations", "P0", "M", "T2", "A2", "Use when you need metrics, logs, traces or errors for a service.", "Engineers, SRE, RCM operations analysts", "SRE or observability lead", "Questions answered by library queries", [], "Uses aws-context; partly overlaps the claim metrics skill"),
  SK("release-safety-check", "Operations", "P1", "M", "T2", "A3", "Use when a production deploy is about to happen or has just happened.", "Engineers, release managers", "SRE or release manager", "Change failure rate", [], ""),
  SK("incident-postmortem", "Operations", "P1", "S", "T2", "A1", "Use when an incident is over and a blameless post-mortem is needed.", "SRE, incident commanders", "SRE lead", "Post-mortems published within 5 business days", [], "Extends the existing on-call post-mortem skill"),
  SK("claim-pipeline-health", "Operations", "P1", "S", "T2", "A0", "Use when claim submission, remittance or status metrics degrade.", "RCM platform engineers", "RCM platform lead", "Time to root cause", [], "Generalizes the claim submission metrics skill"),
  SK("runbook-lookup", "Operations", "P2", "S", "T1", "A2", "Use when an alert has a documented runbook.", "On-call engineers", "SRE", "Runbook coverage of alerts", [], ""),
  SK("rcm-denial-analysis", "Revenue cycle", "P0", "M", "T2", "A1", "Use when asked why claims are denied or which denials are preventable.", "RCM analysts, revenue integrity leads", "RCM analytics lead", "Share of recommendations adopted", ["coding"], ""),
  SK("rcm-appeal-letter", "Revenue cycle", "P0", "M", "T3", "A2", "Use when a denied or underpaid claim needs an appeal letter for a payer and denial reason.", "Appeals specialists, billing staff", "RCM appeals lead", "Drafts accepted with minor edits", ["medicare"], "Replaces ks-mo-appeal-letters"),
  SK("rcm-eligibility-check", "Revenue cycle", "P0", "M", "T3", "A2", "Use when coverage must be verified before a visit or claim, or after an eligibility rejection.", "Registration staff, RCM analysts", "RCM operations lead", "Checks returning a usable result", ["medicare", "eligibility"], ""),
  SK("rcm-claim-status", "Revenue cycle", "P0", "M", "T3", "A2", "Use when you need the current status of a submitted claim and the next action.", "Billers, AR team", "RCM operations lead", "Status checks resolved without follow-up", ["medicare"], ""),
  SK("rcm-eob-parse", "Revenue cycle", "P0", "L", "T3", "A1", "Use when a remittance (835, PDF or paper EOB) must become structured payment data.", "Posting team, integration engineers", "Payment posting lead", "Field accuracy and balanced totals", ["posting"], ""),
  SK("rcm-payment-posting", "Revenue cycle", "P1", "L", "T3", "A3", "Use when a parsed remittance must be matched to claims and posted.", "Posting team", "Payment posting lead with finance", "Auto-match rate", ["posting"], ""),
  SK("rcm-prior-auth", "Revenue cycle", "P1", "L", "T3", "A2", "Use when a service may need prior authorization.", "Authorization staff", "Prior auth product owner", "Turnaround time", ["eligibility"], "Overlaps the existing priced prior auth agent"),
  SK("rcm-ar-followup", "Revenue cycle", "P1", "L", "T3", "A2", "Use when working aged accounts receivable.", "AR team", "AR operations lead", "Dollars collected against a control group", [], ""),
  SK("rcm-coding-check", "Revenue cycle", "P2", "M", "T3", "A2", "Use when diagnosis or procedure codes or modifiers need a check.", "Coders", "Coding lead", "Coding denial rate", ["coding"], ""),
  SK("rcm-underpayment-review", "Revenue cycle", "P2", "M", "T3", "A1", "Use when a paid amount might differ from the contracted rate.", "Revenue integrity", "Revenue integrity lead", "Dollars recovered", [], ""),
  SK("rcm-timely-filing-watch", "Revenue cycle", "P2", "S", "T2", "A0", "Use when claims approach payer filing or appeal deadlines.", "RCM operations", "RCM operations lead", "Claims lost to timely filing", [], ""),
  SK("payer-policy-monitor", "Revenue cycle", "P2", "M", "T0", "A1", "Use when a payer policy, bulletin or fee schedule changes.", "Payer reference owners", "Payer reference owners", "Age of payer references", [], ""),
  SK("x12-edi-handling", "Healthcare integration", "P0", "M", "T3", "A2", "Use when you need to read, validate, build or troubleshoot X12 healthcare transactions.", "Integration engineers, RCM analysts", "Integration engineering lead", "Rejections diagnosed to a segment and element", ["eligibility", "posting"], ""),
  SK("fhir-resource-mapping", "Healthcare integration", "P0", "M", "T3", "A3", "Use when mapping data to FHIR resources or building and debugging FHIR APIs.", "Integration and EHR engineers", "Interoperability lead", "Mapping PRs passing the validator first time", [], ""),
  SK("hl7v2-message-handling", "Healthcare integration", "P1", "M", "T3", "A2", "Use when parsing, building or debugging HL7 v2 messages and interface mappings.", "Integration engineers", "Integration lead", "Time to diagnose interface errors", [], ""),
  SK("emr-integration-notes", "Healthcare integration", "P1", "M", "T1", "A1", "Use when integrating with a specific EMR or practice management system.", "Integration and implementation engineers", "A named owner per EMR", "Integrations with an EMR note", [], ""),
  SK("terminology-mapping", "Healthcare integration", "P2", "M", "T1", "A1", "Use when mapping between code systems (ICD-10, SNOMED CT, LOINC, RxNorm, CPT).", "Clinical informatics, engineers", "Clinical informatics", "Mapping accuracy on a reviewed sample", ["coding"], ""),
  SK("phi-deidentification", "Compliance and security", "P0", "M", "T3", "A2", "Use when data that may contain PHI must be shared, logged, prompted, analyzed or turned into examples.", "All engineers, analysts, support", "Privacy and security lead", "Recall on a labeled synthetic PHI set", [], ""),
  SK("hipaa-data-handling", "Compliance and security", "P0", "S", "T1", "A1", "Use when a task involves storing, moving, accessing or sharing patient data.", "Engineers, support, product, legal", "Compliance and privacy officer", "Answers reviewers agree with", [], ""),
  SK("synthetic-phi-generator", "Compliance and security", "P0", "M", "T0", "A0", "Use when you need realistic but fake patients, claims or messages.", "All engineers, analysts, sales engineers", "Security engineering", "Skills with synthetic eval sets", [], ""),
  SK("pentest-triage", "Compliance and security", "P1", "M", "T1", "A1", "Use when pentest, scanner or bug-bounty findings arrive.", "Security engineers", "Security engineering", "Time to triage", [], ""),
  SK("vendor-baa-check", "Compliance and security", "P1", "S", "T1", "A3", "Use when adding a vendor, connector or egress destination.", "Security, compliance", "Compliance with security", "Time to vendor decision", [], ""),
  SK("audit-evidence-collection", "Compliance and security", "P2", "M", "T2", "A0", "Use when preparing evidence for HIPAA, SOC 2 or customer audits.", "Compliance", "Compliance", "Audit preparation hours saved", [], ""),
  SK("implementation-scoping", "Business", "P1", "M", "T1", "A1", "Use when a customer or prospect needs scope, timeline and effort.", "Implementation leads, sales engineers", "Implementation lead", "Actual against scoped effort", [], "Builds on the Sales function skill"),
  SK("sow-drafting", "Business", "P1", "M", "T1", "A3", "Use when drafting an SOW from an approved scope.", "Sales, legal operations", "Legal operations with sales operations", "Legal review cycles per SOW", [], "Extends the Sales and Employment legal skills"),
  SK("pricing-quote", "Business", "P1", "M", "T1", "A3", "Use when producing a price quote or proposal.", "Sales, finance", "Sales operations with finance", "Quote turnaround and pricing errors", [], "Builds on the Sales function skill"),
  SK("roi-business-case", "Business", "P2", "M", "T1", "A1", "Use when building an ROI case for a prospect.", "Sales, finance", "Finance with sales operations", "Reviewer edits", [], ""),
  SK("skill-curator", "Meta", "P0", "M", "T1", "A3", "Use when someone proposes, edits, merges or retires a skill.", "Skill authors, the skill council", "Platform lead", "Skills passing lint first time", [], ""),
  SK("approval-request-writer", "Meta", "P0", "S", "T2", "A2", "Use when an agent needs a human to approve an action with external effect.", "All agents, approvers", "Agent platform product owner", "Approver time to decision", [], ""),
  SK("skill-eval-runner", "Meta", "P1", "M", "T1", "A1", "Use when a skill or model changes, before a release.", "Skill authors", "Platform", "Regressions caught before release", [], ""),
  SK("skill-usage-failure-report", "Meta", "P1", "M", "T2", "A0", "Use when reviewing how skills perform: use, failures and human edits.", "Platform team, skill owners", "Platform", "Failures with a logged root cause", [], ""),
  ],
  connectors: [
    cn("clearinghouse", "Revenue cycle", "Eligibility, claim status, claims and remittances over X12 (270/271, 276/277, 837, 835).", Send, true, 3),
    cn("payer-portals", "Revenue cycle", "Claim status, coverage and plan details on the payer portals.", ShieldCheck, true, 3),
    cn("analytics-warehouse", "Revenue cycle", "Read-only aggregated claims and remittance data for analysis.", LayoutGrid, true, 4),
    cn("ocr-service", "Revenue cycle", "Reads scanned paper EOBs. Images stay inside the PHI boundary.", FileText, false, 0, "discover"),
    cn("data-gateway", "Compliance and security", "Tokenized access to patient data. Re-identifies only after an approval is recorded.", ShieldCheck, true, 2),
    cn("policy-library", "Compliance and security", "Internal HIPAA and security policies for the privacy skills to cite.", FileText, true, 5),
    cn("vendor-registry", "Compliance and security", "Vendors, BAA status, subprocessors and approved egress destinations.", ListChecks, true, 5),
    cn("ticketing", "Compliance and security", "Security findings and follow-up tickets.", ClipboardCheck, false, 8),
    cn("ehr-air", "Healthcare integration", "Reads encounters, charts and patient details from the AIR EHR.", Stethoscope, true, 3),
    cn("emr-sandboxes", "Healthcare integration", "Test environments for third-party EMRs.", Stethoscope, false, 0, "discover"),
    cn("fhir-sandbox", "Healthcare integration", "A FHIR server with synthetic data for mapping and validation.", Plug, true, 6),
    cn("terminology-service", "Healthcare integration", "Licensed code system lookups (ICD-10, SNOMED CT, LOINC, RxNorm, CPT).", Search, false, 0, "discover"),
    cn("git-and-ci", "Engineering patterns", "Branches, pull requests and CI results. Work happens in branches only.", Code, true, 3),
    cn("temporal-sandbox", "Engineering patterns", "A Temporal dev server for replay and time-skipping tests.", RefreshCw, true, 6),
    cn("integration-engine-sandbox", "Engineering patterns", "Sandbox endpoints of the Integration Engine. No production credentials.", Plug, true, 6),
    cn("figma", "Engineering patterns", "Design files and design system tokens (read only).", LayoutGrid, false, 0, "discover"),
    cn("incident-io", "Operations", "Alerts, incidents and status updates.", Zap, true, 3),
    cn("aws-context", "Operations", "Cloud resources and configuration context for investigations.", Search, true, 3),
    cn("observability-stack", "Operations", "Metrics, logs, traces and errors through a PHI-safe query library.", Search, true, 4),
    cn("deploy-history", "Operations", "Deploys, config changes and rollbacks.", Clock, true, 5),
    cn("slack", "Operations", "Alerts when an agent has results ready for review.", MessageSquare, true, 6),
    cn("chattermill", "Business", "Customer feedback themes and trends.", MessageSquare, true, 7),
    cn("carta", "Business", "Cap table and equity records (restricted).", Wallet, true, 9),
    cn("price-book", "Business", "The approved price book and discount authority.", Wallet, false, 8),
    cn("approval-service", "Meta", "Creates approval requests and returns the recorded decision.", ListChecks, true, 2),
    cn("telemetry-store", "Meta", "Skill use, failures and human edits, with tokens only.", LayoutGrid, true, 2),
    cn("eval-harness", "Meta", "Runs synthetic eval sets and compares versions.", ListChecks, false, 0, "discover"),
  ],
  plugins: [
    pl("my-monday-routine", "Revenue cycle", "Your Monday review with an alert in Slack.", ["weekly-billing-review"], ["slack"], 10, "you"),
    pl("rcm-appeals-bundle", "Revenue cycle", "Find why claims are denied, check their status and draft appeals.", ["rcm-denial-analysis", "rcm-appeal-letter", "rcm-claim-status", "rcm-timely-filing-watch"], ["clearinghouse", "payer-portals", "data-gateway"], 2),
    pl("rcm-front-end-bundle", "Revenue cycle", "Verify coverage and handle prior authorization before care.", ["rcm-eligibility-check", "rcm-prior-auth", "x12-edi-handling"], ["clearinghouse", "payer-portals", "data-gateway"], 3),
    pl("rcm-payments-bundle", "Revenue cycle", "Parse remittances, post payments and chase accounts receivable.", ["rcm-eob-parse", "rcm-payment-posting", "rcm-ar-followup", "rcm-underpayment-review"], ["clearinghouse", "analytics-warehouse", "data-gateway"], 3),
    pl("integration-builder-bundle", "Healthcare integration", "Build and check integrations across X12, HL7 v2, FHIR and EMRs.", ["integration-engine-scaffold", "x12-edi-handling", "hl7v2-message-handling", "fhir-resource-mapping", "emr-integration-notes", "synthetic-phi-generator"], ["integration-engine-sandbox", "fhir-sandbox", "git-and-ci"], 4),
    pl("engineering-patterns-bundle", "Engineering patterns", "Workflow, auth, database, CI and UI patterns for engineers.", ["temporal-workflow-patterns", "service-auth-patterns", "db-query-performance", "ci-flake-debugging", "design-system-ui"], ["git-and-ci", "temporal-sandbox"], 4),
    pl("on-call-bundle", "Operations", "Triage alerts, query health, check releases and write post-mortems.", ["incident-triage", "observability-queries", "runbook-lookup", "release-safety-check", "incident-postmortem", "claim-pipeline-health"], ["incident-io", "aws-context", "observability-stack", "deploy-history", "slack"], 3),
    pl("hipaa-guardrails-bundle", "Compliance and security", "Handle patient data safely and review vendors, findings and audits.", ["phi-deidentification", "hipaa-data-handling", "vendor-baa-check", "synthetic-phi-generator", "pentest-triage"], ["data-gateway", "policy-library", "vendor-registry", "ticketing"], 2),
    pl("sales-engineering-bundle", "Business", "Scope implementations, draft SOWs, quote prices and build ROI cases.", ["implementation-scoping", "sow-drafting", "pricing-quote", "roi-business-case"], ["price-book", "chattermill"], 6),
    pl("skill-governance-bundle", "Meta", "Review, test and measure skills, and write clear approval requests.", ["skill-curator", "skill-eval-runner", "skill-usage-failure-report", "approval-request-writer"], ["approval-service", "telemetry-store", "git-and-ci"], 2),
    pl("coding-quality-bundle", "Revenue cycle", "Check codes and keep payer references current.", ["rcm-coding-check", "terminology-mapping", "payer-policy-monitor", "audit-evidence-collection"], ["terminology-service", "policy-library"], 0, "discover"),
  ],
};
const SEED_CHATS = [
  { id: "c1", name: "Why was claim 24410231 denied?", agentId: "appeals", msgs: [
    { from: "you", text: "Why was claim 24410231 denied?" },
    { from: "agent", text: "Wellmark denied all four lines under CO-16 with remark M76. The diagnosis list has R42 next to H81.22, and those two conflict (Excludes1). I drafted an appeal that removes R42 and quotes the Wellmark policy. It is waiting for your review." },
  ] },
  { id: "c2", name: "Claim status checks this week", agentId: "claim-status", msgs: [
    { from: "you", text: "How many claims did you check this week?" },
    { from: "agent", text: "I checked 12 claims on the payer portals. 8 are ready for your review and the rest are still running." },
  ] },
  { id: "c3", name: "Payments below the contract", agentId: "underpayment", msgs: [
    { from: "you", text: "Which payments came in below the contract rate?" },
    { from: "agent", text: "Two remittances from last week were short by the same $40 against the contract rate. I listed both as appeal candidates for your review." },
  ] },
];
const CHAT_REPLY = "Got it. I will look into that and come back with what I find.";

const AGENT_ICONS = { "daily-planning": ListChecks, "claim-status": Search, "prior-auth": ClipboardCheck, appeals: FilePlus, underpayment: ListChecks };
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "AG";
const toAssignee = (a) => ({ id: a.id, name: a.name, init: a.init, color: "agent", kind: "agent" });
const GROUP_BY_KEY = Object.fromEntries(GROUPS.map((g) => [g.key, g]));
const REVIEWER = "Lena Rowe";
const WORK_LABEL = { working: "Agent working", ready: "Ready for review" };
const PROPOSAL_TITLE = { "Portal check": "Proposed action", "Denial fix": "Suggested fix", "Secondary claim draft": "Draft secondary claim", "Posting suggestion": "Suggested posting", "Claim status check": "Next action", "Prior auth check": "Proposed request", "Appeal letter": "Draft appeal", "Underpayment review": "Suggested dispute", "Daily plan": "Plan for today", "Submit claim": "Next step", "Resubmit claim": "Next step", "Work denial": "Suggested fix", "Correct claim": "Suggested correction", "Post payment": "Suggested posting", "Write off or push balance": "Suggested move", "Defer claim": "Suggested deferral", "Mark Updated in EHR": "Next step" };
const AGENT_WORK = { "claim-status": "Claim status check", "prior-auth": "Prior auth check", appeals: "Appeal letter", underpayment: "Underpayment review", "daily-planning": "Daily plan" }; /* what each default agent does for a claim */
const isCode = (x) => /^[A-Z]{1,2}\d+$/.test(x);

/* Assumed mapping from a claim to the agent's four ways of working. Replace with the real rules. */
function workType(c) {
  const chips = GROUP_BY_KEY[c.group].chips.flat().join(" ");
  if (/Coordination of Benefits/i.test(chips)) return "Secondary claim draft";
  if (c.status === "Payment Posting") return "Posting suggestion";
  if (["Full Denials", "Partial Denials", "Rejections"].includes(c.status)) return "Denial fix";
  return "Portal check";
}
function buildResult(c, type) {
  const flat = GROUP_BY_KEY[c.group].chips.flat();
  const codes = flat.filter(isCode).join(", ") || "none listed";
  const reason = flat.find((x, i) => i > 0 && !isCode(x) && x !== EOB) || "see the remittance";
  const balance = money(c.amount * 0.2);
  if (type === "Claim status check") return {
    finding: `${c.payer} received claim ${c.id} and it is still pending. No denial and no request for information is on file.`,
    proposal: "Check again in 3 days. If it is still pending after 30 days, call the payer.",
    sources: ["Payer portal guides", "Claim status code reference"],
  };
  if (type === "Prior auth check") return {
    finding: `The service on claim ${c.id} needs prior authorization from ${c.payer}. No authorization number is on file.`,
    proposal: `Submit a prior authorization request for the visit on ${c.dos}. Attach the order and the clinical summary.`,
    sources: ["Payer authorization rules", "Clinical documentation checklist"],
  };
  if (type === "Appeal letter") return {
    finding: `Denial reason: ${reason}. Codes: ${codes}. The appeal window is still open.`,
    proposal: `Appeal to ${c.payer}. Quote the policy for "${reason}", attach the records and ask for reconsideration before the filing limit.`,
    sources: ["Payer appeal rules", "Appeals guide"],
  };
  if (type === "Underpayment review") return {
    finding: `${c.payer} paid ${money(c.amount * 0.8)} on claim ${c.id}. The contract allows ${money(c.amount)}, so ${balance} is unpaid.`,
    proposal: `Dispute the underpayment of ${balance}. Cite the contract rate and attach the remittance.`,
    sources: ["Contract and fee schedule"],
  };
  if (type === "Submit claim") return {
    finding: `The EHR import built claim ${c.id} and it failed a check. The issue is fixed, so the claim is ready to send.`,
    proposal: `Submit claim ${c.id} from the claim page, or in bulk from the claims list with today's other fixed claims.`,
    sources: ["Claim history"],
  };
  if (type === "Resubmit claim") return {
    finding: `${c.payer} rejected claim ${c.id}. The cause of the rejection is fixed on the claim.`,
    proposal: `Resubmit claim ${c.id}. It can go out in bulk with today's other resubmissions.`,
    sources: ["Claim history"],
  };
  if (type === "Work denial") return {
    finding: `${c.payer} denied claim ${c.id}: ${reason}. ${c.patient}'s other claims may have the same cause.`,
    proposal: `Open all of ${c.patient}'s claims, fix the cause on each one, then resubmit.`,
    sources: ["Remittance", "Claim history"],
  };
  if (type === "Correct claim") return {
    finding: `${c.payer} processed claim ${c.id} but denied part of it: ${reason}. It needs a corrected claim, not a new one.`,
    proposal: `Set claim frequency code 7 (corrected claim) in the submission settings, then resubmit claim ${c.id}.`,
    sources: ["Remittance"],
  };
  if (type === "Post payment") return {
    finding: `A payment for claim ${c.id} came in that the posting engine could not post on its own. It needs manual payment lines.`,
    proposal: `Build the payment lines for claim ${c.id} in the posting tool, then click Post Remittance.`,
    sources: ["Remittance"],
  };
  if (type === "Write off or push balance") return {
    finding: `Claim ${c.id} still has ${balance} after ${c.payer} paid.`,
    proposal: `Push ${balance} to patient responsibility, or to the next payer if there is secondary coverage. Write it off if it cannot be collected.`,
    sources: ["Remittance", "Patient coverage"],
  };
  if (type === "Defer claim") return {
    finding: `Claim ${c.id} is waiting on ${c.payer} (${c.status}). There is nothing to do on it today.`,
    proposal: `Defer claim ${c.id} with the reason Resubmitted and an expiry date, so it leaves today's list until the payer answers.`,
    sources: ["Claim history"],
  };
  if (type === "Mark Updated in EHR") return {
    finding: `Claim ${c.id} has a submission error. This site works in an outside EHR, so the fix has to be made there.`,
    proposal: `Fix the issue in the EHR, then defer claim ${c.id} with the reason Updated in EHR. AIR re-imports the encounter and usually resubmits it on its own.`,
    sources: ["Submission error report"],
  };
  if (type === "Daily plan") return {
    finding: `Claim ${c.id} is one of the oldest on your list. It has been in ${c.status} for ${c.days} days.`,
    proposal: `Work claim ${c.id} early today. It is worth ${money(c.amount)} and the deadline gets closer each day.`,
    sources: ["Aging report"],
  };
  if (type === "Secondary claim draft") return {
    finding: `Medicare paid as primary. The patient has Medicaid as secondary, so the remaining balance of ${balance} can go to Medicaid.`,
    proposal: `Secondary claim to NORTHGATE MEDICAID. Billed amount ${balance}. Attach the Medicare remittance. Date of service ${c.dos}.`,
    sources: ["Medicaid secondary claims SOP", "Medicare contract"],
  };
  if (type === "Denial fix") return {
    finding: `Denial reason: ${reason}. Codes: ${codes}.`,
    proposal: `Correct the claim for "${reason}" and resubmit. If the denial stands, appeal using the appeals guide.`,
    sources: ["Medicare payer policies", "Appeals guide"],
  };
  if (type === "Posting suggestion") return {
    finding: `A payment of ${money(c.amount)} matches claim ${c.id} by amount and date.`,
    proposal: `Post ${money(c.amount)} to claim ${c.id}. Write off the contractual adjustment. Patient balance after posting: $0.00.`,
    sources: ["Medicare contract"],
  };
  return {
    finding: `The Medicare portal lists claim ${c.id} as received and on hold. The hold clears six weeks after the date of service (${c.dos}).`,
    proposal: "Check the portal again in 3 days. No change to the claim is needed.",
    sources: ["Medicare portal guide", "Medicare payer policies"],
  };
}
const DAILY_TYPE = { "Unsubmitted": "Submit claim", "Rejections": "Resubmit claim", "Full Denials": "Work denial", "Partial Denials": "Correct claim", "Payment Posting": "Post payment", "Unresolved Balances": "Write off or push balance", "Submission Errors": "Mark Updated in EHR", "Decision Pending": "Defer claim", "Decision Inconclusive": "Defer claim", "Packet Pending": "Defer claim" }; /* the biller's next step for a claim in each status */
const newWork = (c, agentId, readyAt) => ({ agentId, type: agentId === "daily-planning" ? DAILY_TYPE[c.status] || "Defer claim" : AGENT_WORK[agentId] || workType(c), state: "working", readyAt, finding: "", proposal: "", sources: [], edited: false, reviewer: null, reviewedAt: null, chat: [] });

/* Assigns claims to a person, a queue or an agent. Assigning to an agent starts a piece of work on each claim. */
function doAssign(claims, ids, assigneeId, o = {}) {
  const { auto = false, agentIds = [], now = Date.now(), instant = 0, backdate = false, reason = "Assigned by a person", owner = null } = o;
  const toAgent = !!assigneeId && agentIds.includes(assigneeId);
  const events = []; let k = 0;
  const next = claims.map((c) => {
    if (!ids.includes(c.id)) return c;
    let work = null;
    if (toAgent) {
      const i = k++;
      work = newWork(c, assigneeId, i < instant ? 0 : now + 3000 + (i - instant) * 1200);
      const t0 = backdate ? now - (90 + i * 47) * 1000 : now;
      events.push({ id: c.id + "-a-" + t0, agentId: assigneeId, claimId: c.id, t: t0, text: reason });
      events.push({ id: c.id + "-s-" + t0, agentId: assigneeId, claimId: c.id, t: t0 + 1000, text: "Started " + work.type.toLowerCase() });
    }
    return { ...c, assignee: assigneeId, auto: toAgent ? auto : false, work, owner: toAgent ? owner : null }; /* owner: the person who handed the claim to an agent, so it stays in their My Claims */
  });
  return { claims: next, events };
}
/* Moves work from "Agent working" to "Ready for review" once its time is up. */
function advance(claims, now, backdate = false, paused = null) {
  const events = []; let n = 0, changed = false;
  const next = claims.map((c) => {
    const w = c.work;
    if (!w || w.state !== "working" || w.readyAt > now || (paused && paused.has(w.agentId))) return c;
    changed = true;
    const t = backdate && w.readyAt === 0 ? now - (60 + n * 47) * 1000 : now; n++;
    events.push({ id: c.id + "-r-" + t, agentId: w.agentId, claimId: c.id, t, text: "Finished " + w.type.toLowerCase() + ". Ready for review." });
    return { ...c, work: { ...w, state: "ready", ...buildResult(c, w.type) } };
  });
  return { claims: changed ? next : claims, events, changed };
}
function seedState() {
  const now = Date.now();
  let claims = makeClaims(), events = [];
  const agentIds = SEED_AGENTS.map((x) => x.id);
  const plan = [
    { id: "claim-status", n: 12, instant: 8, reason: "Assigned when the claim was submitted", rank: () => 0, pick: (c) => c.status === "Decision Pending" },
    { id: "appeals", n: 12, instant: 8, reason: "Assigned when the claim was denied", rank: (c) => (c.status === "Full Denials" ? 0 : 1), pick: (c) => c.status === "Full Denials" || c.status === "Partial Denials" },
    { id: "underpayment", n: 9, instant: 6, reason: "Assigned when a payment arrived", rank: () => 0, pick: (c) => c.status === "Payment Posting" },
    { id: "daily-planning", n: 10, instant: 8, reason: "Assigned for the morning plan", rank: (c) => -c.days, pick: () => true, spread: 2 },
  ];
  plan.forEach((w) => {
    const per = {}, sorted = claims.filter((c) => !c.work && c.assignee !== ME && w.pick(c)).sort((x, y) => w.rank(x) - w.rank(y));
    let chosen = sorted.slice(0, w.n);
    if (w.spread) { /* oldest first, one claim from each status, then a second round */
      sorted.forEach((c) => (per[c.status] = per[c.status] || []).push(c));
      const order = Object.keys(per).sort((x, y) => w.rank(per[x][0]) - w.rank(per[y][0]));
      chosen = [];
      for (let k = 0; k < w.spread && chosen.length < w.n; k++) order.forEach((s) => { if (chosen.length < w.n && per[s][k]) chosen.push(per[s][k]); });
    }
    const pick = chosen.map((c) => c.id);
    const r = doAssign(claims, pick, w.id, { auto: true, agentIds, now, instant: w.instant, backdate: true, reason: w.reason });
    const r2 = advance(r.claims, now, true);
    claims = r2.claims; events = [...r2.events, ...r.events, ...events];
  });
  return { claims, activity: events.sort((x, y) => y.t - x.t) };
}

/* ---------- Hub numbers: all read from the live claims and activity ---------- */
const MIN_PER_RESULT = 6; /* assumption: minutes saved per approved result */
function agentStats(a, claims) {
  const work = claims.filter((c) => c.work && c.work.agentId === a.id);
  return { worked: work.length, working: work.filter((c) => c.work.state === "working").length, ready: work.filter((c) => c.work.state === "ready").length, approved: work.filter((c) => c.work.state === "approved").length };
}
/* Running: auto-assign is on or it has worked a claim. Draft: neither yet. Paused: you paused it. */
const SCHEDULE = "weekdays at 6:00 AM"; /* in the prototype every agent runs on this schedule */
function agentStatus(a, claims) {
  if (a.paused) return "Paused";
  const n = agentStats(a, claims);
  if (n.working > 0) return "Running";
  return (a.rule && a.rule.on) || n.worked > 0 || (a.triggers && a.triggers.length > 0) ? "Waiting on schedule" : "Draft";
}
const agoText = (t) => { const sec = Math.max(0, Math.round((Date.now() - t) / 1000)); if (sec < 60) return "just now"; const m = Math.round(sec / 60); if (m < 60) return m + " min ago"; const h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago"); const d = Math.round(h / 24); return d + (d === 1 ? " day ago" : " days ago"); };
/* Athelas templates live in athelasTemplates() below */

/* ---------- Agent builder: turns a plain description into a draft. Fake, keyword based. ---------- */
const BASE_LINE = "Work claims as a first pass. Never send, post or appeal on your own. Leave every result for review.";
const UNSURE_LINE = "If you are unsure, return the claim with a short reason.";
function draftFrom(text, taken, prev) {
  const t = text.toLowerCase();
  const d = prev ? { ...prev, context: [...prev.context] } : { name: "", description: "", instructions: "", context: [], rule: null };
  const lines = d.instructions ? d.instructions.split("\n").filter((l) => l !== UNSURE_LINE) : [BASE_LINE];
  let ins = 0, docs = 0, kind = null;
  const add = (l) => { if (!lines.includes(l)) { lines.push(l); ins++; } };
  const doc = (x) => { if (!d.context.includes(x)) { d.context.push(x); docs++; } };
  if (/medicare/.test(t)) { add("If a claim is stuck in recon, check the Medicare portal and report what it shows."); doc("Medicare payer policies"); doc("Medicare portal guide"); kind = kind || "Medicare"; if (!d.rule) d.rule = { payer: "Medicare", on: false }; }
  if (/denial|denied|reject|appeal/.test(t)) { add("If it is a denial, suggest how to fix it and name the policy or contract term you used."); doc("Payer policies"); doc("Appeals guide"); kind = kind || "Denials"; }
  if (/medicaid|secondary|cob|coordination/.test(t)) { add("If it needs COB, draft the secondary claim for review."); doc("Secondary claims SOP"); kind = kind || "Secondary Claims"; if (/medicaid/.test(t) && !d.rule) d.rule = { payer: "Medicaid", on: false }; }
  if (/post|payment|remit/.test(t)) { add("If it needs posting, suggest a posting."); doc("Contract and fee schedule"); kind = kind || "Posting"; }
  if (/coding|diagnos|icd|cpt|modifier/.test(t)) { add("Check the diagnosis and procedure codes and suggest the corrected codes and pointers."); doc("ICD-10 coding guidelines"); doc("CPT coding guidelines"); kind = kind || "Coding"; }
  if (/eligib|coverage/.test(t)) { add("Check coverage on the payer portal and confirm the plan was active on the date of service."); doc("Payer portal guides"); doc("Eligibility checklist"); kind = kind || "Eligibility"; }
  if (/follow-?up|status/.test(t)) { add("Check the claim status and set the next follow-up date."); doc("Payer portal guides"); kind = kind || "Follow-up"; }
  if (/portal/.test(t)) add("Check the payer portal first and report what it shows.");
  if (/review/.test(t)) add("Send every result to the reviewer. Never act on your own.");
  const only = t.match(/only (?:work )?(medicare|medicaid)/);
  if (only) d.rule = { payer: only[1] === "medicare" ? "Medicare" : "Medicaid", on: d.rule ? d.rule.on : false };
  lines.push(UNSURE_LINE);
  d.instructions = lines.join("\n");
  if (!prev) {
    const base = kind ? kind + " Agent" : "New Agent";
    let name = base, n = 2; while (taken.includes(name)) name = base + " " + n++;
    d.name = name;
    const one = text.trim().replace(/^./, (c) => c.toUpperCase());
    d.description = one.length > 90 ? one.slice(0, 87) + "..." : one;
  }
  const parts = [];
  if (ins) parts.push(ins + (ins === 1 ? " instruction" : " instructions"));
  if (docs) parts.push(docs + (docs === 1 ? " context document" : " context documents"));
  const ruleNote = d.rule && !(prev && prev.rule) ? " I also added an auto-assign rule for " + d.rule.payer + " claims. It stays off until you turn it on." : "";
  const reply = prev
    ? (parts.length || ruleNote ? "Updated the draft: added " + (parts.join(" and ") || "a rule") + "." + ruleNote : "I did not find anything new to add. Tell me more about what the agent should do.")
    : "Here is a first draft called " + d.name + ". " + (parts.length ? "I added " + parts.join(" and ") + "." : "I did not find specifics yet.") + ruleNote + " Change anything below, then create the agent.";
  return { draft: d, reply };
}
const rel = (t) => {
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 10) return "Just now";
  if (s < 60) return s + " sec ago";
  if (s < 3600) return Math.round(s / 60) + " min ago";
  return new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const mdy = (d) => String(d.getMonth() + 1).padStart(2, "0") + "/" + String(d.getDate()).padStart(2, "0") + "/" + d.getFullYear();

function makeClaims() {
  let seed = 7;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const out = [];
  GROUPS.forEach((g, gi) => {
    let id = 25290000 - gi * 600000;
    const n = Math.min(8, parseInt(g.count.replace(/,/g, ""), 10));
    for (let i = 0; i < n; i++) {
      id -= 300 + Math.floor(rnd() * 4000);
      const dos = new Date(TODAY); dos.setDate(dos.getDate() - (5 + i * 2 + Math.floor(rnd() * 3)));
      const r = rnd();
      out.push({
        id: String(id), group: g.key, status: g.status, days: 1 + Math.floor(rnd() * 33), stage: "Payer 1",
        patient: pick(FN) + " " + pick(LN), provider: pick(PROVIDERS), dos: mdy(dos), payer: i === 0 && ["g6", "g25", "g28"].includes(g.key) ? "MEDICARE PART B" : g.payer || pick(PAYERS),
        amount: Math.round((200 + rnd() * 3800) * 100) / 100,
        assignee: i < (gi === 0 ? 6 : MY_PER_GROUP) && g.status !== "Full Denials" ? ME : r < 0.28 ? null : AGENTS[Math.floor(rnd() * 7)].id,
      });
    }
  });
  return [...TOP5_CLAIMS, ...out];
}

const TABS = [
  { k: "all", label: "All Claims" },
  { k: "workable", label: "Workable Claims", count: "19,218" },
  { k: "mine", label: "My Claims" },
  { divider: true },
  { k: "under", label: "Underpayments" },
];

/* [key, label, width] */
const COLS = [
  ["id", "ID", 110], ["status", "Status", 250], ["tis", "Time in status", 120], ["stage", "Stage", 120],
  ["patient", "Patient", 180], ["provider", "Provider", 160], ["dos", "Date of Service", 140], ["ins", "Insurances", 200],
];
const SKEL = [[70, 90, 40, 70, 110, 90, 70, 120], [60, 100, 36, 70, 130, 80, 70, 110], [76, 84, 44, 70, 100, 100, 70, 130], [64, 96, 40, 70, 120, 90, 70, 100], [72, 88, 38, 70, 110, 84, 70, 120], [58, 104, 42, 70, 124, 96, 70, 108], [74, 92, 40, 70, 104, 88, 70, 126], [66, 98, 44, 70, 116, 92, 70, 112]];
const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ---------- My Claims: summary and a two-step suggested action path for every claim (fake content) ---------- */
const PRACTICE = "Northgate Therapy Group";
const longDate = (d) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const parseMDY = (x) => { const [m, d, y] = x.split("/").map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const tcase = (x) => x.toLowerCase().replace(/\b[a-z]/g, (m) => m.toUpperCase()).replace(/ (Of|And|The) /g, (m) => m.toLowerCase());
const hashId = (id) => [...String(id)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
const LINE_SETS = [["97110", "97112", "97140", "97530"], ["97110", "97112", "97530"], ["97110", "97140"], ["97530"], ["97110", "97112", "97140"]];
const NUMW = ["zero", "one", "two", "three", "four", "five"];

/* The five claims at the top of My Claims follow the design: a denied claim, fix the diagnoses, then resubmit. */
const TOP_PAYER = "WELLMARK BLUE CROSS BLUE SHIELD OF IOWA";
const TOP5 = [
  ["24410231", "Dalia M Okoro", "Noel Tanaka", "10/27/2026", 3, 274.0, 0, 0],
  ["24398876", "Tobias R Lindqvist", "Ruth Calloway", "10/26/2026", 4, 262.0, 0, 1],
  ["24377012", "Imani S Castellano", "Ibrahim Sayed", "10/23/2026", 6, 281.0, 1, 2],
  ["24352694", "Callum J Ashworth", "Petra Lindholm", "10/22/2026", 7, 268.0, 0, 3],
  ["24331507", "Greta P Duarte", "Gavin Ortiz", "10/20/2026", 9, 275.0, 1, 4],
];
const TOP5_CLAIMS = TOP5.map(([id, patient, provider, dos, days, amount, lineSet, variant]) => ({
  id, group: "g17", status: "Full Denials", days, stage: "Payer 1", patient, provider, dos, payer: TOP_PAYER, amount,
  assignee: ME, lines: LINE_SETS[lineSet], variant, top: true,
}));

function claimBrief(c) {
  const g = GROUP_BY_KEY[c.group], h = hashId(c.id);
  const lines = c.lines || LINE_SETS[h % LINE_SETS.length];
  const n = lines.length, nw = NUMW[n], ln = n === 1 ? "line" : "lines";
  const reason = g.chips.flat().slice(g.payer ? 1 : 0).filter((x) => !isCode(x)).join(" / ").toLowerCase();
  const payer = tcase(c.payer), short = payer.split(" ")[0];
  const dos = parseMDY(c.dos), amt = money(c.amount);
  const sentD = longDate(addDays(dos, 2)), remitD = longDate(addDays(dos, c.top ? 15 : 12 + (h % 5)));
  const lineTxt = n > 1 ? lines.slice(0, -1).join(", ") + ", and " + lines[n - 1] : lines[0];
  const billed = PRACTICE + " billed " + payer + " " + amt + " for " + nw + " therapy " + ln + " (" + lineTxt + ") on " + longDate(dos) + ". ";
  const claimLink = { link: "The initial claim went out on " + sentD };
  const remitLink = { link: short + "'s remittance dated " + remitD };
  const st = c.status;
  const pointers = (from) => lines.slice(0, 2).map((l) => ["Procedure " + l, from, "Pointer 1"]);
  const resubmit = (from) => ({ title: "Resubmit to " + payer, body: ["Resubmit the corrected claim to ", { bold: payer }, ". It goes out with all " + n + " " + ln + " and nothing else changes."], chips: [["Claim: Status", from, "Resubmitted"]] });
  const A = (title, body, chips) => ({ title, body, chips });
  const out = (stand, next, a1, a2) => ({ stand, next, actions: [a1, a2] });

  if (st === "Full Denials" && /diagnosis/.test(reason)) {
    const V = [
      ["Remove Diagnoses", " Excludes1 conflict between H81.22 and R42 explains the CO-16/M76 diagnosis denial. The chart documents left peripheral vestibular hypofunction (H81.22), and R42 is an integral symptom, so remove R42 and keep H81.22 as the sole diagnosis. All " + nw + " " + ln + " point only to pointer 1.", ["Claim", "H81.22, R42", "H81.22"]],
      ["Remove Diagnoses", " M54.6 is a symptom code integral to the documented thoracic strain, and it triggers the CO-16/M76 denial. Remove M54.6 and report S29.012A alone, with all " + nw + " " + ln + " pointing to pointer 1.", ["Claim", "M54.6, S29.012A", "S29.012A"]],
      ["Update Diagnoses", " R27.0 and R26.89 cannot coexist (Excludes1), and the note documents gait abnormality rather than ataxia. Remove R27.0 and keep R26.89 as the lead diagnosis. Every line points to pointer 1.", ["Claim", "R27.0, R26.89", "R26.89"]],
      ["Update Diagnoses", " M79.629 is redundant with the more specific left-sided M79.622 and contradicts it. Lead with M79.622 (left upper arm pain, laterality documented in the chart) and remove M79.629. Each line then points to pointer 1.", ["Claim", "M79.629, M79.622", "M79.622"]],
      ["Update Diagnoses", " S93.401A uses the initial-encounter character, but this is a later visit of therapy for a right ankle sprain. Change it to S93.401D and remove the history code Z87.39. Each line points to pointer 1.", ["Claim", "S93.401A, Z87.39", "S93.401D"]],
    ][c.variant != null ? c.variant : h % 5];
    return out(
      ["This claim was fully denied. " + billed, claimLink, ", and ", remitLink, " denied all " + amt + " under CO-16 with remark M76: the diagnosis codes were missing, incomplete, or invalid. Nothing has been paid."],
      ["Review the diagnosis codes on all " + nw + " " + ln + ". CO-16 with remark M76 means the payer rejected the claim specifically because the diagnosis information was missing or invalid, not a coverage issue. Correct the diagnosis codes to ensure they are complete and valid for each billed procedure, then resubmit to " + payer + "."],
      A(V[0], [{ bold: V[0] + ":" }, V[1]], [V[2], ...pointers("Pointers 1,2")]), resubmit("Full Denial"));
  }
  if (st === "Full Denials") {
    const [t1, body1, chip1] = /prior auth/.test(reason)
      ? ["Request Retro Authorization", "Request a retro-authorization from " + payer + " and attach the number to the claim.", ["Claim: Authorization", "none", "PA-" + c.id.slice(-5)]]
      : /documentation/.test(reason)
        ? ["Attach Documentation", "Attach the signed progress notes and set the documentation flag on the claim.", ["Claim: Attachments", "none", "Progress notes (2 pages)"]]
        : ["Correct Claim", "Correct what the payer flagged on the claim.", ["Claim: Status", "Denied", "Corrected"]];
    return out(
      ["This claim was fully denied. " + billed, claimLink, ", and ", remitLink, " denied all " + amt + ". Nothing has been paid."],
      ["Work the denial reason on all " + nw + " " + ln + ", then resubmit to " + payer + ". Check back in about 14 days for the new remittance."],
      A(t1, [{ bold: t1 + ":" }, " " + body1], [chip1]), resubmit("Full Denial"));
  }
  if (st === "Partial Denials") {
    const open = money(c.amount * 0.4);
    return out(
      ["This claim was paid in part. " + billed, claimLink, ", and ", remitLink, " paid part of it and applied a contractual adjustment (CO-45). " + open + " remains open."],
      ["Write off the contractual adjustment. No appeal is needed."],
      A("Write Off Adjustment", [{ bold: "Write Off Adjustment:" }, " Write off " + open + " as a contractual adjustment."], [["Claim: Open balance", open, "$0.00"]]),
      A("Close Claim", [{ bold: "Close Claim:" }, " Close the claim with a zero balance."], [["Claim: Status", "Partial Denial", "Closed"]]));
  }
  if (st === "Rejections") {
    return out(
      ["This claim was rejected. " + billed, claimLink, ", and ", { link: short + "'s acknowledgement dated " + remitD }, " rejected it before adjudication for invalid information. Nothing has been paid."],
      ["Correct the subscriber details (ID, date of birth and name spelling) and resubmit to " + payer + ". A rejection is not a denial, so the timely filing clock keeps running."],
      A("Correct Subscriber Details", [{ bold: "Correct Subscriber Details:" }, " Update the subscriber ID to match the card on file and the date of birth to match the registration."], [["Claim: Subscriber ID", "W84201", "W84210"], ["Claim: Date of birth", "03/14/1961", "03/14/1951"]]),
      resubmit("Rejected"));
  }
  if (st === "Decision Pending") {
    return out(
      [billed, claimLink, ". The payer has not posted a decision, and the EOB is expected by mail. Nothing has been paid."],
      ["Upload the EOB when it arrives. If it is late, call " + payer + " for the status."],
      A("Set Follow-up", [{ bold: "Set Follow-up:" }, " Set a follow-up for five business days from today so the claim is checked again."], [["Follow-up", "none", mdy(addDays(TODAY, 7))]]),
      A("Request EOB by Email", [{ bold: "Request EOB by Email:" }, " Ask for the EOB by email so the decision can be posted without waiting on mail."], [["Claim: EOB request", "none", "Requested by email"]]));
  }
  if (st === "Payment Posting") {
    return out(
      ["A payment of " + amt + " for this claim arrived on ", { link: "the remittance dated " + remitD }, ". The deposit has not been verified, so nothing is posted yet."],
      ["Verify the deposit against the remittance, then post the payment."],
      A("Verify Deposit", [{ bold: "Verify Deposit:" }, " Confirm the deposit with the bank or the lockbox report."], [["Deposit", "Not verified", "Verified"]]),
      A("Post Payment", [{ bold: "Post Payment:" }, " Post " + amt + " to the claim and close it with a zero balance."], [["Claim: Posted", "$0.00", amt], ["Claim: Open balance", amt, "$0.00"]]));
  }
  if (st === "Unsubmitted") {
    return out(
      ["This claim has not been sent. " + billed.replace(/ billed.*$/, "") + " billed " + payer + " " + amt + " on " + longDate(dos) + ", but the clearinghouse does not support the payer, so the claim never left the practice."],
      ["Send the claim on paper, or switch to a supported payer ID. Check the filing deadline so it is not late."],
      A("Route to Paper Billing", [{ bold: "Route to Paper Billing:" }, " Print the claim form with the attachments that are on file."], [["Claim: Submission method", "Clearinghouse", "Paper"]]),
      A("Send Claim", [{ bold: "Send Claim:" }, " Mail the claim to " + payer + "."], [["Claim: Status", "Unsubmitted", "Sent"]]));
  }
  if (st === "Unresolved Balances") {
    const bal = money(c.amount * 0.1);
    return out(
      ["After payment and adjustments this claim has an open balance of " + bal + ". ", { link: "The account history" }, " shows that no patient statement was sent."],
      ["Bill the patient, or write off the balance if it is below the practice's write-off limit."],
      A("Review Balance", [{ bold: "Review Balance:" }, " Confirm the balance is correct after the last payment and adjustment."], [["Claim: Review", "Open", "Reviewed"]]),
      A("Write Off Balance", [{ bold: "Write Off Balance:" }, " Write off " + bal + ". It is below the practice's write-off limit."], [["Claim: Open balance", bal, "$0.00"]]));
  }
  if (st === "Submission Errors") {
    return out(
      [payer + " put this claim on hold because the date of service (" + c.dos + ") is within the past six weeks. ", { link: "The hold notice" }, " has the details."],
      ["No fix is needed on the claim. Release it once six weeks have passed since the date of service."],
      A("Keep Claim on Hold", [{ bold: "Keep Claim on Hold:" }, " Keep the hold and set a reminder so the claim does not sit past the filing deadline."], [["Reminder", "none", mdy(addDays(dos, 42))]]),
      A("Release Claim", [{ bold: "Release Claim:" }, " Release the claim to " + payer + "."], [["Claim: Hold", "On hold", "Released"]]));
  }
  if (st === "Packet Pending") {
    return out(
      ["The medical record packet for this claim has not been received, so the claim cannot be sent. ", { link: "The packet request" }, " shows no reply from the provider's office."],
      ["Request the packet again and attach it to the claim as soon as it arrives."],
      A("Request Medical Record Packet", [{ bold: "Request Medical Record Packet:" }, " Send a second request to " + c.provider + "'s office and flag it as urgent."], [["Claim: Packet", "Missing", "Requested again"]]),
      A("Attach Packet and Send", [{ bold: "Attach Packet and Send:" }, " Attach the packet to the claim and send it."], [["Claim: Packet", "Requested", "Attached"], ["Claim: Status", "Packet Pending", "Sent"]]));
  }
  if (st === "Decision Inconclusive") {
    return out(
      [{ link: short + "'s remittance dated " + remitD }, " arrived without payment details, so the payment of " + amt + " cannot be matched to this claim."],
      ["Request a corrected EOB with the payment details by line. Hold posting until it arrives."],
      A("Request Corrected EOB", [{ bold: "Request Corrected EOB:" }, " Ask " + payer + " for an EOB with payment details by line."], [["EOB: Payment details", "Missing", "Corrected EOB requested"]]),
      A("Post Payment", [{ bold: "Post Payment:" }, " Post the payment once the corrected EOB arrives."], [["Claim: Posted", "$0.00", amt]]));
  }
  return out(["This claim needs attention. ", { link: "The claim detail" }, " has the details."], ["Open the claim and work it in order."],
    A("Review Claim", [{ bold: "Review Claim:" }, " Review the claim and decide the next step."], [["Claim: Status", "Open", "Reviewed"]]),
    A("Close Claim", [{ bold: "Close Claim:" }, " Close the claim."], [["Claim: Status", "Reviewed", "Closed"]]));
}


/* Icons exported from Figma (Claims file, Data Table 10836:33553). Fill follows currentColor. */
const FIG = {
  filter: "M7.33333 12C7.14444 12 6.98611 11.9361 6.85833 11.8083C6.73056 11.6806 6.66667 11.5222 6.66667 11.3333C6.66667 11.1444 6.73056 10.9861 6.85833 10.8583C6.98611 10.7306 7.14444 10.6667 7.33333 10.6667H8.66667C8.85556 10.6667 9.01389 10.7306 9.14167 10.8583C9.26944 10.9861 9.33333 11.1444 9.33333 11.3333C9.33333 11.5222 9.26944 11.6806 9.14167 11.8083C9.01389 11.9361 8.85556 12 8.66667 12H7.33333ZM4.66667 8.66667C4.47778 8.66667 4.31944 8.60278 4.19167 8.475C4.06389 8.34722 4 8.18889 4 8C4 7.81111 4.06389 7.65278 4.19167 7.525C4.31944 7.39722 4.47778 7.33333 4.66667 7.33333H11.3333C11.5222 7.33333 11.6806 7.39722 11.8083 7.525C11.9361 7.65278 12 7.81111 12 8C12 8.18889 11.9361 8.34722 11.8083 8.475C11.6806 8.60278 11.5222 8.66667 11.3333 8.66667H4.66667ZM2.66667 5.33333C2.47778 5.33333 2.31944 5.26944 2.19167 5.14167C2.06389 5.01389 2 4.85556 2 4.66667C2 4.47778 2.06389 4.31944 2.19167 4.19167C2.31944 4.06389 2.47778 4 2.66667 4H13.3333C13.5222 4 13.6806 4.06389 13.8083 4.19167C13.9361 4.31944 14 4.47778 14 4.66667C14 4.85556 13.9361 5.01389 13.8083 5.14167C13.6806 5.26944 13.5222 5.33333 13.3333 5.33333H2.66667Z",
  settings: "M7.21665 14.6667C6.91665 14.6667 6.65832 14.5667 6.44165 14.3667C6.22499 14.1667 6.09443 13.9223 6.04999 13.6334L5.89999 12.5334C5.75554 12.4778 5.61943 12.4112 5.49165 12.3334C5.36388 12.2556 5.23888 12.1723 5.11665 12.0834L4.08332 12.5167C3.80554 12.6389 3.52776 12.65 3.24999 12.55C2.97221 12.45 2.75554 12.2723 2.59999 12.0167L1.81665 10.65C1.6611 10.3945 1.61665 10.1223 1.68332 9.83337C1.74999 9.54449 1.89999 9.3056 2.13332 9.11671L3.01665 8.45004C3.00554 8.37226 2.99999 8.29726 2.99999 8.22504V7.77504C2.99999 7.70282 3.00554 7.62782 3.01665 7.55004L2.13332 6.88337C1.89999 6.69448 1.74999 6.4556 1.68332 6.16671C1.61665 5.87782 1.6611 5.6056 1.81665 5.35004L2.59999 3.98337C2.75554 3.72782 2.97221 3.55004 3.24999 3.45004C3.52776 3.35004 3.80554 3.36115 4.08332 3.48337L5.11665 3.91671C5.23888 3.82782 5.36665 3.74448 5.49999 3.66671C5.63332 3.58893 5.76665 3.52226 5.89999 3.46671L6.04999 2.36671C6.09443 2.07782 6.22499 1.83337 6.44165 1.63337C6.65832 1.43337 6.91665 1.33337 7.21665 1.33337H8.78332C9.08332 1.33337 9.34165 1.43337 9.55832 1.63337C9.77499 1.83337 9.90554 2.07782 9.94999 2.36671L10.1 3.46671C10.2444 3.52226 10.3805 3.58893 10.5083 3.66671C10.6361 3.74448 10.7611 3.82782 10.8833 3.91671L11.9167 3.48337C12.1944 3.36115 12.4722 3.35004 12.75 3.45004C13.0278 3.55004 13.2444 3.72782 13.4 3.98337L14.1833 5.35004C14.3389 5.6056 14.3833 5.87782 14.3167 6.16671C14.25 6.4556 14.1 6.69448 13.8667 6.88337L12.9833 7.55004C12.9944 7.62782 13 7.70282 13 7.77504V8.22504C13 8.29726 12.9889 8.37226 12.9667 8.45004L13.85 9.11671C14.0833 9.3056 14.2333 9.54449 14.3 9.83337C14.3667 10.1223 14.3222 10.3945 14.1667 10.65L13.3667 12.0167C13.2111 12.2723 12.9944 12.45 12.7167 12.55C12.4389 12.65 12.1611 12.6389 11.8833 12.5167L10.8833 12.0834C10.7611 12.1723 10.6333 12.2556 10.5 12.3334C10.3667 12.4112 10.2333 12.4778 10.1 12.5334L9.94999 13.6334C9.90554 13.9223 9.77499 14.1667 9.55832 14.3667C9.34165 14.5667 9.08332 14.6667 8.78332 14.6667H7.21665ZM7.33332 13.3334H8.64999L8.88332 11.5667C9.22776 11.4778 9.54721 11.3473 9.84165 11.175C10.1361 11.0028 10.4055 10.7945 10.65 10.55L12.3 11.2334L12.95 10.1L11.5167 9.01671C11.5722 8.86115 11.6111 8.69726 11.6333 8.52504C11.6555 8.35282 11.6667 8.17782 11.6667 8.00004C11.6667 7.82226 11.6555 7.64726 11.6333 7.47504C11.6111 7.30282 11.5722 7.13893 11.5167 6.98337L12.95 5.90004L12.3 4.76671L10.65 5.46671C10.4055 5.21115 10.1361 4.99726 9.84165 4.82504C9.54721 4.65282 9.22776 4.52226 8.88332 4.43337L8.66665 2.66671H7.34999L7.11665 4.43337C6.77221 4.52226 6.45276 4.65282 6.15832 4.82504C5.86388 4.99726 5.59443 5.2056 5.34999 5.45004L3.69999 4.76671L3.04999 5.90004L4.48332 6.96671C4.42776 7.13337 4.38888 7.30004 4.36665 7.46671C4.34443 7.63337 4.33332 7.81115 4.33332 8.00004C4.33332 8.17782 4.34443 8.35004 4.36665 8.51671C4.38888 8.68337 4.42776 8.85004 4.48332 9.01671L3.04999 10.1L3.69999 11.2334L5.34999 10.5334C5.59443 10.7889 5.86388 11.0028 6.15832 11.175C6.45276 11.3473 6.77221 11.4778 7.11665 11.5667L7.33332 13.3334ZM8.03332 10.3334C8.67776 10.3334 9.22776 10.1056 9.68332 9.65004C10.1389 9.19448 10.3667 8.64448 10.3667 8.00004C10.3667 7.3556 10.1389 6.8056 9.68332 6.35004C9.22776 5.89448 8.67776 5.66671 8.03332 5.66671C7.37776 5.66671 6.82499 5.89448 6.37499 6.35004C5.92499 6.8056 5.69999 7.3556 5.69999 8.00004C5.69999 8.64448 5.92499 9.19448 6.37499 9.65004C6.82499 10.1056 7.37776 10.3334 8.03332 10.3334Z",
  history: "M5.675 13.525C4.94722 13.2083 4.31111 12.7778 3.76667 12.2333C3.22222 11.6889 2.79167 11.0528 2.475 10.325C2.15833 9.59722 2 8.82222 2 8C2 7.13333 2.16667 6.32222 2.5 5.56667C2.83333 4.81111 3.3 4.16111 3.9 3.61667C4.03333 3.49444 4.19167 3.43611 4.375 3.44167C4.55833 3.44722 4.71111 3.51111 4.83333 3.63333L8.46667 7.26667C8.58889 7.38889 8.65 7.54445 8.65 7.73333C8.65 7.92222 8.58889 8.07778 8.46667 8.2C8.34444 8.32222 8.18889 8.38333 8 8.38333C7.81111 8.38333 7.65556 8.32222 7.53333 8.2L4.4 5.06667C4.06667 5.46667 3.80556 5.91389 3.61667 6.40833C3.42778 6.90278 3.33333 7.43333 3.33333 8C3.33333 9.28889 3.78889 10.3889 4.7 11.3C5.61111 12.2111 6.71111 12.6667 8 12.6667C9.28889 12.6667 10.3889 12.2111 11.3 11.3C12.2111 10.3889 12.6667 9.28889 12.6667 8C12.6667 6.81111 12.2861 5.78611 11.525 4.925C10.7639 4.06389 9.81111 3.55556 8.66667 3.4V4C8.66667 4.18889 8.60278 4.34722 8.475 4.475C8.34722 4.60278 8.18889 4.66667 8 4.66667C7.81111 4.66667 7.65278 4.60278 7.525 4.475C7.39722 4.34722 7.33333 4.18889 7.33333 4V2.66667C7.33333 2.47778 7.39722 2.31944 7.525 2.19167C7.65278 2.06389 7.81111 2 8 2C8.82222 2 9.59722 2.15833 10.325 2.475C11.0528 2.79167 11.6889 3.22222 12.2333 3.76667C12.7778 4.31111 13.2083 4.94722 13.525 5.675C13.8417 6.40278 14 7.17778 14 8C14 8.82222 13.8417 9.59722 13.525 10.325C13.2083 11.0528 12.7778 11.6889 12.2333 12.2333C11.6889 12.7778 11.0528 13.2083 10.325 13.525C9.59722 13.8417 8.82222 14 8 14C7.17778 14 6.40278 13.8417 5.675 13.525ZM4.19167 8.475C4.06389 8.34722 4 8.18889 4 8C4 7.81111 4.06389 7.65278 4.19167 7.525C4.31944 7.39722 4.47778 7.33333 4.66667 7.33333C4.85556 7.33333 5.01389 7.39722 5.14167 7.525C5.26944 7.65278 5.33333 7.81111 5.33333 8C5.33333 8.18889 5.26944 8.34722 5.14167 8.475C5.01389 8.60278 4.85556 8.66667 4.66667 8.66667C4.47778 8.66667 4.31944 8.60278 4.19167 8.475ZM7.525 11.8083C7.39722 11.6806 7.33333 11.5222 7.33333 11.3333C7.33333 11.1444 7.39722 10.9861 7.525 10.8583C7.65278 10.7306 7.81111 10.6667 8 10.6667C8.18889 10.6667 8.34722 10.7306 8.475 10.8583C8.60278 10.9861 8.66667 11.1444 8.66667 11.3333C8.66667 11.5222 8.60278 11.6806 8.475 11.8083C8.34722 11.9361 8.18889 12 8 12C7.81111 12 7.65278 11.9361 7.525 11.8083ZM10.8583 8.475C10.7306 8.34722 10.6667 8.18889 10.6667 8C10.6667 7.81111 10.7306 7.65278 10.8583 7.525C10.9861 7.39722 11.1444 7.33333 11.3333 7.33333C11.5222 7.33333 11.6806 7.39722 11.8083 7.525C11.9361 7.65278 12 7.81111 12 8C12 8.18889 11.9361 8.34722 11.8083 8.475C11.6806 8.60278 11.5222 8.66667 11.3333 8.66667C11.1444 8.66667 10.9861 8.60278 10.8583 8.475Z",
  download: "M7.99984 10.6666L4.6665 7.33329L5.59984 6.36663L7.33317 8.09996V2.66663H8.6665V8.09996L10.3998 6.36663L11.3332 7.33329L7.99984 10.6666ZM3.99984 13.3333C3.63317 13.3333 3.31928 13.2027 3.05817 12.9416C2.79706 12.6805 2.6665 12.3666 2.6665 12V9.99996H3.99984V12H11.9998V9.99996H13.3332V12C13.3332 12.3666 13.2026 12.6805 12.9415 12.9416C12.6804 13.2027 12.3665 13.3333 11.9998 13.3333H3.99984Z",
  chart: "M2.00016 14C1.81127 14 1.65294 13.9361 1.52516 13.8083C1.39738 13.6806 1.3335 13.5222 1.3335 13.3333C1.3335 13.1444 1.39738 12.9861 1.52516 12.8583C1.65294 12.7306 1.81127 12.6667 2.00016 12.6667H14.0002C14.1891 12.6667 14.3474 12.7306 14.4752 12.8583C14.6029 12.9861 14.6668 13.1444 14.6668 13.3333C14.6668 13.5222 14.6029 13.6806 14.4752 13.8083C14.3474 13.9361 14.1891 14 14.0002 14H2.00016ZM2.29183 11.7083C2.09738 11.5139 2.00016 11.2778 2.00016 11V8.33333C2.00016 8.05556 2.09738 7.81944 2.29183 7.625C2.48627 7.43056 2.72238 7.33333 3.00016 7.33333C3.27794 7.33333 3.51405 7.43056 3.7085 7.625C3.90294 7.81944 4.00016 8.05556 4.00016 8.33333V11C4.00016 11.2778 3.90294 11.5139 3.7085 11.7083C3.51405 11.9028 3.27794 12 3.00016 12C2.72238 12 2.48627 11.9028 2.29183 11.7083ZM5.62516 11.7083C5.43072 11.5139 5.3335 11.2778 5.3335 11V5C5.3335 4.72222 5.43072 4.48611 5.62516 4.29167C5.81961 4.09722 6.05572 4 6.3335 4C6.61127 4 6.84738 4.09722 7.04183 4.29167C7.23627 4.48611 7.3335 4.72222 7.3335 5V11C7.3335 11.2778 7.23627 11.5139 7.04183 11.7083C6.84738 11.9028 6.61127 12 6.3335 12C6.05572 12 5.81961 11.9028 5.62516 11.7083ZM8.9585 11.7083C8.76405 11.5139 8.66683 11.2778 8.66683 11V7C8.66683 6.72222 8.76405 6.48611 8.9585 6.29167C9.15294 6.09722 9.38905 6 9.66683 6C9.94461 6 10.1807 6.09722 10.3752 6.29167C10.5696 6.48611 10.6668 6.72222 10.6668 7V11C10.6668 11.2778 10.5696 11.5139 10.3752 11.7083C10.1807 11.9028 9.94461 12 9.66683 12C9.38905 12 9.15294 11.9028 8.9585 11.7083ZM12.2918 11.7083C12.0974 11.5139 12.0002 11.2778 12.0002 11V3C12.0002 2.72222 12.0974 2.48611 12.2918 2.29167C12.4863 2.09722 12.7224 2 13.0002 2C13.2779 2 13.5141 2.09722 13.7085 2.29167C13.9029 2.48611 14.0002 2.72222 14.0002 3V11C14.0002 11.2778 13.9029 11.5139 13.7085 11.7083C13.5141 11.9028 13.2779 12 13.0002 12C12.7224 12 12.4863 11.9028 12.2918 11.7083Z",
  add: "M8.25 9.75H4.5C4.2875 9.75 4.10938 9.67812 3.96562 9.53438C3.82187 9.39062 3.75 9.2125 3.75 9C3.75 8.7875 3.82187 8.60938 3.96562 8.46562C4.10938 8.32188 4.2875 8.25 4.5 8.25H8.25V4.5C8.25 4.2875 8.32188 4.10938 8.46562 3.96562C8.60938 3.82187 8.7875 3.75 9 3.75C9.2125 3.75 9.39062 3.82188 9.53438 3.96562C9.67812 4.10938 9.75 4.2875 9.75 4.5V8.25H13.5C13.7125 8.25 13.8906 8.32188 14.0344 8.46562C14.1781 8.60938 14.25 8.7875 14.25 9C14.25 9.2125 14.1781 9.39062 14.0344 9.53438C13.8906 9.67812 13.7125 9.75 13.5 9.75H9.75V13.5C9.75 13.7125 9.67812 13.8906 9.53438 14.0344C9.39062 14.1781 9.2125 14.25 9 14.25C8.7875 14.25 8.60938 14.1781 8.46562 14.0344C8.32188 13.8906 8.25 13.7125 8.25 13.5V9.75Z",
};
function FigIcon({ name, size = 16 }) {
  const box = name === "add" ? 18 : 16;
  return <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} fill="currentColor" aria-hidden="true"><path d={FIG[name]} /></svg>;
}

/* ---------- Assistant Emblem: Design System 3.0, node 6165:16205 (4 translucent petals) ---------- */
const PETALS = [
  { id: "orange", d: "M119.72 22.4954C92.8718 -4.3531 49.3417 -4.3531 22.4932 22.4954C-4.35537 49.344 -4.35537 92.8741 22.4932 119.723C49.3417 146.571 92.8718 146.571 119.72 119.723C146.569 92.8741 146.569 49.344 119.72 22.4954Z", p: 0 },
  { id: "green", d: "M197.502 119.723C224.351 92.8742 224.351 49.3441 197.502 22.4956C170.654 -4.353 127.123 -4.35301 100.275 22.4955C73.4264 49.3441 73.4264 92.8742 100.275 119.723C127.123 146.571 170.654 146.571 197.502 119.723Z", p: 1 },
  { id: "blue", d: "M197.502 100.277C224.351 127.126 224.351 170.656 197.502 197.504C170.654 224.353 127.123 224.353 100.275 197.504C73.4264 170.656 73.4264 127.126 100.275 100.277C127.123 73.4287 170.654 73.4287 197.502 100.277Z", p: 2 },
  { id: "purple", d: "M119.72 197.505C92.8718 224.353 49.3417 224.353 22.4932 197.505C-4.35536 170.656 -4.35537 127.126 22.4932 100.277C49.3417 73.4288 92.8718 73.4288 119.72 100.277C146.569 127.126 146.569 170.656 119.72 197.505Z", p: 3 },
];
const PETAL_GRADIENTS = [
  { id: "orange", x1: 119.72, y1: 119.723, x2: 13.3127, y2: 13.315 },
  { id: "blue", x1: 100.275, y1: 100.277, x2: 206.156, y2: 206.159 },
  { id: "green", x1: 100.275, y1: 119.723, x2: 203.564, y2: 16.4339 },
  { id: "purple", x1: 119.72, y1: 100.277, x2: 13.7059, y2: 206.292 },
];
function AgentGradient() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        {PETAL_GRADIENTS.map((g) => (
          <linearGradient key={g.id} id={"em-" + g.id} gradientUnits="userSpaceOnUse" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2}>
            <stop offset="0" style={{ stopColor: "var(--em-" + g.id + ")" }} />
            <stop offset="1" style={{ stopColor: "var(--base)", stopOpacity: 0 }} />
          </linearGradient>
        ))}
      </defs>
    </svg>
  );
}
/* The same emblem as the Active agents tile, in a single color: the identity of one agent */
let MARK_N = 0;
function AgentMark({ color = "#1132ee", size = 40 }) {
  const uid = useRef(null);
  if (!uid.current) uid.current = "mk" + ++MARK_N;
  return (
    <svg className="emblem mark" width={size} height={size} viewBox="-5 -5 230 230" aria-hidden="true">
      <defs>{PETAL_GRADIENTS.map((g) => (
        <linearGradient key={g.id} id={uid.current + g.id} gradientUnits="userSpaceOnUse" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2}>
          <stop offset="0" stopColor={color} stopOpacity="0.95" />
          <stop offset="1" stopColor={color} stopOpacity="0.05" />
        </linearGradient>
      ))}</defs>
      {PETALS.map((o) => <path key={o.id} d={o.d} opacity="0.75" fill={"url(#" + uid.current + o.id + ")"} />)}
    </svg>
  );
}
const MARK_COLORS = ["#d6336c", "#12a594", "#6d4fe0", "#2f9e44", "#f08c00", "#1132ee", "#e8590c", "#0c8599"];
const SEED_MARK = { "daily-planning": "#2f9e44", "claim-status": "#12a594", "prior-auth": "#6d4fe0", appeals: "#d6336c", underpayment: "#f08c00" };
const agentColor = (a) => a.color || SEED_MARK[a.id] || MARK_COLORS[hashId(a.id) % MARK_COLORS.length];
/* The emblem never moves or scales. Only each petal's glow rises and fades, one after another around the center. */
function AgentEmblem({ size = 20, animate = true }) {
  return (
    <svg className={"emblem" + (animate ? " live" : "")} width={size} height={size} viewBox="-5 -5 230 230" aria-hidden="true">
      {PETALS.map((o) => <path key={o.id} className="petal" d={o.d} opacity="0.7" fill={"url(#em-" + o.id + ")"} style={{ "--p": o.p }} />)}
    </svg>
  );
}
const AgentsIcon = ({ size = 16 }) => <AgentEmblem size={size} animate={false} />;

/* ---------- Patterns ---------- */

function AirLogo() {
  /* Exact vector from Design System 3.0, node 109:10852 (Brand=Air, Mono=Yes). Fill follows text color token. */
  return (
    <div className="logo" role="img" aria-label="Air">
      <svg width="66" height="40" viewBox="0 0 66 40" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" clipRule="evenodd" d="M16.8243 14.7113C16.8243 16.2469 18.0572 17.4918 19.5781 17.4918H24.1036C25.4444 17.4918 26.5314 18.5894 26.5314 19.9433C26.5314 21.2972 25.4444 22.3947 24.1036 22.3947H22.8431C16.0856 22.3947 10.6077 16.8634 10.6077 10.0401C10.6077 8.3611 11.9556 7 13.6184 7L13.716 7C15.4327 7 16.8243 8.40521 16.8243 10.1386V14.7113Z" />
        <path fillRule="evenodd" clipRule="evenodd" d="M11.1671 25.2887C11.1671 23.7531 9.93423 22.5082 8.41337 22.5082H3.8878C2.54696 22.5082 1.46 21.4106 1.46 20.0567C1.46 18.7028 2.54696 17.6053 3.8878 17.6053H5.14836C11.9058 17.6053 17.3837 23.1366 17.3837 29.9599C17.3837 31.6389 16.0358 33 14.373 33H14.2754C12.5587 33 11.1671 31.5948 11.1671 29.8614V25.2887Z" />
        <path d="M31.4064 27.8748L38.5872 12.2572H42.4538L49.6566 27.8748H45.9006L44.3761 24.3497H36.444L34.9195 27.8748H31.4064ZM37.6813 21.5162L37.5046 21.9401H43.3155L43.1387 21.5162L40.4211 15.1129L37.6813 21.5162Z" />
        <path d="M51.1678 14.6444V12.1679H54.3714V14.6444H51.1678ZM51.1678 27.8748V15.693H54.3714V27.8748H51.1678Z" />
        <path d="M56.6255 27.8748V15.693H59.8295V17.9241C60.7572 16.34 62.2155 15.4476 64.1822 15.4476C64.3145 15.4476 64.3809 15.4476 64.4914 15.4699V18.2811C64.1599 18.2365 63.8284 18.2142 63.4969 18.2142C61.9504 18.2142 60.5144 18.8389 59.8295 20.0214V27.8748H56.6255Z" />
      </svg>
    </div>
  );
}

function NavItem({ item, active, onClick }) {
  return (
    <button className={"ni" + (active ? " on" : "")} aria-current={active ? "page" : undefined} onClick={onClick}>
      {item.icon && <item.icon size={16} />}<span>{item.l}</span>
      {item.badge > 0 && <b className="nbadge" aria-label={item.badge + " ready for review"}>{item.badge}</b>}
      {item.dot && !active && <i className={"ndot " + item.dot} aria-hidden="true" />}
    </button>
  );
}

/* ---------- Skills, Documents and Chats pages ---------- */
function PageRow({ icon: I, name, desc, aside, onClick, label }) {
  const body = (<><span className="hx-tile"><I size={24} /></span><span className="hx-txt"><b className="hx-name">{name}</b><span className="hx-desc">{desc}</span></span></>);
  return (
    <div className="hx-item"><div className="hx-row">
      {onClick ? <button className="hx-main" aria-label={label} onClick={onClick}>{body}</button> : <div className="hx-main static">{body}</div>}
      {aside}
    </div></div>
  );
}
const SKILL_CATS = ["Revenue cycle", "Operations", "Engineering patterns", "Healthcare integration", "Compliance and security", "Business", "Meta"];
const slug = (t) => t.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
function ExtMenu({ label, icon: I, iconNode, children, align = "right", primary }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));
  return (
    <div className="xm" ref={ref}>
      <button className={primary ? "btn primary" : "ibtn"} aria-label={primary ? undefined : label} title={primary ? undefined : label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {primary ? <><FigIcon name="add" size={18} />{label}<ChevronDown size={14} /></> : (iconNode || <I size={18} />)}
      </button>
      {open && <div className={"xm-pop " + align} role="menu">{children(() => setOpen(false))}</div>}
    </div>
  );
}
function NewSkillDialog({ names, onCreate, onCancel }) {
  const [name, setName] = useState(""), [cat, setCat] = useState(SKILL_CATS[0]), [desc, setDesc] = useState(""), [how, setHow] = useState("");
  const id = slug(name), dup = !!id && names.includes(id);
  return (
    <Dialog form title="Create skill" confirmLabel="Create skill" confirmDisabled={!id || !desc.trim() || dup} onCancel={onCancel} onConfirm={() => onCreate({ id, name: id, cat, desc: desc.trim(), how: how.trim() })}>
      <div className="fld"><label htmlFor="sk-name">Name</label><input id="sk-name" className="bld-f" autoFocus placeholder="check-eligibility" value={name} onChange={(e) => setName(e.target.value)} /><i className={dup ? "bad" : ""}>{dup ? "A skill with this name already exists." : id ? "Saved as " + id : "Lowercase with dashes."}</i></div>
      <div className="fld"><label htmlFor="sk-cat">Category</label><div className="ds-select wide"><select id="sk-cat" value={cat} onChange={(e) => setCat(e.target.value)}>{SKILL_CATS.map((c) => <option key={c}>{c}</option>)}</select><ChevronDown size={16} /></div></div>
      <div className="fld"><label htmlFor="sk-desc">Description</label><input id="sk-desc" className="bld-f" placeholder="What the skill does and when to use it" value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
      <div className="fld"><label htmlFor="sk-how">Instructions</label><textarea id="sk-how" className="ag-ta" rows={4} placeholder="How the skill works, step by step" value={how} onChange={(e) => setHow(e.target.value)} /></div>
      <p className="sk-all"><Users size={16} />Available to all agents.</p>
    </Dialog>
  );
}
function SkillDetail({ k, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement; if (ref.current) ref.current.focus();
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); if (prev && prev.focus) prev.focus(); };
  }, []);
  const using = athelasTemplates().filter((t) => t.skills.includes(k.id)).map((t) => t.name);
  const rows = [["Use when", k.desc.replace(/^Use when /, "")], ["Category", k.cat], k.pri ? ["Priority and effort", k.pri + ", effort " + k.eff] : null, k.tier ? ["Data tier", k.tier + ": " + TIER_TEXT[k.tier]] : null, k.appr ? ["Approval", k.appr + ": " + APPR_TEXT[k.appr]] : null, k.users ? ["Used by people in", k.users] : null, k.owner ? ["Owner", k.owner] : null, k.metric ? ["Success metric", k.metric] : null, k.pri ? ["Compared with today's catalog", k.note || "New skill"] : null, ["Agents that use it", using.length ? using.join(", ") : "None yet"]].filter(Boolean);
  return (
    <div className="dlg-back" onMouseDown={onClose}>
      <div className="dlg am sd" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="sd-t" onMouseDown={(e) => e.stopPropagation()}>
        <div className="am-h"><div><h2 id="sd-t">{k.name}</h2></div><button className="ibtn" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
        <dl className="sd-l">{rows.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
      </div>
    </div>
  );
}
function SkillsPage({ agents, notify, mine, added, onAddSkill, onAddExisting, initialTab, onUseTemplate, onDescribe }) {
  const [tab, setTab] = useState(initialTab || "templates");
  const isTpl = tab === "templates";
  const [q, setQ] = useState("");
  const [cs, setCs] = useState(new Set()); /* categories picked in the filter menu */
  const [pf, setPf] = useState(new Set()); /* filter menu: priority for skills, status for connectors */
  const [shut, setShut] = useState(new Set()); /* collapsed category groups */
  const [sort, setSort] = useState("priority");
  const [creating, setCreating] = useState(false);
  const fileRef = useRef(null);
  const [open, setOpen] = useState(() => new Set()); /* which skills are expanded */
  const toggleOpen = (id) => setOpen((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const all = isTpl ? [] : tab === "skills" ? [...EXT.skills, ...mine] : EXT[tab], term = q.trim().toLowerCase();
  const isAdded = (x) => added.includes(x.id);
  const flt = (x) => (pf.size === 0 || pf.has(tab === "skills" ? x.pri || "Yours" : tab === "connectors" ? (x.connected ? "Connected" : "Not connected") : ""));
  const ok0 = (x) => (!term || x.name.toLowerCase().includes(term) || x.desc.toLowerCase().includes(term)) && flt(x);
  const ok = (x) => ok0(x) && (cs.size === 0 || cs.has(x.cat));
  const rank = (x) => ({ P0: 0, P1: 1, P2: 2 })[x.pri] ?? 3;
  const ordered = (arr) => arr.filter(ok).sort((x, y) => (sort === "name" ? x.name.localeCompare(y.name) : sort === "recent" ? x.d - y.d || x.name.localeCompare(y.name) : rank(x) - rank(y) || x.name.localeCompare(y.name)));
  const catsHere = isTpl ? TPL_CATS : [...CAT_ORDER, ...[...new Set(all.map((x) => x.cat))].filter((c) => !CAT_ORDER.includes(c))].filter((c) => all.some((x) => x.cat === c));
  const filterOpts = tab === "skills" ? ["P0", "P1", "P2"] : tab === "connectors" ? ["Connected", "Not connected"] : null;
  const pickTab = (v) => { setTab(v); setCs(new Set()); setPf(new Set()); setShut(new Set()); setOpen(new Set()); setQ(""); };
  const rankScope = (x) => (x.scope === "you" ? 0 : x.scope === "discover" && isAdded(x) ? 1 : x.scope === "org" ? 2 : 3); /* yours first, then added, your organization's, suggested */
  const sections = [["All", ordered(all).sort((x, y) => rankScope(x) - rankScope(y))]];
  const total = sections.reduce((n, sec) => n + sec[1].length, 0);
  const when = (x) => (x.scope === "you" ? (x.d === 0 ? "Today" : addDays(TODAY, -x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" })) : x.d === 0 ? "Today" : x.d + "d ago");
  const usedBy = (x) => { if (x.agents === "all" || (tab === "skills" && isAdded(x))) return "All agents"; const n = (x.agents || []).filter((id) => agents.some((a) => a.id === id)).length; return n ? n + (n === 1 ? " agent" : " agents") : "No agents yet"; };
  const names = [...EXT.skills, ...mine].map((x) => x.name);
  const upload = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = "";
    if (!f) return;
    const make = (nm, desc, how) => { let id = slug(nm) || "uploaded-skill", n = 2; const base = id; while (names.includes(id)) id = base + "-" + n++; onAddSkill({ id, name: id, cat: "Custom", desc, how }); };
    const fileBase = f.name.replace(/\.[^.]+$/, "");
    if (/\.(md|txt)$/i.test(f.name)) {
      const r = new FileReader();
      r.onload = () => {
        const t = String(r.result || ""), fm = t.match(/^---\n([\s\S]*?)\n---/);
        const get = (k) => { const m = fm && fm[1].match(new RegExp("^" + k + ":\\s*(.+)$", "m")); return m ? m[1].trim().replace(/^["']|["']$/g, "") : ""; };
        const rest = t.replace(/^---\n[\s\S]*?\n---\n?/, "");
        const first = rest.split("\n").map((l) => l.trim()).find((l) => l && !l.startsWith("#")) || "";
        make(get("name") || fileBase, (get("description") || first || "Uploaded from " + f.name + ".").slice(0, 140), rest.trim());
      };
      r.readAsText(f);
    } else make(fileBase, "Uploaded from " + f.name + ".", "");
  };
  const plusItems = isTpl ? [["Start from blank", () => onDescribe()]] : tab === "skills" ? [["Create skill", () => setCreating(true)], ["Upload a skill", () => fileRef.current && fileRef.current.click()]] : tab === "connectors" ? [["Add a custom connector", () => notify()]] : [["Create plugin", () => notify()]];
  const sub = (x) => {
    const extra = tab === "plugins" ? " Includes " + x.skills.length + (x.skills.length === 1 ? " skill" : " skills") + " and " + x.connectors.length + (x.connectors.length === 1 ? " connector." : " connectors.") : "";
    return x.desc + extra;
  };
  const src = (x) => (x.scope === "you" ? "Created by you" : x.scope === "discover" ? (isAdded(x) ? "Added from Discover" : "Suggested") : "Your organization");
  const nameCell = (x) => <span className="tl-nm"><b>{x.name}</b></span>; /* the name only: the category is already in the group */
  const tplShown = isTpl ? athelasTemplates().filter((t) => (!term || (t.name + " " + t.desc + " " + t.cat + " " + t.skills.join(" ")).toLowerCase().includes(term)) && (cs.size === 0 || cs.has(t.cat))) : [];
  const flat = sections.flatMap((sec) => sec[1]);
  const catOrder = [...CAT_ORDER, ...[...new Set(flat.map((x) => x.cat))].filter((c) => !CAT_ORDER.includes(c))];
  const cols = isTpl
    ? [{ h: "Agent", w: 300 }, { h: "Description", cls: "dt-ev" }, { h: "Access", w: 130 }, { h: "", w: 96 }]
    : [{ h: tab === "skills" ? "Skill" : tab === "connectors" ? "Connector" : "Plugin", w: 270 }, { h: "Description", cls: "dt-ev" }, { h: "Source", w: 170 }, { h: tab === "skills" ? "Used by" : tab === "connectors" ? "Status" : "Includes", w: 150 }, { h: "Updated", w: 100 }, { h: "", w: 100 }];
  const groups = isTpl
    ? TPL_CATS.filter((c) => tplShown.some((t) => t.cat === c)).map((c) => ({ key: "tpl|" + c, label: c, tint: catTint(c), rows: tplShown.filter((t) => t.cat === c).map((t) => ({ key: t.id, onClick: () => onUseTemplate(t), cells: [nameCell(t, t.cat), t.desc, <TplBadge t={t} />, <button className="btn" onClick={(e) => { e.stopPropagation(); onUseTemplate(t); }}>Use</button>] })) }))
    : catOrder.filter((c) => flat.some((x) => x.cat === c)).map((c) => ({ key: c, label: c, tint: catTint(c), rows: flat.filter((x) => x.cat === c).map((x) => { const disc = x.scope === "discover", done = isAdded(x); return { key: x.id, label: x.name, detail: tab === "skills" ? <SkillInline k={x} /> : null, cells: [
      nameCell(x, x.cat), sub(x), src(x),
      tab === "skills" ? ((!disc || done) ? usedBy(x) : "") : tab === "connectors" ? (disc ? "" : x.connected ? <span className="ext-st"><i />Connected</span> : "Not connected") : x.skills.length + " skills, " + x.connectors.length + " connectors",
      when(x),
      disc ? <button className="btn" disabled={done} onClick={(e) => { e.stopPropagation(); onAddExisting(x.id); notify(tab === "skills" ? "Added " + x.name + ". It is available to all agents." : "Added " + x.name); }}>{done ? "Added" : "Add"}</button> : tab === "connectors" && !x.connected ? <button className="btn" onClick={(e) => { e.stopPropagation(); notify(); }}>Connect</button> : x.scope === "you" ? <button className="ibtn" aria-label={"More actions for " + x.name} onClick={(e) => { e.stopPropagation(); notify(); }}><MoreHorizontal size={16} /></button> : "",
    ] }; }) }));
  const empty = isTpl ? tplShown.length === 0 : total === 0;
  return (
    <div className="hub ext tlpg">
      <DsTableHeader
        views={<DsTabs label="Agents, skills, connectors and plugins" value={tab} onChange={pickTab} tabs={[["templates", "Agents"], ["skills", "Skills"], ["connectors", "Connectors"], ["plugins", "Plugins"]]} />}
        actions={<>
          <ExtMenu label="Filter" iconNode={<FigIcon name="filter" size={16} />}>{() => (
            <div className="xm-sec">
              <b>Category</b>
              {catsHere.map((c) => <label key={c} className="xm-ck"><Cb label={c} checked={cs.has(c)} onChange={() => { const n = new Set(cs); n.has(c) ? n.delete(c) : n.add(c); setCs(n); }} />{c}</label>)}
              {filterOpts && <><b>{tab === "skills" ? "Priority" : "Status"}</b>{filterOpts.map((c) => <label key={c} className="xm-ck"><Cb label={c} checked={pf.has(c)} onChange={() => { const n = new Set(pf); n.has(c) ? n.delete(c) : n.add(c); setPf(n); }} />{c}</label>)}</>}
              {(cs.size > 0 || pf.size > 0) && <button className="link" onClick={() => { setCs(new Set()); setPf(new Set()); }}>Clear</button>}
            </div>)}
          </ExtMenu>
          {!isTpl && (
          <ExtMenu label="Sort" icon={ArrowUpDown}>{(close) => (
            <div className="xm-sec"><b>Sort by</b>
              {[["priority", "Priority"], ["name", "Name A to Z"], ["recent", "Recently added"]].map(([k, l]) => <button key={k} role="menuitemradio" aria-checked={sort === k} className={"xm-it" + (sort === k ? " on" : "")} onClick={() => { setSort(k); close(); }}>{sort === k && <Check size={14} />}{l}</button>)}
            </div>)}
          </ExtMenu>
          )}
          <ExtMenu label="Add" primary>{(close) => <div className="xm-sec">{plusItems.map(([l, fn]) => <button key={l} role="menuitem" className="xm-it" onClick={() => { close(); fn(); }}>{l}</button>)}</div>}</ExtMenu>
        </>}
        search={<label className="ds-search"><input aria-label={"Search " + (isTpl ? "agents" : tab)} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} /><Search size={16} /></label>}
      />
      <input ref={fileRef} type="file" accept=".md,.txt,.zip,.skill" hidden aria-label="Upload a skill file" onChange={upload} />
      {!empty && <ToolsTable expandable={tab === "skills"} expanded={open} onExpand={toggleOpen} cols={cols} groups={groups} shut={shut} setShut={setShut} unit={isTpl ? ["agent", "agents"] : tab === "skills" ? ["skill", "skills"] : tab === "connectors" ? ["connector", "connectors"] : ["plugin", "plugins"]} />}
      {empty && <div className="empty"><b>{isTpl ? "No agents match." : term || cs.size || pf.size ? "Nothing matches." : "Nothing here yet."}</b><span>{isTpl ? "Try a different search or clear the filter, or start from blank." : term || cs.size || pf.size ? "Try a different search or clear the filter." : "Use Add to create one."}</span></div>}
      {creating && <NewSkillDialog names={names} onCancel={() => setCreating(false)} onCreate={(sk) => { setCreating(false); onAddSkill(sk); }} />}
    </div>
  );
}

function DocumentsPage({ agents, notify }) {
  const docs = {};
  agents.forEach((a) => (a.context || []).forEach((d) => { (docs[d] = docs[d] || []).push(a.name); }));
  const list = Object.entries(docs).sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0]));
  return (
    <div className="hub">
      <div className="hub-top"><h1>Documents</h1><button className="btn primary" onClick={() => notify()}><FigIcon name="add" size={18} />Add Document</button></div>
      <p className="pg-sub">The documents your agents read before they work a claim.</p>
      <div className="hx-list">
        {list.map(([name, by]) => (
          <PageRow key={name} icon={FileText} name={name} desc={"Updated " + addDays(TODAY, -(1 + (hashId(name) % 40))).toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ". Used by " + by.join(", ") + "."} aside={<button className="btn" onClick={() => notify()}>Open</button>} />
        ))}
        {list.length === 0 && <div className="empty"><b>No documents yet.</b><span>Add a document so your agents can use it.</span></div>}
      </div>
    </div>
  );
}
function ChatsPage({ chats, agents, onOpen, onNew }) {
  return (
    <div className="hub">
      <div className="hub-top"><h1>Threads</h1><button className="btn primary" onClick={onNew}><FigIcon name="add" size={18} />New thread</button></div>
      <p className="pg-sub">Your conversations with agents. Each agent keeps its own threads, and the first one is its configuration.</p>
      <div className="hx-list">
        {chats.map((c) => {
          const who = (agents.find((a) => a.id === c.agentId) || { name: "Athelas AI" }).name, last = c.msgs[c.msgs.length - 1];
          return <PageRow key={c.id} icon={MessageSquare} name={c.name} desc={last ? (last.text || (last.card && last.card.title) || "") : "No messages yet."} label={"Open thread: " + c.name} onClick={() => onOpen(c.id)} aside={<span className="pg-by">{who}</span>} />;
        })}
        {chats.length === 0 && <div className="empty"><b>No threads yet.</b><span>Start one to ask about a claim or an agent.</span></div>}
      </div>
    </div>
  );
}
/* one message in a thread: plain text, or a card with rows and buttons */
function ThreadMsg({ m, onAction }) {
  return (
    <div className={"cmsg " + m.from}>
      {m.from === "agent" && <span className="cmsg-av"><AgentEmblem size={18} animate={false} /></span>}
      {m.card ? (
        <div className="cmsg-card">
          <p className="cmsg-t">{m.card.title}</p>
          {m.card.rows && <dl className="cmsg-rows">{m.card.rows.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>}
          {m.card.text && <p className="cmsg-x">{m.card.text}</p>}
          {m.card.actions && <div className="cmsg-acts">{m.card.actions.map((a) => <button key={a.id} className={"btn" + (a.primary ? " primary" : "")} disabled={a.done} onClick={() => onAction && onAction(a)}>{a.done ? a.label + " (done)" : a.label}</button>)}</div>}
        </div>
      ) : <p>{m.text}</p>}
    </div>
  );
}
/* the first thing a new agent says: what it understood, and a way to try it */
function setupThread(a) {
  const approvals = a.perms ? PERMS.filter(([k]) => a.perms[k]).length : 0;
  const lvl = a.level ? LEVELS.find((l) => l[0] === a.level)[1] : "Suggest only";
  const nw = a.notify ? ({ ready: "tell you when results are ready", daily: "send a daily summary", never: "do not notify you" })[a.notify.when] : "tell you when results are ready";
  const rows = [
    ["Job", a.description || (a.instructions || "").split("\n")[0].slice(0, 120)],
    ["Runs", a.triggers ? triggersSummary(a.triggers) : "When you ask it to"],
    ["Skills", (a.skills || []).length ? a.skills.join(", ") : "None yet. Type / in my instructions to add one."],
    ["Context", a.context && a.context.length ? a.context.join(", ") : "No documents yet"],
    ["Auto-assign", a.rule ? a.rule.payer + " claims, " + (a.rule.on ? "on" : "off") : "Off. I only work claims you give me."],
    ["Safeguards", lvl + ". " + (approvals ? approvals + (approvals === 1 ? " step needs" : " steps need") + " your approval." : "Nothing needs your approval.") + " I " + nw + "."],
  ];
  return { id: "cfg-" + a.id, name: a.name + " configuration", agentId: a.id, setup: true, msgs: [{ from: "agent", card: { title: "I'm ready. Here is what I understood.", rows, text: "Tell me if I got anything wrong. You can also try me on a few claims first. Nothing is sent or posted.", actions: [{ id: "try", label: "Try it on 3 claims", primary: true }] } }] };
}
function ChatPage({ chat, agents, onSend, onAction, onBack, onOpenAgent }) {
  const agent = agents.find((a) => a.id === chat.agentId);
  const [text, setText] = useState("");
  const end = useRef(null);
  useEffect(() => { if (end.current) end.current.scrollIntoView({ block: "end" }); }, [chat.msgs.length]);
  const send = () => { const t = text.trim(); if (!t) return; setText(""); onSend(chat, t); };
  return (
    <div className={"chatpg" + (agent ? " agt" : "")}>
      {agent ? (
        <header className="bx-bar th-bar">
          <button className="ibtn" aria-label={"Back to " + agent.name} onClick={onBack}><ArrowLeft size={18} /></button>
          <span className="th-ic" title={agentCat(agent, athelasTemplates()) || "No category"}><AgentMark color={agentColor(agent)} size={30} /></span>
          <b className="th-nm">{agent.name}</b>
          <span className="bx-pill">{chat.setup ? "Configuration" : "Thread"}</span>
          {!chat.setup && <span className="th-sub" title={chat.name}>{chat.name}</span>}
          <span className="grow" />
          <button className="btn" onClick={onOpenAgent}>Open agent</button>
        </header>
      ) : (
        <div className="chat-h"><button className="ibtn" aria-label="Back to Threads" onClick={onBack}><ArrowLeft size={18} /></button><h1>{chat.name}</h1><span className="chat-who">Athelas AI</span></div>
      )}
      <div className="cmsgs" role="log" aria-live="polite" aria-label="Messages">
        {chat.msgs.length === 0 && <div className="empty"><b>{agent ? "Start a thread with " + agent.name : "Ask a question"}</b><span>{agent ? "Ask about its claims, or tell it what to change." : "Ask about your claims or about what an agent did."}</span></div>}
        {chat.msgs.map((m, i) => <ThreadMsg key={i} m={m} onAction={(a) => onAction && onAction(a, chat)} />)}
        <div ref={end} />
      </div>
      <div className="cmp">
        <textarea aria-label="Message" rows={1} placeholder={agent ? "Message " + agent.name : "Ask a question"} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <button className="btn primary" disabled={!text.trim()} onClick={send}>Send</button>
      </div>
    </div>
  );
}
/* Claude style Chats entry: the label opens the list, a chevron folds the recent chats, a plus starts a new one */
function ChatsNav({ item, page, onGo, chats, onNew }) {
  const [open, setOpen] = useState(true);
  const on = page === "chats";
  return (
    <div className="chats-nav">
      <div className={"ni chats-row" + (on ? " on" : "")}>
        <button className="chats-main" aria-current={on ? "page" : undefined} onClick={() => onGo(item)}><MessageSquare size={16} /><span>Threads</span></button>
        <button className="chats-btn plus" aria-label="New thread" title="New thread" onClick={onNew}><Plus size={14} /></button>
        <button className="chats-btn" aria-label={open ? "Hide recent threads" : "Show recent threads"} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDown size={14} className={open ? "" : "rot"} /></button>
      </div>
      {open && chats.length > 0 && (
        <div className="chats-list">
          {chats.slice(0, 8).map((c) => { const act = page === "chat:" + c.id; return <button key={c.id} className={"chat-i" + (act ? " on" : "")} aria-current={act ? "page" : undefined} title={c.name} onClick={() => onGo({ page: "chat:" + c.id })}>{c.name}</button>; })}
        </div>
      )}
    </div>
  );
}

function NavGroup({ group, open, onToggle, page, onGo, chats, onNewChat }) {
  const Ic = group.icon;
  return (
    <div className="sgroup">
      <button className="shead" aria-expanded={open} onClick={onToggle}>
        <Ic size={16} /><span>{group.label}</span><ChevronDown size={16} className={open ? "flip" : ""} />
      </button>
      {open && (
        <div className="sbody">
          <span className="sline" />
          <div className="slist">
            {group.items.map((it) => it.kind === "chats" ? <ChatsNav key={it.l} item={it} page={page} onGo={onGo} chats={chats} onNew={onNewChat} /> : <NavItem key={it.l} item={it} active={it.page === page} onClick={() => onGo(it)} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function ImpersonationCard({ onStop, demo }) {
  return (
    <div className="imp">
      <div className="imp-t"><Users size={16} /><span>Slate</span></div>
      <div className="imp-s">ID: 153271 &bull; GLD: Jun 2, 2026</div>
      <button className="link" onClick={onStop}>Stop Impersonating</button>
      {demo && !demo.hidden && (
        <div className="imp-demo" role="group" aria-label="Demo controls">
          <div className="imp-row">
          <label className="imp-as"><span>View as</span>
            <select value={demo.persona} onChange={(e) => demo.onPersona(e.target.value)} aria-label="Demo: view as">
              <option value="biller">Biller</option><option value="manager">Billing manager</option><option value="frontdesk">Front desk</option>
            </select>
            <ChevronDown size={12} aria-hidden="true" />
          </label>
          <button className="imp-rs" onClick={demo.onRestart} aria-label="Restart onboarding" title="Restart onboarding"><RotateCcw size={12} /></button>
          </div>
          {demo.onSetup && (
            <div className="imp-row">
              <label className="imp-as"><span>Agents</span>
                <select value={demo.setup ? "set" : "new"} onChange={(e) => demo.onSetup(e.target.value === "set")} aria-label="Demo: agents set up or not">
                  <option value="new">Not set up</option><option value="set">Set up</option>
                </select>
                <ChevronDown size={12} aria-hidden="true" />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* The collapsed sidebar: an icon rail, one icon per place, grouped by section */
const RAIL_ICONS = {
  Calendar: CalendarDays, Patients: Users, Inbox: Inbox, Preferences: SlidersHorizontal, Interventions: Activity, Orders: ClipboardList,
  Overview: Home, Dashboards: LayoutDashboard, "Performance Analysis": TrendingUp, "Revenue Analysis": Landmark, "Denials Analysis": BarChart3,
  "A/R Report": FileBarChart, "EHR Reports": FileSpreadsheet, "My Reports": FileText, "AI Report Builder": Sparkles,
  Onboarding: CalendarCheck, "Appointments (New)": CalendarPlus, "Prior Authorizations": ShieldCheck, "Call Center": Headphones,
  "Agents Center": Bot, Claims: Receipt, "Claim Details": FileSearch, Remittances: Banknote, "Patient Responsibility": UserRound,
  "Posting Tool": ScrollText, "EOB Creation": FileText, "Remittances (Old)": History, "Practice Data": Database,
};
function IconRail({ page, onGo, notify, setup, convo, onExpand }) {
  const [tip, setTip] = useState(null); /* the name of the icon you point at or focus */
  const show = (e) => { const el = e.currentTarget, r = el.getBoundingClientRect(); setTip({ text: el.getAttribute("data-tip"), top: r.top + r.height / 2 }); };
  const hide = () => setTip(null);
  const tipProps = { onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide };
  const go = (it) => (it.onClick ? it.onClick() : it.page ? onGo(it) : notify());
  const btn = (it, key) => { const I = it.icon || RAIL_ICONS[it.l] || FileText, on = it.on !== undefined ? !!it.on : !!it.page && it.page === page; return (
    <li key={key || it.l}><button className={"rail-i" + (on ? " on" : "")} aria-current={on ? "page" : undefined} aria-label={it.l + (it.badge ? ", " + it.badge + " open" : "")} data-tip={it.l} {...tipProps} onClick={() => { hide(); go(it); }}>
      <I size={18} aria-hidden="true" />{it.dot && <i className={"rail-dot " + it.dot} aria-hidden="true" />}{it.badge && <span className="rail-badge" aria-hidden="true">{it.badge}</span>}
    </button></li>
  ); };
  const top = [{ l: "Home", page: "home", icon: Home }, { l: "Tasks", icon: CircleCheck, badge: 13 }, { l: "Inbox", icon: Inbox }, ...(setup ? [] : [{ l: "Agents", page: "onboarding", icon: AgentsIcon }])];
  const agents = setup ? [{ id: "agents", label: "Agents", icon: AgentsIcon, items: [{ l: "Hub", page: "agents", icon: LayoutGrid }, { l: "Tools", page: "skills", icon: Zap }, { l: "Documents", page: "documents", icon: FileText }, { l: "Threads", page: "chats", icon: MessageSquare }] }] : [];
  return (
    <nav className="rail" aria-label="Main">
      <button className="rail-logo" aria-label="Show the full navigation" data-tip="Show navigation" {...tipProps} onClick={() => { hide(); onExpand(); }}><AirLogoMark /></button>
      <div className="rail-scroll">
        <ul>{top.map((it) => btn(it))}{!setup && convo && btn({ l: convo.label, icon: MessageSquare, onClick: convo.onOpen, on: convo.on }, "convo")}</ul>
        {[...agents, ...NAV].map((g) => { const G = g.icon; return (
          <div key={g.id} className="rail-g" role="group" aria-label={g.label}>
            <span className="rail-div" aria-hidden="true" />
            <span className="rail-gh" data-tip={g.label} onMouseEnter={show} onMouseLeave={hide} aria-hidden="true"><G size={18} /></span>
            <ul>{g.items.map((it) => btn(it, g.id + it.l))}</ul>
          </div>
        ); })}
      </div>
      <div className="rail-foot">
        <button className="rail-i imp" aria-label="Slate impersonation, show the full navigation" data-tip="Slate, show the full navigation" {...tipProps} onClick={() => { hide(); onExpand(); }}><Users size={16} aria-hidden="true" /></button>
        <span className="avatar">LR</span>
      </div>
      {tip && <span className="rail-tip" role="tooltip" style={{ top: tip.top }}>{tip.text}</span>}
    </nav>
  );
}
/* the Air mark alone, from the same vector as the logo */
function AirLogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 5 30 30" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M16.8243 14.7113C16.8243 16.2469 18.0572 17.4918 19.5781 17.4918H24.1036C25.4444 17.4918 26.5314 18.5894 26.5314 19.9433C26.5314 21.2972 25.4444 22.3947 24.1036 22.3947H22.8431C16.0856 22.3947 10.6077 16.8634 10.6077 10.0401C10.6077 8.3611 11.9556 7 13.6184 7L13.716 7C15.4327 7 16.8243 8.40521 16.8243 10.1386V14.7113Z" />
      <path fillRule="evenodd" clipRule="evenodd" d="M11.1671 25.2887C11.1671 23.7531 9.93423 22.5082 8.41337 22.5082H3.8878C2.54696 22.5082 1.46 21.4106 1.46 20.0567C1.46 18.7028 2.54696 17.6053 3.8878 17.6053H5.14836C11.9058 17.6053 17.3837 23.1366 17.3837 29.9599C17.3837 31.6389 16.0358 33 14.373 33H14.2754C12.5587 33 11.1671 31.5948 11.1671 29.8614V25.2887Z" />
    </svg>
  );
}
function SideNav({ page, onGo, notify, agents, readyCounts, chats, onNewChat, setup = true, demo, convo }) {
  /* Home, Tasks and Inbox sit on top. Agents is a group once the agents are set up (Hub, Tools, Documents, Threads), and a single entry before */
  const agentsGroup = { id: "agents", label: "Agents", icon: AgentsIcon, items: [{ l: "Hub", page: "agents", icon: LayoutGrid }, { l: "Tools", page: "skills", icon: Zap }, { l: "Documents", page: "documents", icon: FileText }, { l: "Chats", page: "chats", kind: "chats" }] };
  const groups = setup ? [agentsGroup, ...NAV] : NAV;
  const top = [{ l: "Home", page: "home", icon: Home }, { l: "Tasks", icon: CircleCheck, badge: 13 }, { l: "Inbox", icon: Inbox }, ...(setup ? [] : [{ l: "Agents", page: "onboarding", icon: AgentsIcon }])];
  const [open, setOpen] = useState({ agents: true, ehr: true, insights: true, daily: true, utilities: true, admin: true });
  return (
    <nav className="sidecol" aria-label="Main">
      <AirLogo />
      <div className="sidescroll">
        <ul className="snav-top">
          {top.map((it) => { const I = it.icon, on = !!it.page && it.page === page; return (
            <li key={it.l}><button className={"shead snav-ti" + (on ? " on" : "")} aria-current={on ? "page" : undefined} onClick={() => (it.page ? onGo(it) : notify())}><I size={16} /><span>{it.l}</span>{it.badge && <span className="snav-badge" aria-label={it.badge + " open"}>{it.badge}</span>}</button></li>
          ); })}
        </ul>
        {!setup && convo && (
          <ul className="snav-sub" aria-label="Conversations">
            <li><button className={"ni snav-th" + (convo.on ? " on" : "")} aria-current={convo.on ? "page" : undefined} onClick={convo.onOpen}><MessageSquare size={14} aria-hidden="true" /><span>{convo.label}</span></button></li>
          </ul>
        )}
        {groups.map((g) => (
          <NavGroup key={g.id} group={g} open={open[g.id]} onToggle={() => setOpen({ ...open, [g.id]: !open[g.id] })} page={page} onGo={onGo} chats={chats} onNewChat={onNewChat} />
        ))}
      </div>
      <ImpersonationCard onStop={notify} demo={demo} />
      <div className="sfoot">
        <span className="avatar">LR</span>
        <button className="icon" aria-label="Settings" onClick={notify}><Settings size={16} /></button>
        <span className="grow" />
        <button className="icon" aria-label="Help" onClick={notify}><CircleHelp size={16} /></button>
      </div>
    </nav>
  );
}

function PanelFilled() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="1.5" y="2" width="13" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2 2h4.500v12H2z" fill="currentColor" />
    </svg>
  );
}

function ScribeGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="6" cy="5" r="2.6" fill="currentColor" />
      <path d="M1.5 13c0-2.6 2-4.2 4.5-4.2S10.5 10.4 10.5 13z" fill="currentColor" />
      <path d="M11.5 4.2c1 .8 1 2.8 0 3.6M13.2 2.8c2 1.6 2 5 0 6.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function TopBar({ navOff, onToggleNav, crumb, notify, dock, onAgents, agentsBadge }) {
  return (
    <header className="hdr">
      <div className="hdr-l">
        <button className="icon hbtn" aria-label={navOff ? "Show navigation" : "Hide navigation"} aria-pressed={navOff} onClick={onToggleNav}><PanelFilled /></button>
        <div className="bc">{crumb.length > 1 && <>{typeof crumb[0] === "object" ? <button className="bc-link bc-btn" onClick={crumb[0].go}>{crumb[0].l}</button> : <span className="bc-link">{crumb[0]}</span>}<span className="bc-sep">/</span></>}<span className={"bc-cur" + (crumb.length > 1 ? " pill" : "")}>{typeof crumb[crumb.length - 1] === "object" ? crumb[crumb.length - 1].l : crumb[crumb.length - 1]}</span></div>
      </div>
      <div className="hdr-c">
        <button className="icon" aria-label="Notifications" onClick={notify}><Bell size={16} /></button>
        <button className="gsearch" onClick={notify}><Search size={16} />Global Search<span className="kbd">&#8984;K</span></button>
      </div>
      <div className="hdr-r">
        <button className="aitab icononly" aria-label="Voice" onClick={notify}><ScribeGlyph /></button>
        {onAgents && <button className={"aitab ag-cta" + (dock ? " on" : "")} aria-pressed={!!dock} aria-label={"Agents" + (agentsBadge ? ", " + agentsBadge + " waiting on you" : "")} onClick={onAgents}><AgentEmblem size={16} animate={false} />Agents{agentsBadge > 0 && <span className="ag-cta-b" aria-hidden="true">{agentsBadge}</span>}</button>}
        <button className="aitab" onClick={notify}><Mic size={16} />Scribe</button>
        <button className="aitab" onClick={notify}><Sparkles size={16} />Athelas AI</button>
      </div>
    </header>
  );
}

function ToggleButton({ icon, label, on, dot, onClick }) {
  return <button className={"tbtn" + (on ? " on" : "")} aria-label={label} aria-pressed={on === undefined ? undefined : on} onClick={onClick}><FigIcon name={icon} />{dot && <i className="tdot" aria-label="Filter applied" />}</button>;
}

function ClaimsTabs({ value, onChange, notify, withAgents }) {
  const tabs = withAgents ? [...TABS.slice(0, 3), { k: "agents", label: "Agent work", agents: true }, ...TABS.slice(3)] : TABS; /* the agents view appears once you have an agent at work */
  return (
    <div className="cl-tabs" role="tablist">
      {tabs.map((t, i) => t.divider ? <span key={i} className="cl-div" /> : (
        <button key={t.k} role="tab" aria-selected={value === t.k} className={"cl-tab" + (value === t.k ? " on" : "")} onClick={() => onChange(t.k)}>
          {t.agents && <AgentEmblem size={14} animate={false} />}{t.label}{t.count && value === t.k ? ` (${t.count})` : ""}
        </button>
      ))}
      <button className="ibtn" aria-label="Add view" onClick={notify}><FigIcon name="add" size={18} /></button>
    </div>
  );
}

function Bar({ w }) { return <span className="bar" style={{ width: w }} />; }

function Avatar({ agent, size = 28 }) {
  return <span className={"av av-" + agent.color} style={{ width: size, height: size }} title={agent.name}>{agent.color === "agent" ? <AgentEmblem size={size - 6} /> : agent.init}</span>;
}

function Cb({ checked, indeterminate, onChange, label, disabled }) {
  const ref = useRef(null);
  useLayoutEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return <input ref={ref} type="checkbox" className="cb" aria-label={label} checked={!!checked} disabled={disabled} onChange={onChange} onClick={(e) => e.stopPropagation()} />;
}

/* Group header line from Figma (10880:127410): "PAYER: Reason - CODE/CODE" as plain text, after the status tag and the amount chip */
function groupParts(g) {
  const flat = g.chips.flat(), withPayer = !!g.payer;
  const rest = flat.slice(withPayer ? 1 : 0);
  let reasons = rest.filter((x) => !isCode(x));
  const codes = rest.filter(isCode);
  let hd = withPayer ? flat[0] : null;
  if (!hd && reasons.length > 1) { hd = reasons[0]; reasons = reasons.slice(1); }
  const body = reasons.join(" / "), codesTxt = codes.length ? " - " + codes.join("/") : "";
  const head = hd || body, tail = hd ? (body ? ": " + body : "") + codesTxt : codesTxt;
  return { head, tail, full: head + tail };
}
function GroupLead({ g }) {
  return (
    <div className="clgin">
      <Tag status={g.status} filled />
      <span className="chip amt">
        <span aria-hidden="true"><b className="amt-n">{money(g.total).slice(1)}</b><span className="amt-x"> Balance</span><span className="amt-s"> | </span><b className="amt-c">{g.count}</b><span className="amt-x"> {g.count === "1" ? "Claim" : "Claims"}</span></span>
        <span className="vh">{money(g.total) + " balance, " + g.count + (g.count === "1" ? " claim" : " claims")}</span>
      </span>
      <span className="gline" title={groupParts(g).full}><b>{groupParts(g).head}</b>{groupParts(g).tail}</span>
    </div>
  );
}

function Tag({ status, row, filled }) {
  const m = STATUS[status];
  const I = m.icon;
  return <span className={"tag " + m.tone + (filled ? " filled" : "")}><I size={16} />{row ? m.row : status}</span>;
}

function AssigneeStack({ ids, dir }) {
  const uniq = [...new Set(ids)].slice(0, 3);
  return <span className="stack" aria-label={uniq.length + " assignees"}>{uniq.map((id) => <Avatar key={id} agent={dir[id]} />)}</span>;
}

function Banner({ children }) {
  return <div className="banner" role="alert"><Info size={16} />{children}</div>;
}

function WorkTag({ state }) {
  return <span className={"wtag " + state}>{state === "working" ? <AgentEmblem size={14} /> : <ClipboardCheck size={14} />}{WORK_LABEL[state]}</span>;
}

function useOutside(ref, onClose) {
  useEffect(() => {
    const down = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest("[data-keep-open]")) onClose(); };
    const key = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [onClose]);
}

function AgentCard({ anchor, agent, claim, onOpen, onChange, onClose }) {
  const ref = useRef(null);
  useOutside(ref, onClose);
  const W = 280;
  const left = Math.min(Math.max(8, anchor.right - W), window.innerWidth - W - 8);
  const style = anchor.bottom + 170 > window.innerHeight ? { left, bottom: window.innerHeight - anchor.top + 4 } : { left, top: anchor.bottom + 4 };
  return (
    <div className="apo acard" ref={ref} style={style} role="dialog" aria-label={agent.name}>
      <div className="acard-h"><Avatar agent={agent} size={36} /><div><b>{agent.name}</b><span className="muted">{claim.work ? claim.work.type : "Agent"}</span></div></div>
      {claim.work && WORK_LABEL[claim.work.state] && <div className="acard-s"><WorkTag state={claim.work.state} /></div>}
      <div className="acard-b"><button className="btn primary" onClick={onOpen}>Open {agent.name}</button><button className="btn" onClick={onChange}>Change assignee</button></div>
    </div>
  );
}

function Dialog({ title, children, confirmLabel, onConfirm, onCancel, form, confirmDisabled }) {
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onCancel(); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onCancel]);
  return (
    <div className="dlg-back" onMouseDown={onCancel}>
      <div className={"dlg" + (form ? " form" : "")} role={form ? "dialog" : "alertdialog"} aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <div className="dlg-b">{children}</div>
        <div className="ag-btns"><button className="btn" onClick={onCancel}>Cancel</button><button className="btn primary" autoFocus={!form} disabled={confirmDisabled} onClick={onConfirm}>{confirmLabel}</button></div>
      </div>
    </div>
  );
}

function ClaimPanel({ claim, dir, onClose, onReview, onEdit, onChat, goAgent, fixed }) {
  const w = claim.work;
  const agent = w ? dir[w.agentId] : null;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(w ? w.proposal : "");
  const [msg, setMsg] = useState("");
  const endRef = useRef(null);
  useEffect(() => { setEditing(false); setText(w ? w.proposal : ""); }, [claim.id, w && w.state]);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ block: "end" }); }, [w && w.chat.length]);
  const owner = dir[claim.assignee];
  const send = () => { const t = msg.trim(); if (!t) return; onChat(claim.id, t); setMsg(""); };
  const field = (k, v) => <div className="cp-f"><span>{k}</span><b>{v}</b></div>;
  return (
    <aside className={"cpanel" + (fixed ? " fx" : "")} aria-label={"Claim " + claim.id}>
      <header className="cp-h">
        <div><h2>Claim {claim.id}</h2><div className="cp-sub"><Tag status={claim.status} row /></div></div>
        <button className="ibtn" aria-label="Close claim" onClick={onClose}><X size={18} /></button>
      </header>
      <div className="cp-body">
        <div className="cp-grid">
          {field("Patient", claim.patient)}{field("Provider", claim.provider)}{field("Date of Service", claim.dos)}
          {field("Insurances", claim.payer)}{field("Amount", money(claim.amount))}{field("Time in status", claim.days + "d")}
          <div className="cp-f"><span>Assignee</span><b className="cp-own">{owner ? <><Avatar agent={owner} size={20} />{owner.name}</> : "Unassigned"}</b></div>
          {field("Stage", claim.stage)}
        </div>
        {!w && <p className="ag-muted">No agent has worked this claim.</p>}
        {w && (
          <section className="cp-sec">
            <div className="cp-sech"><h3>{agent.name}: {w.type}</h3>{WORK_LABEL[w.state] ? <WorkTag state={w.state} /> : <span className={"outcome " + w.state}>{w.state === "approved" ? "Approved" : "Rejected"}</span>}</div>
            {w.state === "working" && <p className="ag-muted">{agent.name} is working on this claim. The result will appear here.</p>}
            {w.state !== "working" && (
              <>
                <p className="cp-find">{w.finding}</p>
                <div className="cp-prop">
                  <div className="cp-proph"><span>{PROPOSAL_TITLE[w.type]}{w.edited ? " (edited)" : ""}</span></div>
                  {editing ? <textarea className="ag-ta" aria-label={PROPOSAL_TITLE[w.type]} rows={5} value={text} onChange={(e) => setText(e.target.value)} /> : <p>{w.proposal}</p>}
                </div>
                <div className="cp-src"><span className="muted">Sources</span>{w.sources.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                {w.state === "ready" && !editing && (
                  <div className="cp-act"><button className="btn primary" onClick={() => onReview([claim.id], "approved")}>Approve</button><button className="btn" onClick={() => setEditing(true)}>Edit</button><button className="btn" onClick={() => onReview([claim.id], "rejected")}>Reject</button></div>
                )}
                {w.state === "ready" && editing && (
                  <div className="cp-act"><button className="btn primary" disabled={!text.trim()} onClick={() => { onEdit(claim.id, text.trim()); setEditing(false); }}>Save edits</button><button className="btn" onClick={() => { setText(w.proposal); setEditing(false); }}>Cancel</button></div>
                )}
                {w.state !== "ready" && <p className="cp-done"><CircleCheck size={16} />{w.state === "approved" ? "Approved" : "Rejected"} by {w.reviewer}. Your decision is saved in Activity. Nothing was sent or posted.</p>}
              </>
            )}
            {goAgent && <button className="link" onClick={() => goAgent(w.agentId)}>Open {agent.name}</button>}
          </section>
        )}
      </div>
      {w && (
        <footer className="cp-chat">
          <div className="cp-thread" aria-live="polite">
            {w.chat.length === 0 && <p className="ag-muted">Ask {agent.name} about this claim.</p>}
            {w.chat.map((m, i) => <div key={i} className={"cp-m " + m.from}>{m.text}</div>)}
            <span ref={endRef} />
          </div>
          <div className="cp-in"><input aria-label={"Message " + agent.name} placeholder={"Ask " + agent.name + " about this claim"} value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} /><button className="send" aria-label="Send" disabled={!msg.trim()} onClick={send}><ArrowUp size={18} /></button></div>
        </footer>
      )}
    </aside>
  );
}

function FilterRow({ assignees, value, onChange, onHide }) {
  const [menu, setMenu] = useState(null);
  const ref = useRef(null);
  useOutside(ref, () => setMenu(null));
  const active = value !== null;
  const name = (id) => (assignees.find((a) => a.id === id) || { name: "" }).name.replace(" (you)", "");
  const label = !active ? "" : value.length === 0 ? "none selected" : value.length === 1 ? name(value[0]) : value.length + " selected";
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div className="cl-filter" ref={ref}>
      <span className="fwrap">
        <button className="ibtn" aria-label="Add filter" aria-haspopup="menu" aria-expanded={menu === "add"} onClick={() => setMenu(menu === "add" ? null : "add")}><FigIcon name="add" size={18} /></button>
        {menu === "add" && <div className="fpop" role="menu"><button className="fpop-i" role="menuitem" disabled={active} onClick={() => { onChange([]); setMenu("values"); }}>Assignee</button>{active && <div className="fpop-h">All fields are in use</div>}</div>}
      </span>
      {active && (
        <span className="fwrap">
          <span className="fchip">
            <span className="fchip-k">Assignee</span>
            <button className="fchip-b" aria-haspopup="listbox" aria-expanded={menu === "values"} onClick={() => setMenu(menu === "values" ? null : "values")}>includes {label}<ChevronDown size={14} /></button>
            <button className="fchip-x" aria-label="Remove Assignee filter" onClick={() => { onChange(null); setMenu(null); }}><X size={14} /></button>
          </span>
          {menu === "values" && (
            <div className="fpop fvals" role="listbox" aria-label="Assignee values">
              {assignees.map((a) => <label key={a.id} className="apo-row"><Avatar agent={a} size={24} /><span className="apo-n">{a.name}</span><Cb label={a.name} checked={value.includes(a.id)} onChange={() => toggle(a.id)} /></label>)}
            </div>
          )}
        </span>
      )}
      <span className="grow" />
      <button className="link hide" onClick={onHide}><ChevronsDownUp size={16} />Hide</button>
    </div>
  );
}

function ClaimsTable({ state, groups, sel, open, onOpen, onToggle, onToggleGroup, onToggleAll, onAssignClick, onAgentClick, onOpenClaim, canOpen, tab, dir , onRetry }) {
  const rows = groups.flatMap((g) => g.rows);
  const nSel = rows.filter((r) => sel.has(r.id)).length;
  return (
    <div className="clwrap">
      <table className="cltbl" aria-busy={state === "loading"}>
        <thead>
          <tr>
            <th className="exp" />
            <th className="sel"><Cb label="Select all claims" checked={rows.length > 0 && nSel === rows.length} indeterminate={nSel > 0 && nSel < rows.length} disabled={state !== "live"} onChange={onToggleAll} /></th>
            {COLS.map(([k, l, w]) => <th key={k} style={{ minWidth: w, width: w }}>{l}</th>)}
            <th className="asg-h">Assignee</th>
          </tr>
        </thead>
        <tbody>
          {state === "loading" && (
            <>
              <tr className="clgrp"><td className="exp" /><td className="sel" /><td colSpan={COLS.length}><div className="clgin"><Bar w={28} /><Bar w={110} /><Bar w={180} /><Bar w={130} /></div></td><td className="asg-c"><Bar w={44} /></td></tr>
              {SKEL.map((r, i) => (
                <tr key={i} className="clrow skel">
                  <td className="exp" /><td className="sel" />
                  {r.map((w, j) => <td key={j}>{j === 0 ? <span className="muted">-</span> : <Bar w={w} />}</td>)}
                  <td className="asg-c"><Bar w={28} /></td>
                </tr>
              ))}
            </>
          )}
          {state === "error" && <tr className="clempty"><td colSpan={COLS.length + 3}><div className="empty err" role="alert"><span className="err-ic"><CircleAlert size={20} /></span><b>Claims could not be loaded.</b><button className="link" onClick={onRetry}>Try again</button></div></td></tr>}
          {state === "empty" && <tr className="clempty"><td colSpan={COLS.length + 3}><div className="empty"><SearchX size={20} /><b>{tab === "mine" ? "No claims are assigned to you." : "No claims match."}</b><span>{tab === "mine" ? "Claims you assign to yourself show up here." : "Try a different tab."}</span></div></td></tr>}
          {state === "live" && groups.map((g) => {
            const isOpen = !!open[g.key];
            const gSel = g.rows.filter((r) => sel.has(r.id)).length;
            return (
              <React.Fragment key={g.key}>
                <tr className="clgrp">
                  <td className="exp"><button className="ibtn" aria-label={isOpen ? "Collapse group" : "Expand group"} aria-expanded={isOpen} onClick={() => onOpen(g.key)}><ChevronDown size={18} className={isOpen ? "" : "rot"} /></button></td>
                  <td className="sel"><Cb label={"Select all in " + g.status} checked={gSel === g.rows.length} indeterminate={gSel > 0 && gSel < g.rows.length} onChange={() => onToggleGroup(g)} /></td>
                  <td colSpan={COLS.length}>
                    <GroupLead g={g} />
                  </td>
                  <td className="asg-c"><AssigneeStack dir={dir} ids={g.rows.map((r) => r.assignee).filter(Boolean)} /></td>
                </tr>
                {isOpen && g.rows.map((r) => (
                  <tr key={r.id} className={"clrow" + (sel.has(r.id) ? " picked" : "")}>
                    <td className="exp stripe" />
                    <td className="sel"><Cb label={"Select " + r.id} checked={sel.has(r.id)} onChange={() => onToggle(r.id)} /></td>
                    <td>{canOpen ? <button className="idlink" onClick={() => onOpenClaim(r.id)}>{r.id}</button> : r.id}</td>
                    <td><span className="stcell"><Tag status={r.status} row />{r.work && WORK_LABEL[r.work.state] && (canOpen ? <button className="wlink" aria-label={"Open claim " + r.id + ", " + WORK_LABEL[r.work.state]} onClick={() => onOpenClaim(r.id)}><WorkTag state={r.work.state} /></button> : <WorkTag state={r.work.state} />)}</span></td>
                    <td>{r.days}d</td>
                    <td><span className="tag info"><Repeat1 size={16} />{r.stage}</span></td>
                    <td><button className="plink" onClick={canOpen ? () => onOpenClaim(r.id) : notifyNoop}>{r.patient}</button></td>
                    <td>{r.provider}</td>
                    <td>{r.dos}</td>
                    <td><span className="ins"><CircleCheck size={16} />{r.payer}</span></td>
                    <td className="asg-c">
                      {r.assignee
                        ? <button className="asgb" aria-label={"Assigned to " + dir[r.assignee].name + ", change assignee"} onClick={(e) => (dir[r.assignee].kind === "agent" ? onAgentClick(e.currentTarget, r) : onAssignClick(e.currentTarget, [r.id]))}><Avatar agent={dir[r.assignee]} /></button>
                        : <button className="asgb empty" aria-label={"Assign " + r.id} onClick={(e) => onAssignClick(e.currentTarget, [r.id])}><UserPlus size={16} /></button>}
                    </td>
                  </tr>
                ))}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
const notifyNoop = (e) => e.stopPropagation();


/* ---------- My Claims: flat list, each claim expands to a summary and a two-step suggested action path ---------- */
function ExtLink({ children, onClick }) {
  const t = String(children), i = t.lastIndexOf(" ");
  const head = i < 0 ? "" : t.slice(0, i + 1), tail = i < 0 ? t : t.slice(i + 1);
  return <a className="xlink" href="#" role="button" onClick={(e) => { e.preventDefault(); onClick(); }}>{head}<span className="nw">{tail}<ExternalLink size={12} /></span></a>;
}
const segs = (arr, notify) => arr.map((x, i) => (typeof x === "string" ? <React.Fragment key={i}>{x}</React.Fragment> : x.link ? <ExtLink key={i} onClick={notify}>{x.link}</ExtLink> : <b key={i} className="b-strong">{x.bold}</b>));

function ActionStep({ a, mode, vote, onVote, onAccept, notify }) {
  const [all, setAll] = useState(false);
  const shown = all ? a.chips : a.chips.slice(0, 1), extra = a.chips.length - 1;
  return (
    <div className={"st st-" + mode}>
      <span className="st-emb"><AgentEmblem size={20} animate={mode === "active"} /></span>
      <div className="st-body">
        {mode === "active" ? (
          <>
            <div className="st-t">{a.title}</div>
            <div className="st-card">
              <p>{segs(a.body, notify)}</p>
              <div className="st-foot">
                <div className="st-chg"><span>What will change:</span>
                  {shown.map(([l, f, t], i) => <span key={i} className="st-chip">{l}: <s>{f}</s> &rarr; {t}</span>)}
                  {extra > 0 && <button className="st-chip st-more" aria-expanded={all} title={all ? "Show fewer changes" : "Show " + extra + " more " + (extra === 1 ? "change" : "changes")} onClick={() => setAll(!all)}>{all ? "Show less" : "+" + extra}<ChevronDown size={12} className={all ? "up" : ""} /></button>}
                </div>
                <div className="st-acts">
                  <button className={"vbtn" + (vote === "up" ? " on" : "")} aria-label="Helpful" title="Helpful" aria-pressed={vote === "up"} onClick={() => onVote("up")}><ThumbsUp size={16} /></button>
                  <button className={"vbtn" + (vote === "down" ? " on" : "")} aria-label="Not helpful" title="Not helpful" aria-pressed={vote === "down"} onClick={() => onVote("down")}><ThumbsDown size={16} /></button>
                  <button className="vbtn note" aria-label="View medical record" title="View medical record" onClick={notify}><FileText size={16} /></button>
                  <span className="st-sep" />
                  <button className="btn primary" onClick={(e) => onAccept(e.detail === 0)}>{a.cta || "Accept"}</button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className={"st-card slim" + (mode === "done" ? " done" : "")}>
            <span className="st-slim">{mode === "done" && <Check size={16} />}{a.title}</span>
            {mode === "done" ? <span className="st-ok">{a.done || "Accepted"}</span> : <button className="btn off" disabled>{a.cta || "Accept"}</button>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- My Claims is clear: celebratory empty state ---------- */
const MIN_SAVED_PER_CLAIM = 8; /* assumption: about 8 minutes saved per claim (roughly 10 by hand versus 1.5 with suggestions) */
const CONFETTI = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2 + ((i * 7) % 5) * 0.08, d = 110 + ((i * 41) % 120);
  return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d * 0.5 - 28), r: ((i * 67) % 540) - 180, d: ((i % 8) * 0.035).toFixed(2), c: i % 4, w: i % 3 === 0 ? 8 : 6, h: i % 3 === 0 ? 8 : 12, rd: i % 3 === 0 };
});
function AllClear({ claims, goneIds, onWorkable }) {
  const base = claims.filter((c) => (goneIds.length ? goneIds.includes(c.id) : c.assignee === ME));
  const solved = Math.max(base.length, 1);
  const mins = solved * MIN_SAVED_PER_CLAIM;
  const saved = mins >= 60 ? (mins / 60).toFixed(1) + " hrs" : mins + " min";
  const counts = {};
  base.forEach((c) => { counts[c.status] = (counts[c.status] || 0) + 1; });
  const chips = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return (
    <div className="clwrap clearwrap">
      <section className="clear" aria-labelledby="clr-h">
        <div className="clr-art" aria-hidden="true">
          {CONFETTI.map((q, i) => <i key={i} className={"cf cf" + q.c + (q.rd ? " rd" : "")} style={{ "--x": q.x + "px", "--y": q.y + "px", "--r": q.r + "deg", "--d": q.d + "s", width: q.w, height: q.h }} />)}
          <span className="clr-badge"><Check size={34} strokeWidth={3} /></span>
        </div>
        <h2 id="clr-h">You cleared My Claims</h2>
        <p className="clr-sub" role="status">Every claim assigned to you is solved. Take a breather, or pick up more work.</p>
        <div className="clr-stats">
          <div className="clr-stat"><span>Claims solved</span><b>{solved}</b></div>
          <div className="clr-stat"><span>Actions accepted</span><b>{solved * 2}</b></div>
          <div className="clr-stat"><span>Time saved (est)</span><b>{saved}</b><small>About {MIN_SAVED_PER_CLAIM} min per claim</small></div>
        </div>
        {chips.length > 0 && <div className="clr-chips" aria-label="What you solved">{chips.map(([st, n]) => <span key={st} className="clr-chip">{STATUS[st] ? STATUS[st].row : st}<b>{n}</b></span>)}</div>}
        <button className="btn primary" onClick={onWorkable}>View Workable Claims</button>
      </section>
    </div>
  );
}

/* ---------- My Claims: the expansion of a claim an agent works. What it did, where the claim is, and what is left for you. ---------- */
function AgentWorkPanel({ c, agent, brief, events, onDecide, notify, goAgent }) {
  const w = c.work, name = agent.name.replace(" (you)", "");
  const where = w.state === "working"
    ? "Still in " + c.status + ". " + name + " is preparing a fix. Nothing has been sent to " + tcase(c.payer) + "."
    : "Still in " + c.status + ". " + name + " prepared a fix and it is waiting for your approval. Nothing has been sent to " + tcase(c.payer) + ".";
  return (
    <div className="mypanel awp" id={"panel-" + c.id} tabIndex={-1} role="region" aria-label={"Claim " + c.id + " details"}>
      <div className="mp-l">
        <h3>What {name} did</h3>
        {events.length > 0 && <ul className="aw-log">{events.map((e) => <li key={e.id}><span>{e.text}</span><small>{agoText(e.t)}</small></li>)}</ul>}
        {w.state !== "working" && w.finding && <p className="aw-find">{w.finding}</p>}
        <h3>Where the claim is now</h3>
        <p>{where}</p>
        <button className="link aw-open" onClick={() => goAgent && goAgent(w.agentId)}>Open {name}</button>
      </div>
      <div className="mp-r" aria-label="What you need to do">
        {w.state === "working" ? (
          <div className="st st-waiting">
            <span className="st-emb"><AgentEmblem size={20} animate /></span>
            <div className="st-body">
              <div className="st-t">Nothing for you to do yet</div>
              <div className="st-card slim"><span className="st-slim"><Clock size={16} />{name} is working. You will be asked to review the fix here when it is ready.</span></div>
            </div>
          </div>
        ) : (
          <div className="st st-active">
            <span className="st-emb"><AgentEmblem size={20} animate={false} /></span>
            <div className="st-body">
              <div className="st-t">Review {name}'s fix</div>
              <div className="st-card">
                {brief.actions.map((a, i) => (
                  <div key={i} className="aw-act">
                    <p>{segs(a.body, notify)}</p>
                    <div className="st-chg"><span>What will change:</span>{a.chips.map(([l, f, t], j) => <span key={j} className="st-chip">{l}: <s>{f}</s> &rarr; {t}</span>)}</div>
                  </div>
                ))}
                {w.sources && w.sources.length > 0 && <div className="cp-src"><span className="muted">Sources</span>{w.sources.map((x) => <span key={x} className="chip">{x}</span>)}</div>}
                <div className="st-foot"><span /><div className="st-acts">
                  <button className="btn" onClick={() => onDecide(c, "rejected")}>Reject</button>
                  <button className="btn primary" onClick={() => onDecide(c, "approved")}>Approve</button>
                </div></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MyClaimsTable({ activity = [], onDecide, goAgent, leaving, state, groups, sel, onToggle, onToggleGroup, onToggleAll, dir, gOpen, onToggleGroupOpen, open, onToggleOpen, step, onAccept, votes, onVote, onAssignClick, notify, allDone, claims, goneIds, onWorkable, onRetry, onTableKey }) {
  if (state === "clear" || (state === "empty" && allDone)) return <AllClear claims={claims} goneIds={goneIds} onWorkable={onWorkable} />;
  const rows = groups.flatMap((g) => g.rows);
  const nSel = rows.filter((r) => sel.has(r.id)).length;
  const claimRows = (r) => {
    const isOpen = !!open[r.id], b = isOpen ? claimBrief(r) : null, st = step[r.id] || 0;
    return (
      <React.Fragment key={r.id}>
        <tr className={"clrow" + (isOpen ? " open" : "") + (sel.has(r.id) ? " picked" : "") + (leaving && leaving.has(r.id) ? " leaving" : "")}>
          <td className="exp stripe"><button className="ibtn" aria-label={isOpen ? "Collapse claim " + r.id : "Expand claim " + r.id} aria-expanded={isOpen} onClick={(e) => onToggleOpen(r.id, e.detail === 0)}><ChevronDown size={18} className={isOpen ? "" : "rot"} /></button></td>
          <td className="sel"><Cb label={"Select " + r.id} checked={sel.has(r.id)} onChange={() => onToggle(r.id)} /></td>
          <td>{r.id}</td>
          <td><span className="stcell"><Tag status={r.status} row />{r.work && WORK_LABEL[r.work.state] && <WorkTag state={r.work.state} />}</span></td>
          <td>{r.days}d</td>
          <td><span className="tag info"><Repeat1 size={16} />{r.stage}</span></td>
          <td><button className="plink" onClick={notifyNoop}>{r.patient}</button></td>
          <td>{r.provider}</td>
          <td>{r.dos}</td>
          <td><span className="ins"><CircleCheck size={16} />{r.payer}</span></td>
          <td className="asg-c"><button className="asgb" aria-label={"Assigned to " + dir[r.assignee].name + ", change assignee"} onClick={(e) => onAssignClick(e.currentTarget, [r.id])}><Avatar agent={dir[r.assignee]} /></button></td>
        </tr>
        {isOpen && (
          <tr className={"myctx" + (leaving && leaving.has(r.id) ? " leaving" : "")}>
            <td colSpan={COLS.length + 3}>
              {r.work && dir[r.work.agentId] ? <AgentWorkPanel c={r} agent={dir[r.work.agentId]} brief={b} events={activity.filter((e) => e.claimId === r.id).sort((x, y) => x.t - y.t)} onDecide={onDecide} notify={notify} goAgent={goAgent} /> : (
              <div className="mypanel" id={"panel-" + r.id} tabIndex={-1} role="region" aria-label={"Claim " + r.id + " details"}>
                <div className="mp-l">
                  <h3>Where things stand</h3><p>{segs(b.stand, notify)}</p>
                  <h3>What to do next</h3><p>{segs(b.next, notify)}</p>
                </div>
                <div className="mp-r" aria-label="Suggested actions">
                  {b.actions.map((a, i) => (
                    <ActionStep key={i} a={a} vote={votes[r.id + ":" + i]} onVote={(v) => onVote(r.id + ":" + i, v)} notify={notify}
                      mode={i === 0 ? (st === 0 ? "active" : "done") : st === 0 ? "waiting" : st === 1 ? "active" : "done"}
                      onAccept={(kb) => onAccept(r, i, a, kb)} />
                  ))}
                </div>
              </div>)}
            </td>
          </tr>
        )}
      </React.Fragment>
    );
  };
  return (
    <div className="clwrap">
      <table className="cltbl mytbl" id="claims-list" aria-busy={state === "loading"} onKeyDown={onTableKey}>
        <thead>
          <tr>
            <th className="exp" />
            <th className="sel"><Cb label="Select all claims" checked={rows.length > 0 && nSel === rows.length} indeterminate={nSel > 0 && nSel < rows.length} disabled={state !== "live"} onChange={onToggleAll} /></th>
            {COLS.map(([k, l, w]) => <th key={k} style={{ minWidth: w, width: w }}>{l}</th>)}
            <th className="asg-h">Assignee</th>
          </tr>
        </thead>
        <tbody>
          {state === "loading" && (
            <>
              <tr className="clgrp"><td className="exp" /><td className="sel" /><td colSpan={COLS.length}><div className="clgin"><Bar w={28} /><Bar w={110} /><Bar w={180} /><Bar w={130} /></div></td><td className="asg-c"><Bar w={44} /></td></tr>
              {SKEL.map((r, i) => (
                <tr key={i} className="clrow skel">
                  <td className="exp" /><td className="sel" />
                  {r.map((w, j) => <td key={j}>{j === 0 ? <span className="muted">-</span> : <Bar w={w} />}</td>)}
                  <td className="asg-c"><Bar w={28} /></td>
                </tr>
              ))}
            </>
          )}
          {state === "error" && <tr className="clempty"><td colSpan={COLS.length + 3}><div className="empty err" role="alert"><span className="err-ic"><CircleAlert size={20} /></span><b>Claims could not be loaded.</b><button className="link" onClick={onRetry}>Try again</button></div></td></tr>}
          {state === "empty" && <tr className="clempty"><td colSpan={COLS.length + 3}><div className="empty"><SearchX size={20} /><b>No claims are assigned to you.</b><span>Claims you assign to yourself show up here.</span></div></td></tr>}
          {state === "live" && groups.map((g, gi) => {
            const isOpen = !!gOpen[g.key];
            const gSel = g.rows.filter((r) => sel.has(r.id)).length;
            return (
              <React.Fragment key={g.key}>
                {gi > 0 && (isOpen || !!gOpen[groups[gi - 1].key]) && <tr className="grpgap" aria-hidden="true"><td colSpan={COLS.length + 3} /></tr>} {/* space only around an open group, so collapsed groups read as one list */}
                <tr className={"clgrp" + (isOpen ? " open" : "")}>
                  <td className="exp"><button className="ibtn" aria-label={isOpen ? "Collapse group" : "Expand group"} aria-expanded={isOpen} onClick={() => onToggleGroupOpen(g.key)}><ChevronDown size={18} className={isOpen ? "" : "rot"} /></button></td>
                  <td className="sel"><Cb label={"Select all in " + g.status} checked={gSel === g.rows.length} indeterminate={gSel > 0 && gSel < g.rows.length} onChange={() => onToggleGroup(g)} /></td>
                  <td colSpan={COLS.length}>
                    <GroupLead g={g} />
                  </td>
                  <td className="asg-c"><AssigneeStack dir={dir} ids={g.rows.map((r) => r.assignee).filter(Boolean)} /></td>
                </tr>
                {isOpen && g.rows.map(claimRows)}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AssignPopover({ anchor, ids, claims, list: all, onPick, onClose, agentsFull = [], available, onCreate }) {
  const [q, setQ] = useState(""), [chosen, setChosen] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    const down = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest("[data-assign-anchor]")) onClose(); };
    const key = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [onClose]);
  const target = claims.filter((c) => ids.includes(c.id)), n = target.length;
  const term = q.trim().toLowerCase();
  const list = all.filter((a) => a.name.toLowerCase().includes(term));
  const full = (a) => agentsFull.find((x) => x.id === a.id);
  const bots = list.filter((a) => a.kind === "agent" && (!available || available.includes(a.id))).sort((x, y) => (full(x) && full(x).paused ? 1 : 0) - (full(y) && full(y).paused ? 1 : 0));
  const people = list.filter((a) => a.kind === "person"), queues = list.filter((a) => a.kind === "queue");
  const open = (a) => claims.filter((c) => c.assignee === a.id).length;
  const owned = target.some((c) => c.assignee);
  const sel = chosen ? all.find((a) => a.id === chosen) : null;
  const W = 340, H = 460;
  const left = Math.min(Math.max(8, anchor.above ? anchor.left : anchor.right - W), window.innerWidth - W - 8);
  const style = anchor.above ? { left, bottom: window.innerHeight - anchor.top + 8 } : (anchor.bottom + H + 12 > window.innerHeight ? { left, bottom: window.innerHeight - anchor.top + 4 } : { left, top: anchor.bottom + 4 });
  const Row = ({ a }) => {
    const ag = full(a), paused = ag && ag.paused, on = chosen === a.id, all2 = target.length > 0 && target.every((c) => c.assignee === a.id);
    return (
      <button role="radio" aria-checked={on} disabled={paused} className={"apo-row" + (on ? " on" : "") + (paused ? " off" : "")} onClick={() => setChosen(a.id)} onDoubleClick={() => !paused && onPick(a, false)}>
        {ag ? <span className="apo-em" aria-hidden="true"><AgentMark color={agentColor(ag)} size={22} /></span> : <Avatar agent={a} />}
        <span className="apo-t"><span className="apo-n">{a.name}</span><span className="apo-m">{paused ? "Paused" : all2 ? "Already has these claims" : open(a) + (open(a) === 1 ? " claim" : " claims")}</span></span>
        <span className={"apo-rd" + (on ? " on" : "")} aria-hidden="true">{on && <i />}</span>
      </button>
    );
  };
  return (
    <div className="apo apo2" ref={ref} style={style} role="dialog" aria-label={"Assign " + n + (n === 1 ? " claim" : " claims")}>
      <div className="apo-hd"><b>Assign {n} {n === 1 ? "claim" : "claims"}</b></div>
      <div className="apo-s"><Search size={16} /><input autoFocus placeholder="Search agents and people" aria-label="Search agents and people" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && sel) onPick(sel, false); }} /></div>
      <div className="apo-l" role="radiogroup" aria-label="Assign to">
        <div className="apo-sec"><AgentEmblem size={14} animate={false} />Available agents</div>
        {bots.map((a) => <Row key={a.id} a={a} />)}
        {!bots.length && <div className="apo-none sm">{term ? "No agents match." : "No agents yet. Create one for work like this."}</div>}
        {onCreate && <button className="apo-row apo-new" onClick={() => onCreate(n)}><span className="apo-em new" aria-hidden="true"><Plus size={16} /></span><span className="apo-t"><span className="apo-n">Create a new agent</span><span className="apo-m">Set one up for work like this</span></span><ChevronRight size={16} aria-hidden="true" /></button>}
        {people.length > 0 && <div className="apo-sec">Team members</div>}
        {people.map((a) => <Row key={a.id} a={a} />)}
        {queues.length > 0 && <div className="apo-sec">Queues</div>}
        {queues.map((a) => <Row key={a.id} a={a} />)}
        {!list.length && <div className="apo-none">No one matches "{q}".</div>}
      </div>
      <div className="apo-f">
        {owned ? <button className="btn-ter" onClick={() => onPick({ id: null, name: "" }, true)}>Unassign</button> : <span />}
        <span className="grow" />
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn primary" disabled={!sel} onClick={() => onPick(sel, false)}>{sel ? "Assign to " + sel.name.replace(" (you)", "") : "Assign"}</button>
      </div>
    </div>
  );
}

function BulkBar({ n, onAssign, onAsk, onClear }) {
  return (
    <div className="bulk" role="region" aria-label="Bulk actions">
      <span className="bulk-tab">Bulk Actions</span>
      <span className="bulk-n">{n} Selected</span>
      <span className="bulk-sep" />
      <button className="bulk-btn" data-assign-anchor onClick={(e) => onAssign(e.currentTarget)}><UserPlus size={16} />Assign</button>
      <button className="bulk-btn" onClick={onAsk}><Sparkles size={16} />Ask Athelas AI</button>
      <button className="bulk-btn" onClick={onAsk}><Command size={16} />More Actions</button>
      <button className="bulk-x" aria-label="Clear selection" onClick={onClear}><X size={18} /></button>
    </div>
  );
}

function DemoSwitch({ value, onChange }) {
  return (
    <label className="demo">
      <span>Demo state</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Demo state">
        <option value="live">Live data</option><option value="loading">Loading</option><option value="empty">Empty</option><option value="clear">All clear</option><option value="error">Error</option>
      </select>
    </label>
  );
}

function ClaimsPage({ activity = [], notify, claims, agents, assign, review, editProposal, sendChat, intent, clearIntent, goAgent, myStep, onMyStep, myGone, onMyGone, onFullDenialsDone, agentViews = [], jump, onCreateAgent, initialTab, onTabChange }) {
  const assignees = [...AGENTS, ...agents.map(toAssignee)];
  const dir = Object.fromEntries(assignees.map((a) => [a.id, a]));
  const [tab, setTab] = useState(() => initialTab || "mine"); /* My Claims is the default tab; coming back keeps the view you left */
  useEffect(() => { if (onTabChange) onTabChange(tab); }, [tab]);
  const [agentF, setAgentF] = useState(null); /* Agent work: all agents, or one */
  const [leaving, setLeaving] = useState(() => new Set()); /* claims sliding out after their last step */
  const isMine = (c) => c.assignee === ME || (c.owner === ME && !!c.work && agentViews.some((a) => a.id === c.work.agentId)); /* yours, or handed by you to an agent that is set up */
  const jumped = useRef(null);
  useEffect(() => {
    if (!jump || jumped.current === jump.n) return; jumped.current = jump.n;
    const mine = claims.filter((c) => isMine(c) && c.work && c.work.agentId === jump.agentId && !myGone.includes(c.id));
    if (mine.length) { setTab("mine"); const c = mine[0]; setMyOpen({ [c.group]: true }); setRowOpen((o) => ({ ...o, [c.id]: true })); }
    else { setTab("workable"); setFAssignee(jump.agentId ? [jump.agentId] : null); setFiltersOpen(true); setOpen(Object.fromEntries(GROUPS.map((g) => [g.key, true]))); }
  }, [jump && jump.n]); /* an agent's claims: in My Claims when you handed them over, otherwise Workable Claims filtered to that agent */
  const byAgent = (c, id) => !!(c.work && agentViews.some((a) => a.id === c.work.agentId) && (!id || c.work.agentId === id));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [fAssignee, setFAssignee] = useState(null);
  const [sel, setSel] = useState(() => new Set());
  const [open, setOpen] = useState({});
  const [demo, setDemo] = useState("live");
  const [busy, setBusy] = useState(true);
  const [pop, setPop] = useState(null); /* { anchor, ids, bulk } */
  const [card, setCard] = useState(null); /* { anchor, claim } */
  const [panelId, setPanelId] = useState(null);
  const [rowOpen, setRowOpen] = useState({}); /* My Claims: which claims are expanded */
  const [myOpen, setMyOpen] = useState({}); /* My Claims: which groups are expanded */
  const [votes, setVotes] = useState({});

  useEffect(() => { setBusy(true); setSel(new Set()); setPop(null); setCard(null); const t = setTimeout(() => setBusy(false), 650); return () => clearTimeout(t); }, [tab, demo]);

  /* arriving from an agent page: filter to that agent and/or open a claim */
  useEffect(() => {
    if (!intent) return;
    if (intent.assignee) {
      setFAssignee([intent.assignee]); setFiltersOpen(true); setTab("workable");
      const keys = GROUPS.filter((g) => claims.some((c) => c.group === g.key && c.assignee === intent.assignee)).map((g) => g.key);
      setOpen((o) => ({ ...o, ...Object.fromEntries(keys.map((k) => [k, true])) }));
    }
    if (intent.claim) {
      const c = claims.find((x) => x.id === intent.claim);
      if (!intent.assignee) setFAssignee(null);
      if (c) setOpen((o) => ({ ...o, [c.group]: true }));
      if (CLAIMS_PANEL) setPanelId(intent.claim);
    }
    clearIntent();
  }, [intent]);

  const passAssignee = (c) => !fAssignee || fAssignee.length === 0 || fAssignee.includes(c.assignee);
  const inTab = (c) => (tab === "mine" ? isMine(c) : tab === "under" ? false : tab === "agents" ? byAgent(c, null) : true) && passAssignee(c);
  const groups = GROUPS.map((g) => {
    const rows = claims.filter((c) => c.group === g.key && inTab(c));
    return { ...g, rows, total: tab === "mine" || tab === "agents" || fAssignee ? rows.reduce((s, r) => s + r.amount, 0) : g.amount, count: tab === "mine" || tab === "agents" || fAssignee ? String(rows.length) : g.count };
  }).filter((g) => g.rows.length);
  const needRank = (c) => (c.work && c.work.state === "working" ? 1 : c.work && c.work.state !== "ready" ? 2 : 0); /* what needs you first, then agents still working */
  const mineList = claims.filter((c) => isMine(c) && !myGone.includes(c.id) && passAssignee(c));
  const state = demo === "clear" ? (tab === "mine" ? "clear" : "live") : demo !== "live" ? demo : busy ? "loading" : (tab === "mine" ? mineList.length : groups.length) ? "live" : "empty";
  const rows = tab === "mine" ? mineList : groups.flatMap((g) => g.rows);
  /* the first claim in My Claims opens by default, and the next one opens when it is solved */
  const myGroups = [...GROUPS].sort((a, b) => (b.key === "g17") - (a.key === "g17")).map((g) => {
    const rs = mineList.filter((c) => c.group === g.key).map((c, i) => [c, i]).sort((a, b) => needRank(a[0]) - needRank(b[0]) || a[1] - b[1]).map((x) => x[0]);
    return { ...g, rows: rs, total: rs.reduce((t, r) => t + r.amount, 0), count: String(rs.length) };
  }).filter((g) => g.rows.length);
  const firstG = tab === "mine" && myGroups.length ? myGroups[0] : null;
  const firstId = firstG ? firstG.rows[0].id : null;
  useEffect(() => { if (firstG) { setMyOpen({ [firstG.key]: true }); setRowOpen((o) => ({ ...o, [firstId]: true })); } }, [firstId]);
  /* when the group you are working in is finished, the next group opens with its first claim */
  const keysStr = myGroups.map((g) => g.key).join(",");
  const prevGroups = useRef({ keys: [], open: null });
  useEffect(() => {
    const keys = myGroups.map((g) => g.key), prev = prevGroups.current;
    if (tab === "mine" && prev.open && !keys.includes(prev.open) && keys.length) {
      const at = prev.keys.indexOf(prev.open);
      const next = myGroups.find((g) => prev.keys.indexOf(g.key) > at) || myGroups[0];
      setMyOpen({ [next.key]: true }); setRowOpen((o) => ({ ...o, [next.rows[0].id]: true }));
      prevGroups.current = { keys, open: next.key };
      return;
    }
    prevGroups.current = { keys, open: Object.keys(myOpen).find((k) => myOpen[k]) || null };
  }, [keysStr, myOpen]);
  const toggleMyGroup = (g) => setSel((p) => { const n = new Set(p); const all = g.rows.every((r) => n.has(r.id)); g.rows.forEach((r) => (all ? n.delete(r.id) : n.add(r.id))); return n; });
  /* when the last Full Denial in My Claims is solved, the app offers to build an agent */
  useEffect(() => {
    const full = claims.filter((x) => x.status === "Full Denials");
    const doneFull = full.filter((x) => myGone.includes(x.id)).length;
    const left = full.filter((x) => x.assignee === ME && !myGone.includes(x.id)).length;
    if (doneFull > 0 && left === 0) onFullDenialsDone(doneFull);
  }, [myGone]);
  /* keyboard: a claim opened with the keyboard moves focus into its panel */
  const toggleClaimOpen = (id, kb) => {
    const opening = !rowOpen[id];
    setRowOpen((o) => ({ ...o, [id]: !o[id] }));
    if (kb && opening) setTimeout(() => { const el = document.getElementById("panel-" + id); if (el) el.focus(); }, 30);
  };
  const jumpToList = (e) => { e.preventDefault(); const b = document.querySelector(".clwrap tbody .exp .ibtn"); if (b) b.focus(); };
  const onTableKey = (e) => {
    const t = e.target;
    if (!t.matches || !t.matches("tbody .exp .ibtn")) return;
    const stops = [...e.currentTarget.querySelectorAll("tbody .exp .ibtn")], i = stops.indexOf(t);
    if (i < 0) return;
    const go = (n) => { const el = stops[Math.max(0, Math.min(stops.length - 1, n))]; if (el) { e.preventDefault(); el.focus(); el.scrollIntoView({ block: "nearest" }); } };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(stops.length - 1);
    else if (e.key === "ArrowRight" && t.getAttribute("aria-expanded") === "false") { e.preventDefault(); t.click(); }
    else if (e.key === "ArrowLeft" && t.getAttribute("aria-expanded") === "true") { e.preventDefault(); t.click(); }
  };
  /* presentation mode hides the Demo state pill: open the page with ?present, or press Shift+P */
  const [present, setPresent] = useState(() => /[?&]present(=|&|$)/.test(window.location.search));
  useEffect(() => {
    const h = (e) => { const tg = e.target; if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "p" && !(tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable))) setPresent((v) => !v); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, []);
  /* Accept the first action: the second activates. Accept the second: the claim leaves the list. */
  const acceptStep = (c, i, a, kb) => {
    if (i === 0) { onMyStep(c.id, 1); notify("Accepted: " + a.title); if (kb) setTimeout(() => { const b = document.querySelector("#panel-" + c.id + " .st-active .btn.primary"); if (b) b.focus(); }, 80); return; }
    onMyStep(c.id, 2); notify("Accepted: " + a.title + ". Claim " + c.id + " is done and leaves My Claims. Nothing was sent in this prototype.");
    setLeaving((p) => new Set([...p, c.id]));
    setTimeout(() => { onMyGone(c.id); setLeaving((p) => { const n = new Set(p); n.delete(c.id); return n; }); setSel((p) => { const n = new Set(p); n.delete(c.id); return n; });
      if (kb) setTimeout(() => { const el = document.querySelector(".mypanel") || document.querySelector(".mytbl tbody .exp .ibtn"); if (el) el.focus(); }, 150); }, 700);
  };

  const decideAgent = (c, decision) => {
    review([c.id], decision);
    setLeaving((p) => new Set([...p, c.id]));
    setTimeout(() => { onMyGone(c.id); setLeaving((p) => { const n = new Set(p); n.delete(c.id); return n; }); setSel((p) => { const n = new Set(p); n.delete(c.id); return n; }); }, 700);
  };
  const toggle = (id) => setSel((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleGroup = (g) => setSel((p) => { const n = new Set(p); const all = g.rows.every((r) => n.has(r.id)); g.rows.forEach((r) => (all ? n.delete(r.id) : n.add(r.id))); return n; });
  const toggleAll = () => setSel((p) => (rows.every((r) => p.has(r.id)) ? new Set() : new Set(rows.map((r) => r.id))));
  const rect = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
  const openAssign = (el, ids, bulk) => { setCard(null); setPop({ anchor: { ...rect(el), above: !!bulk }, ids, bulk: !!bulk }); };
  const openAgent = (el, claim) => { setPop(null); setCard({ anchor: rect(el), claim }); };
  const pick = (agent, wasAll) => {
    const ids = pop.ids, n = ids.length;
    assign(ids, wasAll ? null : agent.id, false);
    notify(wasAll ? `Unassigned ${n} ${n === 1 ? "claim" : "claims"}` : `Assigned ${n} ${n === 1 ? "claim" : "claims"} to ${agent.name.replace(" (you)", "")}`);
    if (pop.bulk) setSel(new Set());
    setPop(null);
  };
  const panelClaim = CLAIMS_PANEL && panelId ? claims.find((c) => c.id === panelId) : null;

  return (
    <div className="clpage">
      <a className="skip" href="#claims-list" onClick={jumpToList}>Jump to claims list</a>
      <div className="cl-top">
        <ClaimsTabs value={tab} onChange={setTab} notify={notify} />
        <div className="cl-act">
          <ToggleButton icon="filter" label={filtersOpen ? "Hide filters" : "Show filters"} on={filtersOpen} dot={!filtersOpen && fAssignee !== null} onClick={() => setFiltersOpen(!filtersOpen)} />
          <ToggleButton icon="settings" label="Table settings" onClick={notify} />
          <span className="cl-div" />
          <ToggleButton icon="history" label="History" onClick={notify} />
          <ToggleButton icon="download" label="Export claims" onClick={notify} />
          <ToggleButton icon="chart" label="Analytics" onClick={notify} />
          <button className="btn primary" onClick={notify}><FigIcon name="add" size={18} />Create Claim</button>
        </div>
      </div>
      {filtersOpen && <FilterRow assignees={assignees} value={fAssignee} onChange={setFAssignee} onHide={() => setFiltersOpen(false)} />}
      {tab === "mine" ? (
        <MyClaimsTable leaving={leaving} state={state} groups={state === "live" ? myGroups : []} sel={sel} onToggle={toggle} onToggleGroup={toggleMyGroup} onToggleAll={toggleAll} dir={dir}
          gOpen={myOpen} onToggleGroupOpen={(k) => setMyOpen((o) => (o[k] ? {} : { [k]: true }))} open={rowOpen} onToggleOpen={toggleClaimOpen} step={myStep} onAccept={acceptStep} onRetry={() => setDemo("live")} onTableKey={onTableKey}
          votes={votes} onVote={(k, v) => setVotes((p) => ({ ...p, [k]: p[k] === v ? null : v }))} activity={activity} onDecide={decideAgent} goAgent={goAgent}
          onAssignClick={(el, ids) => openAssign(el, ids, false)} notify={notify} allDone={myGone.length > 0} claims={claims} goneIds={myGone} onWorkable={() => setTab("workable")} />
      ) : (
        <ClaimsTable state={state} groups={state === "live" ? groups : []} sel={sel} open={open} tab={tab} dir={dir}
          onOpen={(k) => setOpen((o) => ({ ...o, [k]: !o[k] }))} onToggle={toggle} onToggleGroup={toggleGroup} onToggleAll={toggleAll}
          onAssignClick={(el, ids) => openAssign(el, ids, false)} onAgentClick={openAgent} onOpenClaim={setPanelId} canOpen={CLAIMS_PANEL} onRetry={() => setDemo("live")} />
      )}
      {sel.size > 0 && state === "live" && <BulkBar n={sel.size} onAssign={(el) => openAssign(el, [...sel], true)} onAsk={notify} onClear={() => { setSel(new Set()); setPop(null); }} />}
      {pop && <AssignPopover anchor={pop.anchor} ids={pop.ids} claims={claims} list={assignees} agentsFull={agents} available={agentViews.map((a) => a.id)} onCreate={onCreateAgent ? () => { setPop(null); onCreateAgent(); } : null} onPick={pick} onClose={() => setPop(null)} />}
      {card && <AgentCard anchor={card.anchor} agent={dir[card.claim.assignee]} claim={card.claim} onClose={() => setCard(null)}
        onOpen={() => { setCard(null); goAgent(card.claim.assignee); }}
        onChange={(e) => { const c = card; setCard(null); setPop({ anchor: { ...c.anchor, above: false }, ids: [c.claim.id], bulk: false }); }} />}
      {panelClaim && <ClaimPanel claim={panelClaim} dir={dir} onClose={() => setPanelId(null)} onReview={review} onEdit={editProposal} onChat={sendChat} goAgent={goAgent} />}
      
    </div>
  );
}

/* ---------- Agent pages (layout follows the Claude Projects page) ---------- */

function InstructionsCard({ agent, onSave, skills }) {
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState(agent.instructions);
  useEffect(() => { setText(agent.instructions); setEdit(false); }, [agent.id]);
  return (
    <section className="ag-sec">
      <div className="ag-h"><h2>Instructions</h2><button className="ibtn" aria-label={agent.instructions ? "Edit instructions" : "Add instructions"} onClick={() => setEdit(true)}>{agent.instructions ? <Pencil size={16} /> : <Plus size={18} />}</button></div>
      {edit ? (
        <>
          <SkillTextarea label="Instructions" autoFocus skills={skills || []} value={text} onChange={setText} rows={9} />
          <div className="sl-hint">Type <kbd>/</kbd> to use a skill.</div>
          <div className="ag-btns"><button className="btn" onClick={() => { setText(agent.instructions); setEdit(false); }}>Cancel</button><button className="btn primary" onClick={() => { onSave(text.trim()); setEdit(false); }}>Save</button></div>
        </>
      ) : agent.instructions ? <p className="ag-clamp">{agent.instructions}</p> : <p className="ag-muted">Add instructions to tailor how this agent works.</p>}
    </section>
  );
}

function RuleCard({ agent, onRule, notify }) {
  const r = agent.rule;
  return (
    <section className="ag-sec">
      <div className="ag-h"><h2>Auto-assign</h2>{r && <button className={"sw" + (r.on ? " on" : "")} role="switch" aria-checked={r.on} aria-label="Auto-assign" onClick={() => onRule({ ...r, on: !r.on })}><span /></button>}</div>
      {r ? (
        <p className="ag-rule">When a <select aria-label="Payer group" value={r.payer} onChange={(e) => onRule({ ...r, payer: e.target.value })}>{PAYER_GROUPS.map((g) => <option key={g}>{g}</option>)}</select> claim needs action, assign it to {agent.name}.</p>
      ) : (
        <><p className="ag-muted">Send claims to this agent automatically.</p><button className="link" onClick={() => onRule({ payer: "Medicare", on: false })}>Add rule</button></>
      )}
    </section>
  );
}

function ContextCard({ agent, onAdd, onRemove }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const add = () => { if (!name.trim()) return; onAdd(name.trim()); setName(""); setAdding(false); };
  return (
    <section className="ag-sec">
      <div className="ag-h"><h2>Context</h2><button className="ibtn" aria-label="Add context" onClick={() => setAdding(true)}><Plus size={18} /></button></div>
      {adding && (
        <div className="ag-add"><input autoFocus aria-label="Document name" placeholder="Document name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") add(); if (e.key === "Escape") setAdding(false); }} /><button className="btn primary" disabled={!name.trim()} onClick={add}>Add</button></div>
      )}
      {agent.context.length ? (
        <ul className="ag-docs">{agent.context.map((d) => (
          <li key={d}><FileText size={16} /><span>{d}</span><button className="ibtn rm" aria-label={"Remove " + d} onClick={() => onRemove(d)}><X size={16} /></button></li>
        ))}</ul>
      ) : <div className="ag-drop"><FileText size={20} /><span>Add PDFs, documents, or other text this agent should know.</span></div>}
    </section>
  );
}

function TaskBar({ n, onApprove, onClear }) {
  return (
    <div className="bulk" role="region" aria-label="Bulk actions">
      <span className="bulk-tab">Bulk Actions</span>
      <span className="bulk-n">{n} Selected</span>
      <span className="bulk-sep" />
      <button className="bulk-btn primary" onClick={onApprove}>Approve {n}</button>
      <button className="bulk-x" aria-label="Clear selection" onClick={onClear}><X size={18} /></button>
    </div>
  );
}

function TriggersCard({ agent, onChange }) {
  const fb = useRef(null);
  if (!fb.current) fb.current = defaultTriggers(); /* agents made before triggers existed start from the default */
  const list = agent.triggers || fb.current;
  return (
    <section className="ag-sec">
      <div className="ag-h"><h2>Triggers</h2></div>
      <div className="tg tg-side">
        {list.length === 0 && <p className="ag-muted">No triggers. This agent only runs when you ask it to.</p>}
        {list.map((t) => <TriggerRow key={t.id} t={t} onChange={(nt) => onChange(list.map((x) => (x.id === t.id ? nt : x)))} onDelete={() => onChange(list.filter((x) => x.id !== t.id))} />)}
        <div><AddTrigger onAdd={(type) => onChange([...list, newTrigger(type)])} /></div>
      </div>
    </section>
  );
}
function SkillsCard({ skills, onManage }) {
  return (
    <section className="ag-sec">
      <div className="ag-h"><h2>Skills</h2><button className="link" onClick={onManage}>Manage</button></div>
      {skills.length === 0 ? <p className="ag-muted">No skills yet.</p> : <ul className="ag-docs ag-skills">{skills.map((k) => <li key={k.id}><Zap size={16} /><span>{k.name}</span>{k.shared && <em className="sk-tag">All agents</em>}</li>)}</ul>}
      <p className="ag-muted">Skills you create or add are available to every agent.</p>
    </section>
  );
}
const SHOW_CONFIG = false; /* the configuration panel on the agent page is hidden for now */
function AgentPage({ agent, claims, activity, dir, onUpdate, onRule, onApprove, onReview, onEdit, onChat, goClaims, notify, skills, onManageSkills, pickSkills, agents, cat, threads, onBack, onOpenThread, onNewThread, gen, onGen, goPA, pa, paStep, onPaAccept, focus, onFocused, embedded, ruleTips, rules, onAddRule, onSkipRule, onDropRule, onEditAgent, onDuplicate, onDeleteAgent, onPause }) {
  const [askDel, setAskDel] = useState(false);
  const [tab, setTab] = useState("tasks"); /* an agent opens on its Activity, the grouped table of its tasks */
  const [panelId, setPanelId] = useState(null);
  const [sel, setSel] = useState(() => new Set());
  const [confirm, setConfirm] = useState(false);
  const [, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 5000); return () => clearInterval(t); }, []);
  const mine = claims.filter((c) => c.assignee === agent.id && c.work && WORK_LABEL[c.work.state]);
  const ready = mine.filter((c) => c.work.state === "ready");
  const selected = ready.filter((c) => sel.has(c.id));
  const allT = buildTasks(claims, activity, agents, gen || {}, pa || []), agentTasks = allT.filter((t) => t.agent.id === agent.id);
  const u = agentU(agent, allT), pct = u.total ? Math.round((u.done / u.total) * 100) : 0;
  const state = agent.paused ? "Paused" : mine.some((c) => c.work.state === "working") ? "Running" : u.review > 0 ? "Waiting on you" : "Idle";
  const [q, setQ] = useState("");
  const f0 = focus && focus.agentId === agent.id ? focus.taskId : null; /* a task opened from Live activity */
  const [pipeShut, setPipeShut] = useState(() => { const s = new Set(["needs", "reviewed", "working", "queued", "done"]); /* every group starts collapsed, as in the Hub cards */ if (f0) { const t = buildTasks(claims, activity, agents, gen || {}, pa || []).find((x) => x.id === f0); if (t) s.delete(t.grp); } return s; }); /* the tasks that need you start open, and the group of the task you came for */
  const [rowOpen, setRowOpen] = useState(() => new Set(f0 ? [f0] : [])); /* which tasks are expanded, like the claims in My Claims */
  useEffect(() => { if (!f0) return; const t = setTimeout(() => { const el = document.getElementById("row-" + f0) || document.getElementById("parow-" + f0.replace(/^pa-/, "")); if (el) el.scrollIntoView({ block: "center" }); onFocused && onFocused(); }, 150); return () => clearTimeout(t); }, []);
  const toggleRow = (id) => setRowOpen((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const switchTab = (k) => { setTab(k); setQ(""); };
  const qq = q.trim().toLowerCase();
  const lastText = (c) => { const m = c.msgs[c.msgs.length - 1]; return m ? m.text || (m.card && m.card.title) || "" : "No messages yet"; };
  const tRows = threads.filter((c) => !qq || (c.name + " " + lastText(c)).toLowerCase().includes(qq));
  const kTasks = agentTasks.filter((t) => !qq || ((t.ref || t.claim.id) + " " + t.claim.patient + " " + (t.subject || t.claim.payer) + " " + (t.title || t.type)).toLowerCase().includes(qq));
  const toggle = (id) => setSel((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allReady = ready.length > 0 && selected.length === ready.length;
  const byType = selected.reduce((m, c) => { m[c.work.type] = (m[c.work.type] || 0) + 1; return m; }, {});
  const approve = () => { onApprove(selected.map((c) => c.id)); setSel(new Set()); setConfirm(false); };
  return (
    <div className={"ag agd" + (embedded ? " emb" : "")} style={{ "--ac": catTint(cat)[2] }}>
      <div className={"ag-grid" + (SHOW_CONFIG ? "" : " solo")}>
        <div className="ag-main">
          {!embedded && (
            <div className="adp-h">
              <div className="adp-t">
                <div className="adp-tl"><h1>{agent.name}</h1><span className={"pl-pill " + (agent.paused ? "grey" : u.review > 0 ? "amber" : state === "Running" ? "green" : "grey")}><i />{agent.paused ? "Paused" : u.review > 0 ? "Needs you" : state === "Running" ? "Live" : "Idle"}</span></div>
                {agent.description && <p className="adp-d">{agent.description}</p>}
              </div>
              <span className="grow" />
              {(onPause || onDuplicate || onDeleteAgent) && (
                <ExtMenu label={"More actions for " + agent.name} icon={MoreHorizontal}>{(close) => (
                  <div className="xm-sec adp-menu">
                    {onPause && <button className="xm-ck" onClick={() => { close(); onPause(); }}>{agent.paused ? <Play size={14} /> : <Pause size={14} />}{agent.paused ? "Resume" : "Pause"}</button>}
                    {onDuplicate && <button className="xm-ck" onClick={() => { close(); onDuplicate(); }}><Copy size={14} />Duplicate</button>}
                    {onDeleteAgent && <button className="xm-ck danger" onClick={() => { close(); setAskDel(true); }}><Trash2 size={14} />Delete</button>}
                  </div>
                )}</ExtMenu>
              )}
            </div>
          )}
          {askDel && <Dialog title={"Delete " + agent.name + "?"} confirmLabel="Delete agent" onCancel={() => setAskDel(false)} onConfirm={() => { setAskDel(false); onDeleteAgent(); }}><p>Its {mine.length} {mine.length === 1 ? "claim goes" : "claims go"} back unassigned and its threads are removed. This cannot be undone.</p></Dialog>}
          {!embedded && (
          <div className="hub-stats agd-stats">
            {[["Worked", u.worked, Zap, "Tasks this agent has worked on"], ["Queue", u.queue, Clock, "Tasks waiting or in progress"], ["Review", u.review, ClipboardCheck, "Results waiting for your review"], ["Completion", pct + "%", CircleCheck, "The share of its tasks that are finished and reviewed"]].map(([l, v, I, tip]) => <div key={l} className="hub-stat" title={tip}><span className="hub-ic"><I size={16} /></span><span className="hub-sl">{l}</span><b>{v}</b></div>)}
          </div>
          )}
          <div className={embedded ? "" : "adp-grid"}><div className="adp-left">
          <DsTableHeader
            views={<DsTabs label="Agent views" value={tab} onChange={switchTab} tabs={[["tasks", "Tasks"], ["threads", "Threads (" + threads.length + ")"]]} />}
            actions={tab === "threads" ? <button className="btn primary" onClick={() => onNewThread(agent)}>New thread</button> : <button className="btn primary" onClick={() => (agent.id === "prior-auth" ? goPA() : goClaims(agent.id))}>{agent.id === "prior-auth" ? "View in Prior Authorizations" : "View in Claims"}</button>}
            search={<label className="ds-search"><input aria-label={"Search " + (tab === "tasks" ? "activity" : "threads")} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} /><Search size={16} /></label>}
          />
          {tab === "tasks" && ((ruleTips || []).length > 0 || (rules || []).length > 0) && (
            <div className="rl-box">
              {(ruleTips || []).map((s) => (
                <div key={s.type} className="rl-tip" role="status">
                  <span className="rl-ic" aria-hidden="true"><Zap size={16} /></span>
                  <div className="rl-tx"><b>Make it a rule?</b><span>You approved {s.n} {s.type.toLowerCase()} results from {agent.name} without changes. {agent.name} could approve these on its own, and you would still see each one in Done.{s.wait > 0 ? " It would also approve the " + s.wait + " waiting now." : ""}</span></div>
                  <div className="rl-act"><button className="btn primary" onClick={() => onAddRule(s.type)}>Create rule</button><button className="btn-ter" onClick={() => onSkipRule(s.type)}>Not now</button></div>
                </div>
              ))}
              {(rules || []).map((r) => (
                <div key={r.type} className="rl-on"><Zap size={14} aria-hidden="true" /><span>Rule on: {agent.name} approves {r.type.toLowerCase()} results on its own.</span><button className="btn-ter" onClick={() => onDropRule(r.type)}>Turn off</button></div>
              ))}
            </div>
          )}
          {tab === "threads" && (
            <div className="dt-box agd-box">
              <div className="dt-scroll">
                <table className="cltbl dt-t agd-t">
                  <colgroup><col style={{ width: 320 }} /><col /><col style={{ width: 150 }} /></colgroup>
                  <thead><tr><th>Thread</th><th>Last message</th><th>Type</th></tr></thead>
                  <tbody>{tRows.map((c) => (
                    <tr key={c.id} onClick={() => onOpenThread(c.id)}>
                      <td><span className="agd-tn"><MessageSquare size={16} /><button className="idlink" aria-label={"Open thread: " + c.name} onClick={(e) => { e.stopPropagation(); onOpenThread(c.id); }}>{c.name}</button></span></td>
                      <td className="dt-ev">{lastText(c)}</td>
                      <td>{c.setup ? "Configuration" : c.msgs.length + (c.msgs.length === 1 ? " message" : " messages")}</td>
                    </tr>
                  ))}</tbody>
                </table>
                {tRows.length === 0 && <div className="empty"><b>No threads match.</b><span>Try a different search.</span></div>}
              </div>
            </div>
          )}
          {tab === "tasks" && agent.id === "prior-auth" && (
            <div className="agd-box">
              <PaTable lean collapsed openId={f0 && f0.startsWith("pa-") ? f0.slice(3) : null} rows={(pa || []).filter((r) => !qq || (r.patient + " " + r.payer + " " + r.service + " " + (r.orders || []).join(" ")).toLowerCase().includes(qq))} step={paStep || {}} onAccept={onPaAccept} notify={notify} />
            </div>
          )}
          {tab === "tasks" && agent.id !== "prior-auth" && (
            <div className="agd-box">
              <PipelineBox onGen={onGen} expanded={rowOpen} onExpand={toggleRow} notify={notify} onReview={onReview} onEdit={onEdit} emptyTitle={agentTasks.length ? "No tasks match." : undefined} emptyText={agentTasks.length ? "Try a different search." : undefined} tasks={kTasks} forceOpen={!!qq} shut={pipeShut} setShut={setPipeShut} cols="agent" sel={sel} onToggle={toggle} allSel={allReady} someSel={selected.length > 0} onToggleAll={() => setSel(allReady ? new Set() : new Set(ready.map((c) => c.id)))} />
            </div>
          )}
          </div>
          {!embedded && <AgentSideCards agent={agent} known={(skills || []).map((k) => k.name)} onEdit={onEditAgent} />}
          </div>
        </div>
        {SHOW_CONFIG && (
        <aside className="ag-side" aria-label="Agent configuration">
          <InstructionsCard agent={agent} onSave={(t) => onUpdate({ instructions: t, skills: skillTokens(t, pickSkills || []) })} skills={pickSkills} />
          <RuleCard agent={agent} onRule={onRule} notify={notify} />
          <TriggersCard agent={agent} onChange={(triggers) => onUpdate({ triggers })} />
          <section className="ag-sec"><div className="ag-h"><h2>Memory</h2></div><p className="ag-muted">Memory will show here after the agent works a few claims.</p></section>
          <ContextCard agent={agent} onAdd={(n) => onUpdate({ context: [...agent.context, n] })} onRemove={(n) => onUpdate({ context: agent.context.filter((d) => d !== n) })} />
          <SkillsCard skills={skills || []} onManage={onManageSkills} />
        </aside>
        )}
      </div>
      {tab === "tasks" && selected.length > 0 && <TaskBar n={selected.length} onApprove={() => setConfirm(true)} onClear={() => setSel(new Set())} />}
      {confirm && (
        <Dialog title={`Approve ${selected.length} ${selected.length === 1 ? "result" : "results"}?`} confirmLabel={`Approve ${selected.length}`} onConfirm={approve} onCancel={() => setConfirm(false)}>
          <p>Your approval is saved in Activity. This prototype does not send or post anything, and the claims stay as they are.</p>
          <ul>{Object.entries(byType).map(([t, n]) => <li key={t}>{n} {t.toLowerCase()}{n === 1 ? "" : "s"}</li>)}</ul>
        </Dialog>
      )}
    </div>
  );
}

function Metrics({ items }) {
  return <span className="hx-m">{items.map(([l, v]) => <span key={l}><i>{l}</i> <b>{v}</b></span>)}</span>;
}
function AgentRow({ r, open, onToggle, activity, onOpen, onPause, onDelete }) {
  const { a, st, s: n } = r, k = st === "Waiting on schedule" ? "waiting" : st.toLowerCase();
  const done = n.worked ? Math.round(((n.worked - n.working) / n.worked) * 100) : 0;
  const Ic = AGENT_ICONS[a.icon];
  const events = activity.filter((e) => e.agentId === a.id).sort((x, y) => y.t - x.t);
  const why = {};
  activity.forEach((e) => { if (e.agentId === a.id && /-a-/.test(e.id)) why[e.text] = (why[e.text] || 0) + 1; });
  const reasons = Object.entries(why).sort((x, y) => y[1] - x[1]);
  const ruleLine = a.paused ? "This agent is paused, so it takes no new claims." : a.rule && a.rule.on ? "Auto-assign is on. Every " + a.rule.payer + " claim that needs action goes to " + a.name + "." : "Auto-assign is off. This agent only works claims that were assigned to it.";
  return (
    <div className={"hx-item" + (open ? " open" : "")}>
      <div className="hx-row hx-int" onClick={onToggle}>
        <button className="hx-main" aria-expanded={open} aria-controls={"hx-p-" + a.id} onClick={(e) => { e.stopPropagation(); onToggle(); }}>
          <span className="hx-tile">{Ic ? <Ic size={24} /> : <AgentEmblem size={24} animate={false} />}</span>
          <span className="hx-txt"><b className="hx-name">{a.name}</b><Metrics items={[["Claims worked", n.worked], ["Completed", done + "%"], ["Queue", n.working], ["Need review", n.ready]]} /></span>
        </button>
        <span className={"hc-st " + k}><i />{st}</span>
        <button className="btn" onClick={(e) => { e.stopPropagation(); onOpen(a); }}>Open</button>
      </div>
      {open && (
        <div className="hx-panels" id={"hx-p-" + a.id}>
          <section className="hx-pn" aria-label="What the system did">
            <h3>What the system did</h3>
            <p>{n.worked ? "Worked " + n.worked + (n.worked === 1 ? " claim" : " claims") + ". " + n.ready + " need your review and " + n.approved + " are approved." : "No claims worked yet."}{k === "waiting" ? " " + waitingText(a) : ""}</p>
            {events.length > 0 && <ul className="hx-ev">{events.slice(0, 4).map((e) => <li key={e.id}><span>{e.text}</span><em>Claim {e.claimId} &middot; {agoText(e.t)}</em></li>)}</ul>}
            {events.length > 4 && <button className="link" onClick={() => onOpen(a)}>See all activity</button>}
          </section>
          <section className="hx-pn" aria-label="Why these claims are yours">
            <h3>Why these claims are yours</h3>
            <p>{ruleLine}</p>
            {reasons.length > 0 ? <ul className="hx-why">{reasons.map(([txt, c]) => <li key={txt}><b>{c}</b><span>{txt}</span></li>)}</ul> : <p>No claims have been assigned yet.</p>}
          </section>
          <div className="hx-ft">
            <button className="btn" onClick={() => onPause(a)}>{a.paused ? <Play size={16} /> : <Pause size={16} />}{a.paused ? "Resume" : "Pause"}</button>
            <button className="btn" onClick={() => onDelete(a)}><Trash2 size={16} />Delete</button>
          </div>
        </div>
      )}
    </div>
  );
}
function PersonaSwitch({ value, onChange, onRestart, top }) {
  return (
    <div className={"persona" + (top ? " top" : "")} role="group" aria-label="Demo: view as">
      <span>View as</span>
      {[["biller", "Biller"], ["manager", "Billing manager"], ["frontdesk", "Front desk"]].map(([k, l]) => <button key={k} aria-pressed={value === k} className={value === k ? "on" : ""} onClick={() => onChange(k)}>{l}</button>)}
      {onRestart && <><span className="persona-sep" aria-hidden="true" /><button className="persona-ic" onClick={onRestart} aria-label="Restart onboarding" title="Restart onboarding"><RotateCcw size={14} /></button></>}
    </div>
  );
}
function ManagerPanels({ claims, agents, rows, myGone, onOpen, onPause, onOpenClaims }) {
  const un = claims.filter((c) => !c.assignee).length;
  const needs = rows.reduce((n, r) => n + r.s.ready, 0), top = [...rows].sort((x, y) => y.s.ready - x.s.ready)[0];
  const items = [];
  if (un) items.push({ id: "un", icon: Users, tone: "amber", title: "Assign " + un.toLocaleString() + " unowned claims", text: "Hand them to a biller or an agent", cta: "Assign", go: onOpenClaims });
  if (needs && top) items.push({ id: "rv", icon: ClipboardCheck, tone: "blue", title: "Review " + needs + " results", text: top.a.name + " has the most (" + top.s.ready + ")", cta: "Review", go: () => onOpen(top.a) });
  agents.filter((a) => a.paused).forEach((a) => items.push({ id: "p" + a.id, icon: Pause, tone: "gray", title: "Resume " + a.name, text: "Paused. It takes no new claims", cta: "Resume", go: () => onPause(a) }));
  const people = AGENTS.filter((a) => a.kind === "person").map((a) => {
    const you = a.id === ME;
    return { id: a.id, name: a.name.replace(" (you)", ""), init: a.init, you, open: claims.filter((c) => c.assignee === a.id && !(you && myGone.includes(c.id))).length, solved: you ? myGone.length : (hashId(a.id) % 9) + 2 };
  }).sort((x, y) => y.open - x.open);
  const max = Math.max(1, ...people.map((x) => x.open));
  return (
    <>
      <section className="mg-sec" aria-label="Needs your attention">
        <h2 className="hub-h2">Needs your attention</h2>
        {items.length ? (
          <ul className="mg-att">{items.map((i) => { const I = i.icon; return (
            <li key={i.id}><span className={"mg-ic " + i.tone}><I size={18} /></span><span className="mg-tx"><b>{i.title}</b><span>{i.text}</span></span><button className="btn" onClick={i.go}>{i.cta}</button></li>
          ); })}</ul>
        ) : <p className="ag-muted">All clear. Nothing needs you right now.</p>}
      </section>
      <section className="mg-sec" aria-label="Team workload">
        <h2 className="hub-h2">Team</h2>
        <table className="mg-tbl">
          <thead><tr><th>Biller</th><th>Open claims</th><th>Solved today</th></tr></thead>
          <tbody>{people.map((x) => (
            <tr key={x.id}>
              <td><span className="mg-who"><span className="mg-av">{x.init}</span>{x.name}{x.you && <em>you</em>}</span></td>
              <td><span className="mg-bar"><i style={{ width: Math.round((x.open / max) * 100) + "%" }} /></span><b>{x.open}</b></td>
              <td>{x.solved}</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
    </>
  );
}
/* ---------- Fleet Home: a dashboard whose widgets fit the window ---------- */
const AGENT_COLORS = ["#3b5bdb", "#0f9d78", "#d9822b", "#7c6bc4", "#c0396b", "#3b82a8"];
function FleetCard({ r, u, cat, onOpen, onPause, onAskDelete }) {
  const { a } = r, Ic = AGENT_ICONS[a.icon];
  const pct = u.total ? Math.round((u.done / u.total) * 100) : 0; /* finished and reviewed, out of everything it has been given */
  const run = !a.paused && r.s.working > 0, wait = !a.paused && !run && u.review > 0;
  const state = a.paused ? "Paused" : run ? "Running" : wait ? "Waiting on you" : "Idle";
  const tag = a.paused ? ["Paused", "grey"] : null; /* only a paused agent needs a word: the icon badge and the Review number say the rest */
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));
  return (
    <div className={"fc fc2" + (a.paused ? " off" : "")} style={{ "--ac": "var(--fg2)" }} onClick={() => onOpen(a)}>
      <div className="fc-h">
        <button className="fc-main" aria-label={"Open " + a.name + ". " + state + ". " + u.review + " need review."} onClick={(e) => { e.stopPropagation(); onOpen(a); }}>
          <span className="fc-ic big" title={cat || "No category"}><AgentMark color={agentColor(a)} size={40} /><i className={"fc-badge" + (run ? " run" : wait ? " wait" : "")} title={state} /></span>
          <span className="fc-t">
            <span className="fc-tl"><b title={a.name}>{a.name}</b>{tag && <em className={"fc-tag " + tag[1]}>{tag[0]}</em>}</span>
            <span className="fc-def" title={a.description || undefined}>{a.description || "No description yet"}</span>
            <span className="vh">{state}</span>
          </span>
        </button>
        <div className="pm" ref={ref} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <button className="ibtn" aria-label={"Actions for " + a.name} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><MoreHorizontal size={18} /></button>
          {open && (
            <ul className="pm-pop fc-menu" role="menu">
              <li><button role="menuitem" onClick={() => { setOpen(false); onOpen(a); }}>Open</button></li>
              <li><button role="menuitem" onClick={() => { setOpen(false); onPause(a); }}>{a.paused ? "Resume" : "Pause"}</button></li>
              <li><button role="menuitem" className="danger" onClick={() => { setOpen(false); onAskDelete(a); }}>Delete</button></li>
            </ul>
          )}
        </div>
      </div>
      <div className="fc-b">
        <dl className="fc-m"><div><dt>Worked</dt><dd>{u.worked}</dd></div><div><dt>Queue</dt><dd>{u.queue}</dd></div><div><dt>Review</dt><dd className={u.review > 0 ? "rv" : ""}>{u.review}</dd></div></dl>
        <div className="fc-cr" title="Completion: the share of this agent's tasks that are finished and reviewed. It stays below 100% while results are waiting for you.">
          <span>Completion</span>
          <b><em>{u.done} of {u.total} tasks</em>{pct}%</b>
          <div className="fc-bar" role="progressbar" aria-label="Completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: pct + "%" }} /></div>
        </div>
      </div>
    </div>
  );
}
function HomeAgentRow({ r, u, cat, open, onToggle, onPause, onAskDelete, children }) {
  const { a } = r;
  const pct = u.total ? Math.round((u.done / u.total) * 100) : 0;
  const run = !a.paused && r.s.working > 0, wait = !a.paused && !run && u.review > 0;
  const state = a.paused ? "Paused" : run ? "Running" : wait ? "Waiting on you" : "Idle";
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setMenu(false));
  const id = "agent-" + a.id;
  return (
    <div className={"fc fc2 fc3" + (open ? " open" : "") + (a.paused ? " off" : "")} id={id} style={{ "--ac": "var(--fg2)" }}>
      <div className="fc3-h" role="button" tabIndex={0} aria-expanded={open} aria-controls={id + "-b"} aria-label={"Open " + a.name + ". " + state + ". " + u.review + " need review."} onClick={onToggle} onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } }}>
        <span className="fc-ic big" title={cat || "No category"}><AgentMark color={agentColor(a)} size={28} /><i className={"fc-badge" + (run ? " run" : wait ? " wait" : "")} title={state} /></span>
        <div className="fc3-main">
          <span className="fc3-title"><b title={a.name}>{a.name}:</b><span className="fc3-desc" title={a.description || undefined}>{a.description || "No description yet"}</span>{a.paused && <em className="fc-tag grey">Paused</em>}</span>
          <span className="fc3-sub">
            <span>Worked <b>{u.worked}</b></span>
            <span>Queue <b>{u.queue}</b></span>
            <span>Review <b>{u.review}</b></span>
            <span title={"Completion: " + u.done + " of " + u.total + " tasks are finished and reviewed. It stays below 100% while results are waiting for you."}>Completion <b>{pct}%</b></span>
          </span>
        </div>
        <ChevronRight size={18} className="fc3-chev" aria-hidden="true" />
        <div className="pm" ref={ref} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <button className="ibtn" aria-label={"Actions for " + a.name} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreHorizontal size={18} /></button>
          {menu && (
            <ul className="pm-pop fc-menu" role="menu">
              <li><button role="menuitem" onClick={() => { setMenu(false); onPause(a); }}>{a.paused ? "Resume" : "Pause"}</button></li>
              <li><button role="menuitem" className="danger" onClick={() => { setMenu(false); onAskDelete(a); }}>Delete</button></li>
            </ul>
          )}
        </div>
      </div>
      {open && <div className="fc3-b" id={id + "-b"}>{children}</div>}
    </div>
  );
}
function AttentionWidget({ items, count, more }) {
  const n = count == null ? items.length : count;
  return (
    <section className="fl-w flat" aria-label="Needs your attention">
      <div className="dt-title"><h2>Needs your attention</h2><p>{n ? n + (n === 1 ? " task" : " tasks") : "Nothing needs you right now"}</p></div>
      <div className="fl-body">
        {items.length ? (
          <div className="hx-list">{items.map((i) => { const I = i.icon; return (
            <div key={i.id} className="hx-item"><div className="hx-row hx-int ar" onClick={i.go}>
              <button className="hx-main" aria-label={i.title + ". " + i.text + " " + i.cta} onClick={(e) => { e.stopPropagation(); i.go(); }}>
                <span className={"hx-tile " + i.tone} style={i.tint ? { background: i.tint[0], color: i.tint[2] } : undefined}><I size={20} /></span>
                <span className="hx-txt"><b className="hx-name">{i.title}</b><span className="hx-desc">{i.text}</span></span>
              </button>
              <span className="btn tpr-use" aria-hidden="true">{i.cta}</span>
            </div></div>
          ); })}</div>
        ) : <p className="ag-muted">All clear.</p>}
        {more && <button className="link ar-more" onClick={more.go}>{more.label}</button>}
      </div>
    </section>
  );
}
const TI_COLORS = { "Payment Posting": "#e8984f", "Decision Pending": "#4bb0c9", "Unsubmitted": "#e9c862", "Rejections": "#d9575a", "Full Denials": "#5b62d1", "Partial Denials": "#f0c0bd", "Submission Errors": "#5fb27c", "Unresolved Balances": "#9d7fe0", "Decision Inconclusive": "#8aa1b8", "Packet Pending": "#c7a27a" };
const TI_AV = { green: "#5b8a3c", teal: "#2c8c8c", orange: "#c26a1d", red: "#c0392b", cyan: "#1d8fb3", pink: "#c2477d", purple: "#7b4fc9", blue: "#3554d1" };
function TeamInsights({ claims, agents, myGone, onClose, full, onFull }) {
  const [measure, setMeasure] = useState("count"), [slice, setSlice] = useState("member"), [segment, setSegment] = useState("status");
  const people = AGENTS.filter((a) => a.kind === "person"), bots = agents || [];
  const isOpen = (c) => !(c.work && (c.work.state === "approved" || c.work.state === "rejected")) && !(c.assignee === ME && (myGone || []).includes(c.id)); /* finished agent work is not open */
  const open = claims.filter((c) => (people.some((x) => x.id === c.assignee) || bots.some((a) => a.id === c.assignee)) && isOpen(c));
  const val = (list) => (measure === "count" ? list.length : list.reduce((n, c) => n + (c.amount || 0), 0));
  const fmt = (v) => (measure === "count" ? v.toLocaleString() : v >= 1000 ? "$" + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : "$" + Math.round(v));
  const segs = segment === "status" ? Object.keys(TI_COLORS).filter((s) => open.some((c) => c.status === s)) : ["All"];
  const segOf = (c) => (segment === "status" ? c.status : "All");
  const billerG = people.map((x) => ({ key: x.id, name: x.name.replace(" (you)", ""), you: x.id === ME, init: x.init, color: TI_AV[x.color] || "#737373", list: open.filter((c) => c.assignee === x.id) }));
  const agentG = bots.map((a) => ({ key: a.id, name: a.name, agent: a, list: open.filter((c) => c.assignee === a.id) }));
  const groups = slice === "member" ? [...billerG, ...agentG] : slice === "biller" ? billerG : slice === "agent" ? agentG
    : [...new Set(open.map((c) => c.payer))].map((py) => ({ key: py, name: py, init: py.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join(""), color: "#8a8a8a", list: open.filter((c) => c.payer === py) }));
  const rows = groups.map((g) => ({ ...g, total: val(g.list), by: Object.fromEntries(segs.map((s) => [s, val(g.list.filter((c) => segOf(c) === s))])) })).filter((g) => g.list.length).sort((x, y) => y.total - x.total);
  const inSlice = rows.flatMap((r) => r.list); /* the totals follow what the slice shows */
  const all = { total: val(inSlice), by: Object.fromEntries(segs.map((s) => [s, val(inSlice.filter((c) => segOf(c) === s))])) };
  const top = Math.max(1, ...rows.map((r) => r.total));
  const step = (() => { const raw = top / 4, m = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / m; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * m; })();
  const ceil = Math.ceil(top / step) * step, ticks = Array.from({ length: Math.round(ceil / step) + 1 }, (_, i) => i * step);
  const sel = (label, value, set, opts) => <label className="ti-f"><span>{label}</span><select value={value} onChange={(e) => set(e.target.value)}>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const segLabel = segment === "status" ? "status" : "";
  return (
    <section className="ti" aria-label="Team">
      <div className="ti-h">
        <div className="ti-n"><b>{fmt(all.total)}</b><span>{measure === "count" ? (all.total === 1 ? "open claim" : "open claims") : "in open claims"}</span></div>
        <div className="ti-ic">
          <button className="ibtn" aria-label={full ? "Show the agents again" : "Expand Team"} title={full ? "Collapse" : "Expand"} onClick={onFull}>{full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
          {onClose && <button className="ibtn" aria-label="Close Team" onClick={onClose}><X size={16} /></button>}
        </div>
      </div>
      <div className="ti-fs">
        {sel("Measure", measure, setMeasure, [["count", "Claim count"], ["amount", "Amount"]])}
        {sel("Slice", slice, setSlice, [["member", "Team member"], ["biller", "Biller"], ["agent", "Agent"], ["payer", "Payer"]])}
        {sel("Segment", segment, setSegment, [["status", "Status"], ["none", "No segment"]])}
      </div>
      <div className="ti-chart" role="img" aria-label={"Open claims by " + slice + (segLabel ? " and " + segLabel : "")}>
        <div className="ti-plot">
          {ticks.map((t) => <div key={t} className="ti-grid" style={{ bottom: (t / ceil) * 100 + "%" }}><span>{fmt(t)}</span></div>)}
          <div className="ti-bars">
            {rows.map((r) => (
              <div key={r.key} className="ti-col" title={r.name + ": " + fmt(r.total)}>
                <div className="ti-bar" style={{ height: (r.total / ceil) * 100 + "%" }}>
                  {segs.map((s) => (r.by[s] ? <i key={s} style={{ flex: r.by[s], background: segment === "status" ? TI_COLORS[s] : "#5b62d1" }} title={(segment === "status" ? s + ": " : "") + fmt(r.by[s])} /> : null))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="ti-x">{rows.map((r) => <div key={r.key} className="ti-col">{r.agent ? <span className="ti-av ti-agm" title={r.name}><AgentMark color={agentColor(r.agent)} size={24} /></span> : <span className="ti-av" style={{ background: r.color }} title={r.name}>{r.init}</span>}</div>)}</div>
      </div>
      <div className="ti-tw">
        <table className="ti-t">
          <thead><tr><th>{({ member: "Team member", biller: "Biller", agent: "Agent", payer: "Payer" })[slice]}</th><th>{measure === "count" ? "Claims" : "Amount"} <span aria-hidden="true">{"\u2193"}</span></th>{segment === "status" && segs.map((s) => <th key={s}><span className="ti-seg"><i style={{ background: TI_COLORS[s] }} />{s}</span></th>)}</tr></thead>
          <tbody>
            <tr className="ti-all"><td>Across {({ member: "the team", biller: "all billers", agent: "all agents", payer: "all payers" })[slice]}</td><td>{fmt(all.total)}</td>{segment === "status" && segs.map((s) => <td key={s}>{fmt(all.by[s])}</td>)}</tr>
            {rows.map((r) => (
              <tr key={r.key}>
                <td><span className="ti-who">{r.agent ? <span className="ti-av sm ti-agm"><AgentMark color={agentColor(r.agent)} size={22} /></span> : <span className="ti-av sm" style={{ background: r.color }}>{r.init}</span>}<span className="ti-nm" title={r.name}>{r.name}</span>{r.you && <em>you</em>}{r.agent && <em>agent</em>}</span></td>
                <td>{fmt(r.total)}</td>
                {segment === "status" && segs.map((s) => <td key={s} className={r.by[s] ? "" : "zero"}>{fmt(r.by[s])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="ag-muted">No open claims on the team.</p>}
      </div>
    </section>
  );
}
function MgrWidgets({ claims, agents, rows, myGone, onOpen, onPause, onOpenClaims }) {
  const un = claims.filter((c) => !c.assignee).length;
  const needs = rows.reduce((n, r) => n + r.s.ready, 0), top = [...rows].sort((x, y) => y.s.ready - x.s.ready)[0];
  const items = [];
  if (un) items.push({ id: "un", icon: Users, tone: "amber", title: "Assign " + un.toLocaleString() + " unowned claims", text: "Hand them to a biller or an agent", cta: "Assign", go: onOpenClaims });
  if (needs && top) items.push({ id: "rv", icon: ClipboardCheck, tone: "blue", title: "Review " + needs + " results", text: top.a.name + " has the most (" + top.s.ready + ")", cta: "Review", go: () => onOpen(top.a) });
  agents.filter((a) => a.paused).forEach((a) => items.push({ id: "p" + a.id, icon: Pause, tone: "gray", title: "Resume " + a.name, text: "Paused. It takes no new claims", cta: "Resume", go: () => onPause(a) }));
  const people = AGENTS.filter((a) => a.kind === "person").map((a) => { const you = a.id === ME; return { id: a.id, name: a.name.replace(" (you)", ""), init: a.init, you, open: claims.filter((c) => c.assignee === a.id && !(you && myGone.includes(c.id))).length, solved: you ? myGone.length : (hashId(a.id) % 9) + 2 }; }).sort((x, y) => y.open - x.open);
  const max = Math.max(1, ...people.map((x) => x.open));
  return (
    <>
      <section className="fl-w flat" aria-label="Team workload">
        <div className="dt-title"><h2>Team</h2><p>Open claims by biller</p></div>
        <div className="fl-body">
          <ul className="mg-mini">{people.map((x) => <li key={x.id} title={x.solved + " solved today"}><span className="mg-av">{x.init}</span><span className="mg-nm">{x.name}{x.you && <em>you</em>}</span><span className="mg-bar"><i style={{ width: Math.round((x.open / max) * 100) + "%" }} /></span><b>{x.open}</b></li>)}</ul>
        </div>
      </section>
    </>
  );
}
/* ---------- Design System 3.0 Data Table (static, contained): table header, container, heading row, compact rows, pagination ---------- */
function DsPagination({ total, page, size, sizes, onPage, onSize, amount = true }) {
  const pages = Math.max(1, Math.ceil(total / size)), from = total ? (page - 1) * size + 1 : 0, to = Math.min(total, page * size);
  const list = pages <= 5 ? Array.from({ length: pages }, (_, i) => i + 1) : page <= 3 ? [1, 2, 3, "r", pages] : page >= pages - 2 ? [1, "l", pages - 2, pages - 1, pages] : [1, "l", page - 1, page, page + 1, "r", pages];
  return (
    <div className="ds-pg">
      {amount && <div className="ds-pg-l">
        <span>Show:</span>
        <div className="ds-select"><select aria-label="Rows per page" value={size} onChange={(e) => onSize(+e.target.value)}>{sizes.map((n) => <option key={n} value={n}>{n}</option>)}</select><ChevronDown size={16} /></div>
      </div>}
      <div className="ds-pg-r">
        {amount && <span>{from}-{to} of {total}</span>}
        <div className="ds-pgs">
          <button className="ibtn" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={18} /></button>
          {list.map((n, i) => (typeof n === "number" ? <button key={n} className={"ds-pgb" + (n === page ? " on" : "")} aria-label={"Page " + n} aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)}>{n}</button> : <span key={n + i}>...</span>))}
          <button className="ibtn" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}><ChevronRight size={18} /></button>
        </div>
      </div>
    </div>
  );
}
/* Design System 3.0 Solid Tab Menu, size S: 28px items, 8px corners, accent subtle fill when active */
function DsTabs({ tabs, value, onChange, label }) {
  return (
    <div className="dst" role="tablist" aria-label={label}>
      {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={value === k} className={"dst-i" + (value === k ? " on" : "")} onClick={() => onChange(k)}>{l}</button>)}
    </div>
  );
}
/* Design System 3.0 Table Header: optional heading, the views as tabs, then the actions and the search on the right */
function DsTableHeader({ title, sub, views, actions, search }) {
  return (
    <div className="dth">
      <div className="dth-l">{title && <div className="dt-title"><h2>{title}</h2>{sub && <p>{sub}</p>}</div>}{views}</div>
      <div className="dth-r">{actions}{search}</div>
    </div>
  );
}
function LiveActivityTable({ log, byId, onOpen, compact }) {
  const [q, setQ] = useState(""), [page, setPage] = useState(1), [size, setSize] = useState(compact ? 10 : 5);
  const term = q.trim().toLowerCase();
  const rows = log.filter((e) => !term || (byId[e.agentId].name + " " + e.text + " " + e.claimId).toLowerCase().includes(term));
  const pages = Math.max(1, Math.ceil(rows.length / size)), cur = Math.min(page, pages);
  const view = rows.slice((cur - 1) * size, cur * size);
  return (
    <section className={"dt" + (compact ? " compact" : "")} aria-label="Live activity">
      <div className="dt-head">
        <div className="dt-title"><h2>Live activity</h2><p>Latest events from your agents</p></div>
        {!compact && <label className="ds-search"><input aria-label="Search live activity" placeholder="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /><Search size={16} /></label>}
      </div>
      <div className="dt-box">
        <div className="dt-scroll">
          <table className="cltbl dt-t">
            <colgroup>{compact ? <><col style={{ width: 84 }} /><col /><col style={{ width: 88 }} /></> : <><col style={{ width: 150 }} /><col /><col style={{ width: 112 }} /><col style={{ width: 96 }} /></>}</colgroup>
            <thead><tr><th>Agent</th><th>Event</th>{!compact && <th>Claim</th>}<th>When</th></tr></thead>
            <tbody>{view.map((e) => <tr key={e.id} title={compact ? e.text + " Claim " + e.claimId : undefined} onClick={() => onOpen(byId[e.agentId])}><td>{compact ? byId[e.agentId].name.replace(" Agent", "") : byId[e.agentId].name}</td><td className="dt-ev">{e.text}</td>{!compact && <td>{e.claimId}</td>}<td>{agoText(e.t)}</td></tr>)}</tbody>
          </table>
          {rows.length === 0 && <div className="empty"><b>{log.length ? "No events match." : "Nothing has happened yet."}</b><span>{log.length ? "Try a different search." : "Events show up here as your agents work."}</span></div>}
        </div>
        <DsPagination total={rows.length} page={cur} size={size} sizes={[5, 10, 25]} amount={!compact} onPage={setPage} onSize={(n) => { setSize(n); setPage(1); }} />
      </div>
    </section>
  );
}
/* ---------- Live activity as a pipeline: tasks grouped by status, like the Claims groups, in the Data Table container ---------- */
const PIPE = [
  ["needs", "Needs you", "amber", "Waiting for your approval"],
  ["reviewed", "Reviewed", "purple", "Checked by the Watchdog, no issues found"],
  ["working", "Working", "blue", "Agents are on them now"],
  ["queued", "Queued", "grey", "Waiting for their turn"],
  ["done", "Done", "green", "Approved or rejected"],
];
function TaskDetail({ t, notify, onReview, onEdit, onOpenAgent, onGen }) {
  const c = t.claim, w = c.work, g = PIPE.find((x) => x[0] === t.grp), isGen = !!t.gen, isPa = !!t.pa;
  const b = isGen || isPa ? null : claimBrief(c), pb = isPa ? paBrief(t.paRow) : null;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(isGen ? t.proposal : w ? w.proposal : "");
  useEffect(() => { setEditing(false); setText(isGen ? t.proposal : w ? w.proposal : ""); }, [t.id, t.grp, w && w.state]);
  return (
    <div className="mypanel" id={"task-" + t.id} tabIndex={-1} role="region" aria-label={"Task " + t.ref + " details"}>
      <div className="mp-l">
        <h3>Where things stand</h3><p>{isPa ? segs(pb.stand, notify) : isGen ? (t.finding || "Queued with the other work of " + t.agent.name + ".") : segs(b.stand, notify)}</p>
        <h3>What to do next</h3><p>{isPa ? segs(pb.next, notify) : isGen ? (t.next || "Nothing for you to do yet.") : segs(b.next, notify)}</p>
      </div>
      <div className="mp-r">
        <div className="cp-sech"><h3>{t.agent.name}: {t.title}</h3>{!isGen && !t.ex && w ? (WORK_LABEL[w.state] ? <WorkTag state={w.state} /> : <span className={"outcome " + w.state}>{w.state === "approved" ? "Approved" : "Rejected"}</span>) : <span className={"pl-pill " + g[2]}><i />{g[1]}</span>}</div>
        {isPa ? (
          <p className="ag-muted">{t.grp === "needs" ? "Open " + t.agent.name + " to " + (t.paRow.kind === "denied" ? "appeal the denial." : "review the draft.") + " The suggested actions are there." : "Nothing to do here. " + t.agent.name + " keeps working on it. Open the agent to see the authorization."}</p>
        ) : isGen ? (
          t.grp === "needs" ? (
            <>
              <div className="cp-prop"><div className="cp-proph"><span>{t.pTitle}{t.edited ? " (edited)" : ""}</span></div>{editing ? <textarea className="ag-ta" aria-label={t.pTitle} rows={4} value={text} onChange={(e) => setText(e.target.value)} /> : <p className="pre">{t.proposal}</p>}</div>
              {!editing
                ? <div className="cp-act"><button className="btn primary" onClick={() => onGen(t.id, "approved")}>{t.doLabel}</button><button className="btn" onClick={() => setEditing(true)}>Edit</button><button className="btn" onClick={() => onGen(t.id, "rejected")}>Discard</button></div>
                : <div className="cp-act"><button className="btn primary" disabled={!text.trim()} onClick={() => { onGen(t.id, null, text.trim()); setEditing(false); }}>Save edits</button><button className="btn" onClick={() => { setText(t.proposal); setEditing(false); }}>Cancel</button></div>}
            </>
          ) : t.grp === "done" ? <p className="cp-done"><CircleCheck size={16} />{t.note}. Nothing was sent or posted.</p>
            : <p className="ag-muted">{t.grp === "queued" ? "Queued. " + t.note + ". " + t.agent.name + " picks it up in order." : t.grp === "reviewed" ? "The Watchdog checked this and found no issues. " + t.note + "." : t.agent.name + " is working on this. " + t.note + "."}</p>
        ) : !t.ex && w ? (
          w.state === "working" ? <p className="ag-muted">{t.agent.name} is working on this claim. The result will appear here.</p> : (
            <>
              <p className="cp-find">{w.finding}</p>
              <div className="cp-prop"><div className="cp-proph"><span>{PROPOSAL_TITLE[w.type]}{w.edited ? " (edited)" : ""}</span></div>{editing ? <textarea className="ag-ta" aria-label={PROPOSAL_TITLE[w.type]} rows={4} value={text} onChange={(e) => setText(e.target.value)} /> : <p>{w.proposal}</p>}</div>
              <div className="cp-src"><span className="muted">Sources</span>{w.sources.map((s) => <span key={s} className="chip">{s}</span>)}</div>
              {w.state === "ready" && !editing && <div className="cp-act"><button className="btn primary" onClick={() => onReview([c.id], "approved")}>Approve</button><button className="btn" onClick={() => setEditing(true)}>Edit</button><button className="btn" onClick={() => onReview([c.id], "rejected")}>Reject</button></div>}
              {w.state === "ready" && editing && <div className="cp-act"><button className="btn primary" disabled={!text.trim()} onClick={() => { onEdit(c.id, text.trim()); setEditing(false); }}>Save edits</button><button className="btn" onClick={() => { setText(w.proposal); setEditing(false); }}>Cancel</button></div>}
              {w.state !== "ready" && <p className="cp-done"><CircleCheck size={16} />{w.state === "approved" ? "Approved" : "Rejected"} by {w.reviewer}. Nothing was sent or posted.</p>}
            </>
          )
        ) : (
          <p className="ag-muted">{t.grp === "queued" ? "Queued. " + t.note + ". " + t.agent.name + " picks it up in order." : t.grp === "reviewed" ? "The Watchdog checked this result and found no issues. " + t.note + "." : t.note + ". Nothing was sent or posted."}</p>
        )}
        {onOpenAgent && <button className="link td-agent" onClick={() => onOpenAgent(t.agent)}>Open {t.agent.name}</button>}
      </div>
    </div>
  );
}

function SkillInline({ k }) {
  const using = athelasTemplates().filter((t) => t.skills.includes(k.id)).map((t) => t.name);
  const rows = [["Use when", k.desc.replace(/^Use when /, "")], ["Category", k.cat], k.pri ? ["Priority and effort", k.pri + ", effort " + k.eff] : null, k.tier ? ["Data tier", k.tier + ": " + TIER_TEXT[k.tier]] : null, k.appr ? ["Approval", k.appr + ": " + APPR_TEXT[k.appr]] : null, k.users ? ["Used by people in", k.users] : null, k.owner ? ["Owner", k.owner] : null, k.metric ? ["Success metric", k.metric] : null, k.pri ? ["Compared with today's catalog", k.note || "New skill"] : null, ["Agents that use it", using.length ? using.join(", ") : "None yet"]].filter(Boolean);
  const half = Math.ceil(rows.length / 2);
  return (
    <div className="mypanel" id={"skill-" + k.id} tabIndex={-1} role="region" aria-label={k.name + " details"}>
      {[rows.slice(0, half), rows.slice(half)].map((col, n) => <div key={n} className="mp-l">{col.map(([l, v]) => <React.Fragment key={l}><h3>{l}</h3><p>{v}</p></React.Fragment>)}</div>)}
    </div>
  );
}
function ToolsTable({ cols, groups, shut, setShut, unit, expandable, expanded, onExpand }) {
  const toggle = (k) => { const n = new Set(shut); n.has(k) ? n.delete(k) : n.add(k); setShut(n); };
  const nc = cols.length + (expandable ? 1 : 0);
  return (
    <div className="dt-box">
      <div className="dt-scroll">
        <table className="cltbl dt-t pl-t tl-t">
          <colgroup>{expandable && <col style={{ width: 44 }} />}{cols.map((c, i) => <col key={i} style={c.w ? { width: c.w } : undefined} />)}</colgroup>
          <thead><tr>{expandable && <th className="exp" />}{cols.map((c, i) => <th key={i} className={i === cols.length - 1 ? "tl-act" : ""}>{c.h}</th>)}</tr></thead>
          <tbody>
            {groups.map((g) => {
              const closed = shut.has(g.key);
              return (
                <React.Fragment key={g.key}>
                  <tr className="clgrp" onClick={() => toggle(g.key)}>
                    <td colSpan={nc}><div className="clgin"><button className="ibtn" aria-label={(closed ? "Expand " : "Collapse ") + g.label} aria-expanded={!closed} onClick={(e) => { e.stopPropagation(); toggle(g.key); }}><ChevronDown size={18} className={closed ? "rot" : ""} /></button><span className="pl-pill" style={{ background: g.tint[0], color: g.tint[2] }}><i />{g.label}</span><span className="pl-count"><b>{g.rows.length}</b> {g.rows.length === 1 ? unit[0] : unit[1]}</span></div></td>
                  </tr>
                  {!closed && g.rows.map((r) => {
                    const isX = expandable && r.detail && expanded && expanded.has(r.key);
                    return (
                      <React.Fragment key={r.key}>
                        <tr className={(r.detail || r.onClick ? "tl-click" : "") + (isX ? " open" : "")} onClick={() => (r.detail ? onExpand(r.key) : r.onClick && r.onClick())}>
                          {expandable && <td className={"exp" + (isX ? " stripe" : "")}>{r.detail && <button className="ibtn" aria-label={(isX ? "Collapse " : "Expand ") + r.label} aria-expanded={!!isX} aria-controls={"skill-" + r.key} onClick={(e) => { e.stopPropagation(); onExpand(r.key); }}><ChevronDown size={18} className={isX ? "" : "rot"} /></button>}</td>}
                          {r.cells.map((c, i) => <td key={i} className={(cols[i].cls || "") + (i === cols.length - 1 ? " tl-act" : "")}>{c}</td>)}
                        </tr>
                        {isX && <tr className="myctx"><td colSpan={nc}>{r.detail}</td></tr>}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function PipelineBox({ tasks, shut, setShut, cols = "home", onRow, sel, onToggle, allSel, someSel, onToggleAll, forceOpen, emptyTitle, emptyText, expanded, onExpand, notify, onReview, onEdit, expandable, onOpenAgent, onGen, anchor }) {
  const ag = cols === "agent", xp = ag || !!expandable;
  const boxRef = useRef(null), [narrow, setNarrow] = useState(false);
  useEffect(() => { const el = boxRef.current; if (!el || typeof ResizeObserver === "undefined") return; const ro = new ResizeObserver((es) => setNarrow(es[0].contentRect.width < 600)); ro.observe(el); return () => ro.disconnect(); }, []);
  const openRow = (id) => { const was = expanded && expanded.has(id); onExpand(id); if (!was && anchor) setTimeout(() => { const el = document.getElementById("row-" + id); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); }, 40); }; /* an opened task scrolls to the top, clear of the anchored groups */
  const showAgent = !ag && !narrow, showUpd = ag; /* Home leaves the Updated column out */ /* a narrow Live activity leaves the Agent column out: the task already names its agent */
  const nc = (xp ? 1 : 0) + (ag ? 1 : 0) + (ag || showAgent ? 4 : 3) - (showUpd ? 0 : 1); /* columns in the table */
  const toggle = (k) => { const n = new Set(shut); n.has(k) ? n.delete(k) : n.add(k); setShut(n); };
  const when = (t) => t.note || (t.state === "approved" ? "Approved " : t.state === "rejected" ? "Rejected " : "") + (t.t ? agoText(t.t) : "");
  return (
    <div className="dt-box" ref={boxRef}>
      <div className="dt-scroll">
        <table className={"cltbl dt-t pl-t" + (anchor ? " stk-on" : "")}>
          <colgroup>{ag ? <><col style={{ width: 44 }} /><col style={{ width: 44 }} /><col style={{ width: 170 }} /><col /><col style={{ width: 210 }} /><col style={{ width: 160 }} /></> : xp ? <><col style={{ width: 44 }} /><col style={{ width: 170 }} /><col />{showAgent && <col style={{ width: 170 }} />}{showUpd && <col style={{ width: 150 }} />}</> : <><col style={{ width: 170 }} /><col />{showAgent && <col style={{ width: 170 }} />}{showUpd && <col style={{ width: 150 }} />}</>}</colgroup>
          <thead><tr>
            {xp && <th className="exp" />}
            {ag && <th className="sel"><Cb label="Select all ready results" checked={!!allSel} indeterminate={!!someSel && !allSel} disabled={!tasks.some((t) => t.grp === "needs" && !t.ex)} onChange={onToggleAll} /></th>}
            <th>Item</th><th>Task</th>{(ag || showAgent) && <th>{ag ? "Patient" : "Agent"}</th>}{showUpd && <th>Updated</th>}
          </tr></thead>
          <tbody>
            {PIPE.map(([k, label, tone, desc]) => {
              const list = tasks.filter((t) => t.grp === k).sort((x, y) => y.t - x.t);
              if (!list.length) return null;
              const vis = PIPE.filter((x) => tasks.some((t) => t.grp === x[0])), gi = vis.findIndex((x) => x[0] === k), stk = anchor && gi > 0; /* a group below the first sticks to the bottom once the table scrolls */
              const closed = !forceOpen && shut.has(k);
              return (
                <React.Fragment key={k}>
                  <tr className={"clgrp" + (stk ? " stk" : "")} id={"pl-" + k} onClick={() => toggle(k)}>
                    <td colSpan={nc} style={stk ? { "--sb": (vis.length - 1 - gi) * 41 + "px" } : undefined}><div className="clgin"><button className="ibtn" aria-label={(closed ? "Expand " : "Collapse ") + label} aria-expanded={!closed} onClick={(e) => { e.stopPropagation(); toggle(k); }}><ChevronDown size={18} className={closed ? "rot" : ""} /></button><span className={"pl-pill " + tone}><i />{label}</span><span className="pl-count"><b>{list.length}</b> {list.length === 1 ? "task" : "tasks"}</span><span className="pl-desc">{desc}</span></div></td>
                  </tr>
                  {!closed && list.map((t) => {
                    const pick = ag && t.grp === "needs" && !t.ex, picked = pick && sel && sel.has(t.claim.id), isX = xp && expanded && expanded.has(t.id);
                    return (
                      <React.Fragment key={t.id}>
                        <tr id={"row-" + t.id} className={(picked ? "picked" : "") + (isX ? " open" : "")} title={(t.title || t.type) + ". " + (t.subject || t.claim.payer)} onClick={() => (xp ? openRow(t.id) : onRow && onRow(t))}>
                          {xp && <td className={"exp" + (isX ? " stripe" : "")}><button className="ibtn" aria-label={(isX ? "Collapse task " : "Expand task ") + t.claim.id} aria-expanded={!!isX} aria-controls={"task-" + t.id} onClick={(e) => { e.stopPropagation(); openRow(t.id); }}><ChevronDown size={18} className={isX ? "" : "rot"} /></button></td>}
                          {ag && <td className="sel" onClick={(e) => e.stopPropagation()}>{pick ? <Cb label={"Select " + t.claim.id} checked={!!picked} onChange={() => onToggle(t.claim.id)} /> : null}</td>}
                          <td><span className="it"><span className="it-ic" title={(KINDS[t.kind] || KINDS.claim)[0]}>{(() => { const K = (KINDS[t.kind] || KINDS.claim)[1]; return <K size={14} />; })()}</span><span className="it-tx">{t.ref || t.claim.id}</span></span></td><td className="dt-ev">{t.title || t.type}<em> {t.subject || t.claim.payer}</em></td>{(ag || showAgent) && <td>{ag ? t.claim.patient : <button className="idlink" onClick={(e) => { e.stopPropagation(); if (onOpenAgent) onOpenAgent(t.agent); else onRow(t); }}>{t.agent.name}</button>}</td>}{showUpd && <td>{when(t)}</td>}
                        </tr>
                        {isX && <tr className="myctx"><td colSpan={nc}><TaskDetail t={t} notify={notify} onReview={onReview} onEdit={onEdit} onGen={onGen} onOpenAgent={ag ? null : onOpenAgent} /></td></tr>}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
        {tasks.length === 0 && <div className="empty"><b>{emptyTitle || "No tasks yet."}</b><span>{emptyText || "Tasks show up here when agents work claims."}</span></div>}
      </div>
    </div>
  );
}
function PipelineTable({ tasks, onOpen, onOpenTask, shut, setShut, kinds, setKinds, counts }) {
  const flip = (k) => { const n = new Set(kinds); n.has(k) ? n.delete(k) : n.add(k); setKinds(n); };
  return (
    <section className="dt" aria-label="Live activity">
      <div className="dt-head">
        <div className="dt-title"><h2>Live activity</h2></div>
        <ExtMenu label="Filter by type" iconNode={<><FigIcon name="filter" size={16} />{kinds.size > 0 && <i className="fil-dot" />}</>}>{() => (
          <div className="xm-sec">
            <b>Type</b>
            {Object.entries(KINDS).filter(([k]) => counts[k]).map(([k, [l]]) => <label key={k} className="xm-ck"><Cb label={l} checked={kinds.has(k)} onChange={() => flip(k)} />{l}<span className="xm-n">{counts[k]}</span></label>)}
            {kinds.size > 0 && <button className="link" onClick={() => setKinds(new Set())}>Clear</button>}
          </div>)}
        </ExtMenu>
      </div>
      <PipelineBox anchor tasks={tasks} shut={shut} setShut={setShut} cols="home" onOpenAgent={onOpen} onRow={onOpenTask} />
    </section>
  );
}
/* every task the product shows: real ones from the claims, plus made-up examples so each status has something in it */
const KINDS = { claim: ["Claim", FileText], "prior-auth": ["Prior auth", ClipboardCheck], email: ["Email", Mail], comment: ["Claim note", MessageSquare], "chart-note": ["Chart note", Stethoscope], inquiry: ["Status inquiry", Search], eligibility: ["Eligibility", ShieldCheck], deferral: ["Deferral", Clock] }; /* what a task can be about */
function buildTasks(claims, activity, agents, gen = {}, pa = []) {
  const byId = Object.fromEntries(agents.map((a) => [a.id, a]));
  const lastEv = {};
  activity.forEach((e) => { if (e.claimId && (!lastEv[e.claimId] || e.t > lastEv[e.claimId])) lastEv[e.claimId] = e.t; });
  const tasks = claims.filter((c) => c.work && byId[c.work.agentId]).map((c) => ({ kind: "claim", ref: c.id, title: c.work.type, subject: c.payer, claim: c, id: c.id, agent: byId[c.work.agentId], type: c.work.type, state: c.work.state, grp: c.work.state === "ready" ? "needs" : c.work.state === "working" ? "working" : "done", t: lastEv[c.id] || c.work.reviewedAt || 0 }));
  const pool = claims.filter((c) => !c.work && !c.assignee).sort((x, y) => (x.id < y.id ? -1 : 1));
  const TYPES = { "claim-status": ["Claim status check"], "prior-auth": ["Prior auth check"], appeals: ["Appeal letter"], underpayment: ["Underpayment review"], "daily-planning": ["Resubmit claim", "Work denial", "Post payment", "Defer claim"] };
  const clock = (mins) => { const d = new Date(); d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15 + mins, 0, 0); return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };
  const exAgents = agents.filter((a) => a.id !== "prior-auth"); /* its work is the authorizations, not claims */
  const example = (grp, n, from, note) => (exAgents.length ? Array.from({ length: n }, (_, i) => { const c = pool[from + i], a = exAgents[(from + i) % exAgents.length]; if (!c) return null; const ty = TYPES[a.id] || ["Task"]; return { ex: true, kind: "claim", ref: c.id, title: ty[i % ty.length], subject: c.payer, claim: c, id: "ex-" + grp + i, agent: a, type: ty[i % ty.length], state: grp, grp, t: 0, note: note(i) }; }).filter(Boolean) : []);
  /* tasks that are not claims: prior auths, emails, comments, chart notes. Made-up examples; the ones that need you can be approved, edited or discarded */
  const generic = pool.length ? [
    ["daily-planning", "comment", "needs", "Add a claim note", (c) => "Note on " + c.id, (c) => c.payer + " said on the phone that claim " + c.id + " is in review. That is not in the claim notes yet.", "Add it so the rest of the team sees it.", (c) => "Called " + c.payer + ": claim " + c.id + " is in review. Call back next week if there is no decision.", "Note to add", "Add note", ""],
    ["daily-planning", "inquiry", "needs", "Send a claim status inquiry", (c) => "276 for " + c.id, (c) => "Claim " + c.id + " has had no answer from " + c.payer + " and is one of the oldest on the list.", "Send a claim status inquiry (276), then work the claim when the answer comes back.", (c) => "Send a 276 claim status inquiry to " + c.payer + " for claim " + c.id + ".", "Inquiry to send", "Send inquiry", ""],
    ["daily-planning", "eligibility", "working", "Run an eligibility check", (c) => "Eligibility, " + c.patient, null, null, null, null, null, "Started 4 min ago"],
    ["daily-planning", "deferral", "reviewed", "Extend a deferral", (c) => "Deferral on " + c.id, null, null, null, null, null, "Checked 6 min ago"],
    ["daily-planning", "comment", "done", "Add a claim note", (c) => "Note on " + c.id, null, null, null, null, null, "Approved 09:30"],
    ["prior-auth", "prior-auth", "needs", "Prior auth request", (c) => "PA-3" + c.id.slice(-4), (c) => c.payer + " requires prior authorization for the visit on " + c.dos + ". No authorization number is on file.", "Submit the request before the visit.", (c) => "Submit a prior authorization request for " + c.patient + ". Attach the order and the clinical summary. Mark it urgent.", "Request to submit", "Submit request", ""],
    ["claim-status", "comment", "needs", "Add a comment", (c) => "Comment on " + c.id, (c) => c.payer + " confirmed by phone that claim " + c.id + " was received.", "Add the confirmation to the claim notes.", () => "Payer confirmed receipt on 11/24. Reference 88213. Check again on 12/01.", "Comment to add", "Add comment", ""],
    ["appeals", "email", "needs", "Send email", (c) => "Email to " + c.payer + " appeals", (c) => "The appeal for claim " + c.id + " is drafted. " + c.payer + " accepts appeals by email.", "Send the appeal letter with the records attached.", (c) => "Subject: Appeal for claim " + c.id + "\nPlease find the appeal letter and records attached for " + c.patient + ". We ask for reconsideration before the filing limit.", "Email draft", "Send email", ""],
    ["underpayment", "comment", "needs", "Add a comment", (c) => "Comment on " + c.id, (c) => c.payer + " paid below the contract rate on claim " + c.id + ".", "Note the shortfall so the dispute is easy to find.", (c) => "Paid below the contract rate. Shortfall is " + money(c.amount * 0.2) + ". Dispute drafted.", "Comment to add", "Add comment", ""],
    ["claim-status", "comment", "working", "Add a comment", (c) => "Comment on " + c.id, null, null, null, null, null, "Started 3 min ago"],
    ["prior-auth", "prior-auth", "queued", "Prior auth request", (c) => "PA-3" + c.id.slice(-4), null, null, null, null, null, "Starts " + clock(105)],
    ["prior-auth", "email", "queued", "Send email", (c) => "Email to " + c.patient, null, null, null, null, null, "Starts " + clock(120)],
    ["appeals", "comment", "queued", "Add a comment", (c) => "Comment on " + c.id, null, null, null, null, null, "Starts " + clock(135)],
    ["appeals", "email", "reviewed", "Send email", (c) => "Email to " + c.payer + " appeals", null, null, null, null, null, "Checked 5 min ago"],
    ["claim-status", "comment", "done", "Add a comment", (c) => "Comment on " + c.id, null, null, null, null, null, "Approved 09:12"],
    ["prior-auth", "prior-auth", "done", "Prior auth request", (c) => "PA-3" + c.id.slice(-4), null, null, null, null, null, "Approved 10:05"],
  ].filter((g) => g[0] !== "prior-auth").map(([agentId, kind, grp, title, refF, fnd, nxt, prop, pTitle, doLabel, note], n) => {
    const a = byId[agentId], c = pool[(22 + n) % pool.length]; if (!a || !c) return null;
    const id = "g-" + n, o = gen[id] || {}, done = o.state === "approved" || o.state === "rejected", proposal = prop ? (o.text != null ? o.text : prop(c)) : "";
    return { ex: true, gen: true, kind, id, agent: a, claim: { id: refF(c), payer: c.payer, patient: c.patient }, ref: refF(c), title, type: title, subject: c.patient, finding: fnd ? fnd(c) : "", next: nxt || "", proposal, edited: o.text != null, pTitle: pTitle || "", doLabel: doLabel || "", state: done ? o.state : grp, grp: done ? "done" : grp, t: done ? Date.now() : 0, note: done ? (o.state === "approved" ? "Approved" : "Rejected") + " just now" : note };
  }).filter(Boolean) : [];
  /* the Prior Authorization Agent's work: each authorization is a task. Waiting on a provider is queued. */
  const PA_MAP = { decision: "needs", working: "working", others: "queued", resolved: "done" };
  const paTitle = (r) => ({ draft: "Review draft", denied: "Appeal the denial", payer: "Waiting on payer", provider: "Waiting on provider", patient: "Waiting on patient", approved: "Approved" })[r.kind];
  const paTasks = byId["prior-auth"] ? pa.map((r) => ({ pa: true, paRow: r, kind: "prior-auth", id: "pa-" + r.id, agent: byId["prior-auth"], ref: r.patient, title: paTitle(r), type: paTitle(r), subject: r.service + " \u00b7 " + r.payer, claim: { id: r.patient, payer: r.payer, patient: r.patient }, state: PA_MAP[r.grp], grp: PA_MAP[r.grp], t: 0, note: r.state[2] })) : [];
  return [...tasks, ...paTasks, ...generic, ...example("queued", 6, 0, (i) => "Starts " + clock(15 * (i + 1))), ...example("reviewed", 5, 6, (i) => "Checked " + (3 + i * 4) + " min ago"), ...example("done", 7, 11, (i) => (i % 4 === 3 ? "Rejected " : "Approved ") + ["09:40", "09:52", "10:15", "10:48", "11:05", "11:32", "11:50"][i])];
}
const agentU = (a, all) => { const t = all.filter((x) => x.agent.id === a.id), n = (g) => t.filter((x) => x.grp === g).length; return { worked: n("working") + n("needs") + n("reviewed") + n("done"), queue: n("queued") + n("working"), review: n("needs"), done: n("done"), total: t.length }; };
/* ---------- Prior Authorizations: the table of authorizations as groups of work, rows that expand like claims do ---------- */
const PA_GROUPS = [
  ["decision", "Needs your decision", "amber", "Drafts to review and denials"],
  ["working", "Agent working", "blue", "Checking on payer response"],
  ["others", "Waiting on others", "grey", "Tasks out to providers"],
  ["resolved", "Resolved by agent", "green", "Approved and recorded"],
];
const PA_PRE = [
  { id: "pa1", grp: "decision", kind: "draft", patient: "Owen Bradley", payer: "UnitedHealthcare", service: "MRI of the knee", auth: "", start: "", end: "", orders: ["73721", "73560"], note: "4 of 4 criteria met. Review the draft request and packet.", state: ["Needs Authorization", "red", "Nov 27, 12:47 AM"], status: ["Needs Auth", "amber"], who: "U", dr: "Dana Whitfield PA-C", portal: "UnitedHealthcare Provider Portal" },
  { id: "pa2", grp: "decision", kind: "denied", patient: "Nadia Frost", payer: "Cigna", service: "Joint injection", auth: "", start: "", end: "", orders: ["J1010", "20610"], note: "No documented trial of oral anti-inflammatory medication", state: ["Auth Requested", "blue", "Nov 27, 1:20 AM"], status: ["Needs Auth", "amber"], who: "J", dr: "Dr. Lena Moreau", portal: "eviCore" },
  { id: "pa3", grp: "decision", kind: "draft", patient: "Aisha Patel", payer: "Cigna", service: "Physical therapy extension", auth: "", start: "", end: "", util: { done: 3, sched: 1, claimed: 0, exceeded: 4 }, note: "4 of 4 criteria met. Review the extension request.", state: ["Needs Authorization", "red", "Nov 26, 10:43 PM"], status: ["Needs Auth", "amber"], who: "E", dr: "Dr. Lena Moreau", portal: "Cigna Provider Portal" },
  { id: "pa4", grp: "decision", kind: "draft", patient: "Carmen Ruiz", payer: "Humana", service: "Spinal injection", auth: "", start: "", end: "", util: { done: 1, sched: 0, claimed: 0, exceeded: 1 }, note: "4 of 4 criteria met. Review the draft request.", state: ["Needs Authorization", "red", "Nov 27, 6:05 AM"], status: ["Needs Auth", "amber"], who: "J", dr: "Dana Whitfield PA-C", portal: "Humana Provider Portal" },
  { id: "pa5", grp: "working", kind: "payer", patient: "Xavier Nielson", payer: "BCBS", service: "Sleep study", auth: "", start: "", end: "", util: { done: 0, sched: 0, claimed: 0, avail: 0 }, ref: "BCB-R-4471032", note: "Sent to Availity. Reference BCB-R-4471032.", state: ["Auth Requested", "blue", "Nov 24, 11:37 PM"], status: ["Needs Auth", "amber"], who: "J", dr: "Dr. Omar Haddad", portal: "Availity" },
  { id: "pa6", grp: "working", kind: "payer", patient: "Robert Kim", payer: "Aetna", service: "Cardiac stress test", auth: "", start: "", end: "", util: { done: 0, sched: 0, claimed: 0, avail: 0 }, ref: "AET-R-5519220", note: "Sent to Availity. Reference AET-R-5519220.", state: ["Auth Requested", "blue", "Nov 25, 11:25 AM"], status: ["Needs Auth", "amber"], who: "J", dr: "Dr. Omar Haddad", portal: "Availity" },
  { id: "pa7", grp: "working", kind: "payer", patient: "Thomas Greene", payer: "Medicare", service: "Physical therapy evaluation", auth: "", start: "", end: "", util: { done: 0, sched: 1, claimed: 0, exceeded: 1 }, ref: "MCR-2291840", note: "Sent to the Medicare portal. Reference MCR-2291840.", state: ["Auth Requested", "blue", "Nov 27, 4:21 AM"], status: ["Needs Auth", "amber"], who: "J", dr: "Dr. Lena Moreau", portal: "Medicare portal" },
  { id: "pa8", grp: "working", kind: "payer", patient: "Brittany Cole", payer: "Aetna", service: "Knee arthroscopy", auth: "", start: "", end: "", util: { done: 0, sched: 1, claimed: 0, exceeded: 1 }, ref: "AET-R-5523351", note: "Sent to Availity. Reference AET-R-5523351.", state: ["Auth Requested", "blue", "Nov 26, 9:14 PM"], status: ["Needs Auth", "amber"], who: "E", dr: "Dana Whitfield PA-C", portal: "Availity" },
  { id: "pa9", grp: "others", kind: "provider", patient: "Priya Raman", payer: "Aetna", service: "Lab panel and imaging", auth: "", start: "", end: "", orders: ["75956"], ref: "AET-R-5521907", missing: "clinical notes supporting CPT 75956", note: "Waiting on Dana Whitfield PA-C", state: ["Auth Requested", "blue", "Nov 26, 1:49 PM"], status: ["Needs Auth", "amber"], who: "J", dr: "Dana Whitfield PA-C", portal: "Availity" },
  { id: "pa10", grp: "others", kind: "patient", patient: "Marcus Hale", payer: "Anthem", service: "Sleep apnea device", auth: "", start: "", end: "", orders: ["E0601"], missing: "a signed consent form", note: "Waiting on the patient: signed consent form", state: ["Auth Requested", "blue", "Nov 26, 10:05 AM"], status: ["Needs Auth", "amber"], who: "E", dr: "Dr. Omar Haddad", portal: "Anthem Provider Portal" },
  { id: "pa11", grp: "others", kind: "provider", patient: "Elena Duarte", payer: "Humana", service: "Orthopedic surgery consult", auth: "", start: "", end: "", orders: ["99243"], ref: "HUM-R-3318842", missing: "a peer-to-peer call with the Humana medical director on Nov 28 at 10:00 AM", note: "Waiting on Dr. Lena Moreau: peer-to-peer on Nov 28", state: ["Peer to Peer", "blue", "Nov 27, 8:30 AM"], status: ["Needs Auth", "amber"], who: "J", dr: "Dr. Lena Moreau", portal: "Humana Provider Portal" },
  { id: "pa12", grp: "resolved", kind: "approved", patient: "Hannah Lee", payer: "Aetna", service: "MRI of the brain", auth: "58213", start: "11/28/2026", end: "02/28/2027", orders: ["70553"], note: "Approved. Authorization 58213 is recorded.", state: ["Authorized", "green", "Nov 26, 2:02 PM"], status: ["Authorized", "green"], who: "J", dr: "Dana Whitfield PA-C", portal: "Availity" },
];
const PA_REF = [
  { id: "rf1", grp: "decision", kind: "draft", patient: "Marta Gill", payer: "Aetna", service: "Cardiology referral", auth: "", start: "", end: "", util: { done: 0, sched: 2, claimed: 0, avail: 4 }, note: "4 of 4 criteria met. Review the referral.", state: ["Needs Referral", "red", "Nov 27, 7:10 AM"], status: ["Needs Referral", "amber"], who: "J", dr: "Dr. Omar Haddad", portal: "Aetna Provider Portal" },
  { id: "rf2", grp: "decision", kind: "draft", patient: "Peter Cho", payer: "Cigna", service: "Dermatology referral", auth: "", start: "", end: "", util: { done: 0, sched: 0, claimed: 0, avail: 3 }, note: "4 of 4 criteria met. Review the referral.", state: ["Needs Referral", "red", "Nov 26, 4:45 PM"], status: ["Needs Referral", "amber"], who: "E", dr: "Dr. Lena Moreau", portal: "Cigna Provider Portal" },
  { id: "rf3", grp: "working", kind: "payer", patient: "Lucas Berg", payer: "BCBS", service: "Orthopedics referral", auth: "", start: "", end: "", util: { done: 0, sched: 1, claimed: 0, avail: 5 }, ref: "BCB-RF-2208841", note: "Sent to Availity. Reference BCB-RF-2208841.", state: ["Referral Requested", "blue", "Nov 25, 2:15 PM"], status: ["Needs Referral", "amber"], who: "J", dr: "Dana Whitfield PA-C", portal: "Availity" },
  { id: "rf4", grp: "working", kind: "payer", patient: "Ines Park", payer: "Humana", service: "Neurology referral", auth: "", start: "", end: "", util: { done: 1, sched: 0, claimed: 0, avail: 2 }, ref: "HUM-RF-6610293", note: "Sent to the Humana portal. Reference HUM-RF-6610293.", state: ["Referral Requested", "blue", "Nov 26, 11:02 AM"], status: ["Needs Referral", "amber"], who: "J", dr: "Dr. Omar Haddad", portal: "Humana portal" },
  { id: "rf5", grp: "others", kind: "provider", patient: "Sam Ortega", payer: "Aetna", service: "Pulmonology referral", auth: "", start: "", end: "", util: { done: 0, sched: 0, claimed: 0, avail: 4 }, ref: "AET-RF-7712046", missing: "the referring provider's signature on the form", note: "Waiting on Dana Whitfield PA-C", state: ["Referral Requested", "blue", "Nov 26, 9:30 AM"], status: ["Needs Referral", "amber"], who: "E", dr: "Dana Whitfield PA-C", portal: "Availity" },
  { id: "rf6", grp: "resolved", kind: "approved", patient: "Diane Roy", payer: "Cigna", service: "Endocrinology referral", auth: "RF-40211", start: "11/20/2026", end: "05/20/2027", util: { done: 1, sched: 1, claimed: 0, avail: 2 }, note: "Approved. Referral RF-40211 is recorded.", state: ["Referred", "green", "Nov 25, 9:48 AM"], status: ["Referred", "green"], who: "J", dr: "Dr. Lena Moreau", portal: "Cigna Provider Portal" },
];
const PA_SHORT = (p) => p.split(" ")[0];
/* The summary and the suggested actions of one row, in the same shape as a claim's brief */
function paBrief(r) {
  const S = PA_SHORT(r.payer), svc = r.service.toLowerCase();
  const A = (title, body, chips, cta, done) => ({ title, body, chips, cta, done });
  const use = r.util && r.util.exceeded > 0 ? "The current authorization shows " + r.util.done + " completed, " + r.util.sched + " scheduled and " + r.util.exceeded + " exceeded. " : "";
  if (r.kind === "draft" && r.id === "pa1") return {
    stand: ["Auth Agent picked up the order from ", { link: "Dana Whitfield PA-C's visit note" }, ", matched 4 of 4 UnitedHealthcare imaging criteria to the chart, and drafted the request and packet for the MRI of the knee. The packet has 45 documents. The 11/03 visit note supports two criteria: knee pain for 6 weeks or longer, and an exam that suggests internal derangement. 4 of 4 criteria met. Ready to send to the UnitedHealthcare Provider Portal."],
    next: ["Review the draft and the packet. The UnitedHealthcare Provider Portal is not connected, so the agent cannot submit until you connect it."],
    actions: [
      A("Review draft", [{ bold: "Review draft:" }, " The agent drafted the request and the packet for the MRI of the knee. 4 of 4 criteria are met and the packet holds the chart evidence. It sends nothing until you have reviewed it."], [["Draft", "Ready for review", "Reviewed"]], "Review draft", "Reviewed"),
      A("Connect the portal and submit", [{ bold: "Connect and submit:" }, " The UnitedHealthcare Provider Portal is not connected, so the agent cannot submit. Connect it and the agent sends the request and packet for the MRI of the knee."], [["Portal", "Not connected", "Connected"], ["Auth: State", "Needs Authorization", "Auth Requested"]], "Connect and submit", "Submitted"),
    ],
  };
  if (r.kind === "draft") return {
    stand: ["Auth Agent picked up the order from ", { link: r.dr + "'s visit note" }, ", matched 4 of 4 " + S + " criteria to the chart, and drafted the request and packet for the " + svc + ". " + use + "4 of 4 criteria met. Ready to send to the " + r.portal + "."],
    next: ["Review the draft and the packet, then approve it. The " + r.portal + " is connected, so the agent can submit as soon as you accept."],
    actions: [
      A("Review draft", [{ bold: "Review draft:" }, " The agent drafted the request and the packet for the " + svc + ". 4 of 4 criteria are met and the packet holds the chart evidence. It sends nothing until you have reviewed it."], [["Draft", "Ready for review", "Reviewed"]], "Review draft", "Reviewed"),
      A("Submit to the " + r.portal, [{ bold: "Submit:" }, " The agent sends the request and the packet, then watches for " + S + "'s answer."], [["Auth: State", "Needs Authorization", "Auth Requested"], ["Agent", "Review draft", "Waiting on payer"]], "Submit", "Submitted"),
    ],
  };
  if (r.kind === "denied") return {
    stand: ["This request was denied. After you approved the draft, Auth Agent submitted it to eviCore (reference EV-88213047). It transcribed ", { link: "a voicemail from eviCore" }, " (1:21 PM): not approved. The payer's reason: no documented trial of oral anti-inflammatory medication. The agent found the missing documentation in the 10/02 visit note."],
    next: ["The chart has it: naproxen was prescribed on 10/02 and stopped on 10/30 for lack of relief. That note was not in the first packet. An appeal with it attached answers the reviewer directly."],
    src: [{ link: "Voicemail, 1:21 PM" }, " from the eviCore clinical review: the request for Nadia Frost was not approved. Payer's reason: no documented trial of oral anti-inflammatory medication."],
    actions: [
      A("Draft an appeal", [{ bold: "Draft an appeal:" }, " Appeal to Cigna and eviCore with the 10/02 visit note attached. It shows naproxen prescribed on 10/02 and stopped on 10/30 for lack of relief."], [["Auth: State", "Denied", "Appeal drafted"], ["Packet", "First packet", "First packet + 10/02 visit note"]], "Draft an appeal", "Drafted"),
      A("Request peer-to-peer", [{ bold: "Request peer-to-peer:" }, " Ask eviCore's clinical reviewer for a peer-to-peer call with the ordering provider if the appeal does not settle it."], [["Auth: State", "Denied", "Peer to Peer requested"]], "Request peer-to-peer", "Requested"),
    ],
  };
  if (r.kind === "payer") return {
    stand: ["Auth Agent submitted the request to " + S + (r.state[2] === "Just now" ? " just now" : " on " + r.state[2]) + " (", { link: "reference " + r.ref }, "). " + use + "It is checking the payer portal for an answer. Payers usually answer within 2 business days."],
    next: ["Nothing for you to do right now. The agent checks again every 4 hours and tells you as soon as " + S + " answers."],
    actions: [
      A("Check the status now", [{ bold: "Check status:" }, " The agent looks at the " + S + " portal right now instead of waiting for the next check."], [["Auth: Status", "Needs Auth", "Checked just now"]], "Check status", "Checked"),
      A("Call " + S + " provider services", [{ bold: "Call:" }, " The agent finds the provider line and the reference number so you can call, and logs the call on the authorization."], [["Task", "None", "Call logged"]], "Log the call", "Logged"),
    ],
  };
  if (r.kind === "provider" && r.id === "pa9") return {
    stand: ["Auth Agent submitted the request to Availity (reference AET-R-5521907). It read ", { link: "an email from Aetna Provider Services" }, " (1:49 PM): more information needed. Missing: clinical notes supporting CPT 75956. The agent sent a task to Dana Whitfield PA-C to add them. Waiting on provider."],
    next: ["Waiting on Dana Whitfield PA-C. Task sent: add clinical notes supporting CPT 75956 for Priya Raman (Aetna asked). The agent adds the notes to the packet and sends them to Aetna as soon as they arrive."],
    src: [{ link: "Email, 1:49 PM" }, " from Aetna Provider Services: we need clinical notes to finish the review."],
    actions: [
      A("Remind Dana Whitfield PA-C", [{ bold: "Remind:" }, " Send a reminder for the task: add clinical notes supporting CPT 75956 for Priya Raman (Aetna asked)."], [["Task", "Sent", "Reminder sent"]], "Send reminder", "Sent"),
      A("Mark the provider task done", [{ bold: "Mark done:" }, " Use this once the notes are in the chart. The agent adds them to the packet and sends them to Aetna."], [["Auth: State", "Waiting on provider", "Waiting on payer"], ["Packet", "Notes missing", "Notes added"]], "Mark done", "Done"),
    ],
  };
  if (r.kind === "provider") return {
    stand: ["Auth Agent submitted the request (", { link: "reference " + r.ref }, "). " + S + " needs more from the provider: " + r.missing + ". The agent sent a task to " + r.dr + ". Waiting on provider."],
    next: ["Waiting on " + r.dr + ". The agent continues as soon as the provider finishes the task."],
    actions: [
      A("Remind " + r.dr, [{ bold: "Remind:" }, " Send a reminder for the task: " + r.missing + " for " + r.patient + "."], [["Task", "Sent", "Reminder sent"]], "Send reminder", "Sent"),
      A("Mark the provider task done", [{ bold: "Mark done:" }, " Use this once the task is finished. The agent updates the packet and sends it to " + S + "."], [["Auth: State", "Waiting on provider", "Waiting on payer"]], "Mark done", "Done"),
    ],
  };
  if (r.kind === "patient") return {
    stand: ["Auth Agent drafted the request for the " + svc + ", but " + S + " needs " + r.missing + " from the patient. The agent texted " + r.patient + " the form. Waiting on the patient."],
    next: ["Wait for the form. The agent adds it to the packet and submits as soon as it arrives."],
    actions: [
      A("Send the form again", [{ bold: "Resend:" }, " Send " + r.patient + " a text with the form and a reminder of the date."], [["Task", "Sent", "Reminder sent"]], "Send form", "Sent"),
      A("Mark the form received", [{ bold: "Mark received:" }, " Use this when the signed form is back. The agent adds it to the packet and submits."], [["Auth: State", "Waiting on patient", "Waiting on payer"]], "Mark received", "Received"),
    ],
  };
  return {
    stand: [S + " approved the request for the " + svc + ". " + (r.auth ? "Authorization " + r.auth + " is recorded for " + r.start + " to " + r.end + "." : "")],
    next: ["Nothing to do. Schedule the service inside the approved dates."],
    actions: [],
  };
}
/* What accepting each suggested action changes on the row */
function paOutcome(r, i) {
  const S = PA_SHORT(r.payer), ref = S.slice(0, 3).toUpperCase() + "-R-" + (5500000 + (hashId(r.id) % 90000));
  if (r.kind === "draft") return i === 0 ? { note: "Draft reviewed. Ready to send.", toast: "Draft reviewed" } : { grp: "working", kind: "payer", ref, note: "Sent to the " + r.portal + ". Reference " + ref + ".", state: ["Auth Requested", "blue", "Just now"], toast: "Submitted to the " + r.portal };
  if (r.kind === "denied") return i === 0 ? { kind: "draft", note: "Appeal drafted. Review it before it goes out.", state: ["Appeal Drafted", "red", "Just now"], toast: "Appeal drafted" } : { grp: "others", kind: "provider", ref: "EV-88213047", missing: "a peer-to-peer call with the eviCore clinical reviewer", note: "Peer-to-peer requested with eviCore", state: ["Peer to Peer", "blue", "Just now"], toast: "Peer-to-peer requested" };
  if (r.kind === "payer") return i === 0 ? { note: "Checked just now. Still pending.", toast: "Checked the " + S + " portal" } : { note: "Call logged just now.", toast: "Call logged" };
  if (r.kind === "provider" || r.kind === "patient") return i === 0 ? { note: "Reminder sent just now.", toast: "Reminder sent" } : { grp: "working", kind: "payer", ref, note: "Resubmitted. Reference " + ref + ".", state: ["Auth Requested", "blue", "Just now"], toast: "Back with the payer" };
  return {};
}
function PaUtil({ r }) {
  const u = r.util;
  if (!u) return <span className="pa-chips">{(r.orders || []).map((c) => <span key={c} className="pa-code">{c}</span>)}</span>;
  const tot = u.done + u.sched + u.claimed + (u.exceeded || 0), seg = (n, c) => (n > 0 ? <i style={{ flex: n, background: c }} /> : null);
  return (
    <div className="pa-util">
      <span className={"pa-bar" + (tot === 0 ? " none" : "")}>{seg(u.done, "#4f6df5")}{seg(u.claimed, "#2f9e44")}{seg(u.sched, "#9db4ff")}{seg(u.exceeded || 0, "#d64545")}</span>
      <span className="pa-lg"><span><b style={{ background: "#4f6df5" }} />{u.done} Completed</span><span><b style={{ background: "#2f9e44" }} />{u.claimed} Claimed</span><span><b style={{ background: "#9db4ff" }} />{u.sched} Scheduled</span>{u.exceeded != null ? <span><b className="tri" />{u.exceeded} Exceeded</span> : <span><b style={{ background: "#737373" }} />{u.avail} Available</span>}</span>
    </div>
  );
}
function PaOrders({ r }) {
  const u = r.util, tip = u ? u.done + " completed, " + u.claimed + " claimed, " + u.sched + " scheduled" + (u.exceeded != null ? ", " + u.exceeded + " exceeded" : ", " + u.avail + " available") : "";
  const none = u && u.done + u.sched + u.claimed + (u.exceeded || 0) === 0;
  return (
    <span className="pa-or">
      <b title={r.service}>{r.service}</b>
      {u ? (
        <span className="pa-us" title={tip}>
          <span className={"pa-m" + (none ? " none" : "")} aria-hidden="true"><i className="d" style={{ flex: u.done + u.claimed }} /><i className="s" style={{ flex: u.sched }} />{u.exceeded > 0 && <i className="x" style={{ flex: Math.min(u.exceeded, 4) }} />}</span>
          <em>{none ? "No visits yet" : u.done + " done, " + u.sched + " scheduled"}</em>
          {u.exceeded > 0 && <strong className="over">{u.exceeded} over</strong>}
        </span>
      ) : <span className="pa-cd">{(r.orders || []).join(", ")}</span>}
    </span>
  );
}
function PaAgent({ r, onOpen }) {
  const pill = r.kind === "draft" ? <button className="pa-pill draft" onClick={(e) => { e.stopPropagation(); onOpen(r.id); }}>Review draft</button>
    : r.kind === "denied" ? <span className="pa-pill red">Denied</span>
    : r.kind === "payer" ? <span className="pa-pill blue"><i />Waiting on payer</span>
    : r.kind === "provider" ? <span className="pa-pill amber">Waiting on provider</span>
    : r.kind === "patient" ? <span className="pa-pill amber">Waiting on patient</span>
    : <span className="pa-pill green">Approved</span>;
  return <span className="pa-ag">{pill}<span className="pa-note" title={r.note}>{r.note}</span></span>;
}
function PaTable({ rows, referrals, force, step, onAccept, notify, lean, openId, collapsed }) {
  const g0 = openId ? (rows.find((r) => r.id === openId) || {}).grp : null;
  const [shut, setShut] = useState(() => new Set((collapsed ? ["decision", "working", "others", "resolved"] : ["working", "others", "resolved"]).filter((k) => k !== g0)));
  const [openR, setOpenR] = useState(() => new Set(openId ? [openId] : []));
  const [chk, setChk] = useState(() => new Set());
  const [votes, setVotes] = useState({});
  const flip = (set, setter, v) => { const n = new Set(set); n.has(v) ? n.delete(v) : n.add(v); setter(n); };
  const accept = (r, i) => { const o = paOutcome(r, i); onAccept(r, i); if (o.grp) setShut((p) => { const n = new Set(p); n.delete(o.grp); return n; }); }; /* the group it moved to opens, so the row stays in view */
  const cols = lean ? ["Patient", "Payer", "Utilization/Orders", "Status", "Authorization", "Assignee"] : ["Patient", "Agent", "Payer", referrals ? "Visits" : "Utilization/Orders", "State", "Status", referrals ? "Referral" : "Authorization", "Assignee"];
  const widths = lean ? [170, 150, 0, 120, 180, 80] : [130, 0, 124, 192, 158, 110, 140, 72]; /* one column takes what is left */
  const nc = cols.length + 2; /* the group and the open row span the whole table */
  const short = (d) => d.replace(/\/20(\d\d)/g, "/$1");
  const allSel = rows.length > 0 && rows.every((r) => chk.has(r.id));
  const visible = PA_GROUPS.filter(([k]) => rows.some((r) => r.grp === k));
  return (
    <>
      <div className="dt-box">
        <div className="dt-scroll">
          <table className={"cltbl dt-t pl-t pa-t" + (lean ? " pa-lean" : "")}>
            <colgroup><col style={{ width: 36 }} /><col style={{ width: 36 }} />{widths.map((w, i) => <col key={i} style={w ? { width: w } : undefined} />)}</colgroup>
            <thead><tr>
              <th className="exp" /><th className="sel"><Cb label="Select all" checked={allSel} indeterminate={chk.size > 0 && !allSel} onChange={() => setChk(allSel ? new Set() : new Set(rows.map((r) => r.id)))} /></th>
              {cols.map((c, i) => <th key={c} className={i === cols.length - 1 ? "pa-who" : ""}>{c}</th>)}
            </tr></thead>
            <tbody>
              {visible.map(([k, label, tone, desc]) => {
                const list = rows.filter((r) => r.grp === k), closed = !force && shut.has(k);
                return (
                  <React.Fragment key={k}>
                    <tr className="clgrp" onClick={() => flip(shut, setShut, k)}>
                      <td colSpan={nc}><div className="clgin"><button className="ibtn" aria-label={(closed ? "Expand " : "Collapse ") + label} aria-expanded={!closed} onClick={(e) => { e.stopPropagation(); flip(shut, setShut, k); }}><ChevronDown size={18} className={closed ? "rot" : ""} /></button><span className={"pl-pill " + tone}><i />{label}</span><span className="pl-count"><b>{list.length}</b> {list.length === 1 ? "authorization" : "authorizations"}</span><span className="pl-desc">{desc}</span></div></td>
                    </tr>
                    {!closed && list.map((r) => {
                      const isX = openR.has(r.id), b = isX ? paBrief(r) : null, st = step[r.id] || 0;
                      const toggle = () => flip(openR, setOpenR, r.id);
                      return (
                        <React.Fragment key={r.id}>
                          <tr id={"parow-" + r.id} className={(chk.has(r.id) ? "picked" : "") + (isX ? " open" : "")} onClick={toggle}>
                            <td className={"exp" + (isX ? " stripe" : "")}><button className="ibtn" aria-label={(isX ? "Collapse " : "Expand ") + r.patient} aria-expanded={isX} aria-controls={"pa-" + r.id} onClick={(e) => { e.stopPropagation(); toggle(); }}><ChevronDown size={18} className={isX ? "" : "rot"} /></button></td>
                            <td className="sel" onClick={(e) => e.stopPropagation()}><Cb label={"Select " + r.patient} checked={chk.has(r.id)} onChange={() => flip(chk, setChk, r.id)} /></td>
                            <td><button className="plink" onClick={(e) => { e.stopPropagation(); notify(); }}>{r.patient}</button></td>
                            {!lean && <td><PaAgent r={r} onOpen={(id) => setOpenR((p) => new Set([...p, id]))} /></td>}
                            <td><button className="plink" onClick={(e) => { e.stopPropagation(); notify(); }}>{r.payer}</button></td>
                            <td>{lean ? <PaOrders r={r} /> : <PaUtil r={r} />}</td>
                            {!lean && <td><span className={"pa-st " + r.state[1]}><b>{r.state[0]}</b><em>{r.state[2]}</em></span></td>}
                            <td><span className="pa-ss"><i className={r.status[1]} />{r.status[0]}</span></td>
                            <td><span className="pa-au">{r.auth ? <><b>{r.auth}</b><em>{short(r.start)} to {short(r.end)}</em></> : <em>{referrals ? "Not referred yet" : "Not authorized yet"}</em>}</span></td>
                            <td className="pa-who"><span className="pa-av">{r.who}</span></td>
                          </tr>
                          {isX && (
                            <tr className="myctx"><td colSpan={nc}>
                              <div className="mypanel" id={"pa-" + r.id} tabIndex={-1} role="region" aria-label={r.patient + " details"}>
                                <div className="mp-l"><h3>Where things stand</h3><p>{segs(b.stand, notify)}</p><h3>What to do next</h3><p>{segs(b.next, notify)}</p>{b.src && <><h3>Where this came from</h3><p>{segs(b.src, notify)}</p></>}<p className="pa-files">{segs([{ link: "Criteria, packet, and chart files" }], notify)}</p></div>
                                <div className="mp-r" aria-label="Suggested actions">
                                  {b.actions.length ? b.actions.map((a, i) => (
                                    <ActionStep key={r.id + r.kind + i} a={a} notify={notify} vote={votes[r.id + ":" + i]} onVote={(v) => setVotes((p) => ({ ...p, [r.id + ":" + i]: p[r.id + ":" + i] === v ? null : v }))}
                                      mode={i === 0 ? (st === 0 ? "active" : "done") : st === 0 ? "waiting" : st === 1 ? "active" : "done"} onAccept={() => accept(r, i)} />
                                  )) : <p className="ag-muted">Nothing for you to do. The agent recorded the {referrals ? "referral" : "authorization"}.</p>}
                                </div>
                              </div>
                            </td></tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <div className="empty"><b>Nothing matches.</b><span>Try a different search or clear the filter.</span></div>}
        </div>
      </div>
      {chk.size > 0 && <BulkBar n={chk.size} onAssign={() => notify()} onAsk={() => notify()} onClear={() => setChk(new Set())} />}
    </>
  );
}
function PriorAuthPage({ notify, over, step, onAccept }) {
  const [tab, setTab] = useState("pre");
  const [pick, setPick] = useState(null);
  const [q, setQ] = useState("");
  const [pay, setPay] = useState(() => new Set());
  const ref = tab === "ref";
  const all = (ref ? PA_REF : PA_PRE).map((r) => ({ ...r, ...(over[r.id] || {}) }));
  const term = q.trim().toLowerCase();
  const rows = all.filter((r) => (!pick || r.grp === pick) && (pay.size === 0 || pay.has(r.payer)) && (!term || (r.patient + " " + r.payer + " " + r.auth + " " + r.service + " " + (r.orders || []).join(" ")).toLowerCase().includes(term)));
  const counts = Object.fromEntries(PA_GROUPS.map(([k]) => [k, all.filter((r) => r.grp === k).length]));
  const payers = [...new Set(all.map((r) => r.payer))];
  const flip = (set, setter, v) => { const n = new Set(set); n.has(v) ? n.delete(v) : n.add(v); setter(n); };
  const switchTab = (k) => { setTab(k); setPick(null); setQ(""); setPay(new Set()); };
  return (
    <div className="hub ext tlpg papg">
      <div className="pa-tiles">
        {PA_GROUPS.map(([k, l, , sub]) => <button key={k} className={"pa-tile" + (pick === k ? " on" : "")} aria-pressed={pick === k} onClick={() => setPick(pick === k ? null : k)}><span className="pa-tl">{l}</span><b>{counts[k]}</b><span className="pa-ts">{sub}</span></button>)}
      </div>
      <DsTableHeader
        views={<DsTabs label="Pre-certification and referrals" value={tab} onChange={switchTab} tabs={[["pre", "Pre-Certification"], ["ref", "Referrals"]]} />}
        actions={<>
          <ExtMenu label="Filter by payer" iconNode={<><FigIcon name="filter" size={16} />{pay.size > 0 && <i className="fil-dot" />}</>}>{() => (
            <div className="xm-sec"><b>Payer</b>{payers.map((p) => <label key={p} className="xm-ck"><Cb label={p} checked={pay.has(p)} onChange={() => flip(pay, setPay, p)} />{p}</label>)}{pay.size > 0 && <button className="link" onClick={() => setPay(new Set())}>Clear</button>}</div>)}
          </ExtMenu>
          <button className="ibtn" aria-label="Display" title="Display" onClick={() => notify()}><FigIcon name="settings" size={16} /></button>
          <button className="btn" onClick={() => notify()}><FigIcon name="download" size={16} />Download filtered view</button>
          <button className="btn primary" onClick={() => notify()}>{ref ? "Create referral" : "Create authorization"}</button>
        </>}
        search={<label className="ds-search"><input aria-label="Search authorizations" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} /><Search size={16} /></label>}
      />
      <PaTable key={tab} rows={rows} referrals={ref} force={!!pick} step={step} onAccept={onAccept} notify={notify} />
    </div>
  );
}

function HubPage({ agents, claims, activity, onOpen, onNew, onPause, onDelete, persona, myGone, onOpenClaims, onReview, onEdit, notify, gen, onGen, pa, onOpenTask, renderAgent, homeCard, onHomeCardUsed }) {
  const mgr = persona === "manager";
  const [del, setDel] = useState(null);
  const [openCard, setOpenCard] = useState(() => homeCard || null); /* one agent open at a time */
  const [jump, setJump] = useState(null); /* a task picked in the Needs review column */
  const [col, setCol] = useState(() => (persona === "manager" ? null : "review")); /* billers start with Needs review open; managers start with Team */
  useEffect(() => { setCol(persona === "manager" ? null : "review"); }, [persona]);
  const [teamFull, setTeamFull] = useState(false); /* Team takes the whole width */
  useEffect(() => { if (homeCard) { setOpenCard(homeCard); onHomeCardUsed && onHomeCardUsed(); } }, [homeCard]);
  const toggleCard = (id) => { setJump(null); setOpenCard((p) => (p === id ? null : id)); };
  const [pipeShut, setPipeShut] = useState(new Set(["reviewed", "working", "queued", "done"])); /* Needs you starts open, the rest folded and anchored to the bottom */
  const [kinds, setKinds] = useState(() => new Set()); /* which kinds of task Live activity shows; none picked means all */
  const rows = agents.map((a) => ({ a, st: agentStatus(a, claims), s: agentStats(a, claims) }));
  const active = rows.filter((r) => r.st === "Running" || r.st === "Waiting on schedule").length;
  const stat = (icon, label, value, tip) => <div className="hub-stat" title={tip || label}><span className="hub-ic">{icon}</span><span className="hub-sl">{label}</span><b>{value}</b></div>;
  const byId = Object.fromEntries(agents.map((a) => [a.id, a]));
  const log = [...activity].filter((e) => byId[e.agentId]).sort((x, y) => y.t - x.t).slice(0, 30);
  const allTasks = buildTasks(claims, activity, agents, gen || {}, pa || []);
  const needs = allTasks.filter((x) => x.grp === "needs").length;
  const kindCounts = allTasks.reduce((m, t) => { m[t.kind] = (m[t.kind] || 0) + 1; return m; }, {});
  const shownTasks = kinds.size ? allTasks.filter((t) => kinds.has(t.kind)) : allTasks;
  const tpls = athelasTemplates();
  const U = (a) => agentU(a, allTasks);
  const completion = allTasks.length ? Math.round((allTasks.filter((x) => x.grp === "done").length / allTasks.length) * 100) : 0;
  const approvedN = rows.reduce((n, r) => n + r.s.approved, 0) + allTasks.filter((x) => x.ex && x.grp === "done" && /^Approved/.test(x.note)).length, mins = approvedN * MIN_PER_RESULT;
  const saved = mins >= 60 ? (mins / 60).toFixed(1) + " hrs" : mins + " min";
  const taskIcon = (ty) => (/posting/i.test(ty) ? Wallet : /denial/i.test(ty) ? Ban : /portal/i.test(ty) ? Search : /coding/i.test(ty) ? Code : /eligib/i.test(ty) ? ShieldCheck : ClipboardCheck);
  const bItems = [];
  rows.filter((r) => r.a.paused).forEach((r) => bItems.push({ id: "p" + r.a.id, icon: Pause, tone: "gray", title: "Resume " + r.a.name, text: "Paused. It takes no new claims", cta: "Resume", go: () => onPause(r.a) }));
  rows.filter((r) => !r.a.paused && r.s.working === 0 && r.s.worked === 0).forEach((r) => bItems.push({ id: "i" + r.a.id, icon: Zap, tone: "gray", title: "Give " + r.a.name + " its first claims", text: "Assign claims or turn on auto-assign", cta: "Open", go: () => onOpen(r.a) }));
  const sysCount = bItems.length;
  const reviewTasks = allTasks.filter((t) => t.grp === "needs" && !t.ex).sort((x, y) => y.t - x.t);
  reviewTasks.slice(0, Math.max(0, 8 - sysCount)).forEach((t) => bItems.push({ id: "t" + t.id, icon: taskIcon(t.type), tint: catTint(agentCat(t.agent, tpls)), tone: "", title: "Review " + t.type.toLowerCase(), text: "Claim " + t.claim.id + " \u00b7 " + t.agent.name.replace(" Agent", ""), cta: "Review", go: () => onOpen(t.agent) }));
  const seeAll = () => { setPipeShut(new Set(["reviewed", "working", "queued", "done"])); setTimeout(() => { const el = document.getElementById("pl-needs"); if (el) el.scrollIntoView({ block: "nearest" }); }, 0); };
  const queue = claims.filter((c) => c.work && c.work.state === "ready" && byId[c.work.agentId]).sort((x, y) => (y.work.readyAt || 0) - (x.work.readyAt || 0)).slice(0, 12);
  const runningN = rows.filter((r) => !r.a.paused && r.s.working > 0).length;
  const people = AGENTS.filter((x) => x.kind === "person").length;
  const tile = (key, icon, label, value, tip) => {
    const on = col === key, flip = () => setCol(on ? null : key);
    return (
      <div className={"hub-stat hst-btn" + (on ? " on" : "")} title={tip} onClick={flip}>
        <span className="hub-ic">{icon}</span><span className="hub-sl">{label}</span><b>{value}</b>
        <button className="btn-ter hst-open" aria-expanded={on} aria-label={(on ? "Close " : "Open ") + label.toLowerCase() + " list"} onClick={(e) => { e.stopPropagation(); flip(); }}>{on ? "Close" : "Open"}</button>
      </div>
    );
  };
  const side = col === "review" ? "review" : mgr ? "team" : null; /* a manager always has Team open, Needs review can take its place */
  const review = allTasks.filter((t) => t.grp === "needs");
  const reviewBy = rows.map((r) => ({ a: r.a, list: review.filter((t) => t.agent.id === r.a.id) })).filter((g) => g.list.length);
  const jumpTo = (t) => onOpenTask && onOpenTask(t); /* a review item opens on its agent's page */
  return (
    <div className="hub fleet-home h3">
      <div className={"hub-stats" + (mgr ? " five" : "")}>
        {mgr ? (
          <>
            {stat(<Users size={16} />, "Open claims", (claims.length - (myGone || []).length).toLocaleString(), "Claims the team still has to work, owned by a person, a queue or an agent")}
            {stat(<FileText size={16} />, "Unassigned", claims.filter((c) => !c.assignee).length.toLocaleString(), "Claims that nobody owns")}
            {tile("review", <ClipboardCheck size={16} />, "Needs review", needs.toLocaleString(), "Show every result waiting for review")}
            {stat(<CircleCheck size={16} />, "Completion", completion + "%", "Share of the claims your agents worked that are finished and no longer in the queue")}
            {stat(<Users size={16} />, "Team", (people + agents.length).toLocaleString(), people + " billers and " + agents.length + " agents")}
          </>
        ) : (
          <>
            {stat(<AgentEmblem size={18} animate={false} />, "Active agents", active + "/" + rows.length, "Agents that are running or waiting for their next trigger, out of all agents")}
            {tile("review", <ClipboardCheck size={16} />, "Needs review", needs.toLocaleString(), "Show every result waiting for your review")}
            {stat(<CircleCheck size={16} />, "Completion", completion + "%", "Share of the claims your agents worked that are finished and no longer in the queue")}
            {stat(<Clock size={16} />, "Time saved", saved, "Estimated time saved, at " + MIN_PER_RESULT + " minutes per approved result")}
          </>
        )}
      </div>
      <div className={"h3-body" + (side ? " with-col" : "") + (side === "team" ? " team" : "") + (side === "team" && teamFull ? " full" : "")}>
        <section className="h3-agents" aria-label="Top agents">
          <div className="h3-agh"><div className="dt-title"><h2>Top agents</h2></div><button className="btn neutral" onClick={onNew}><FigIcon name="add" size={18} />Add Agent</button></div>
          {rows.map((r) => (
            <HomeAgentRow key={r.a.id} r={r} u={U(r.a)} cat={agentCat(r.a, tpls)} open={false} onToggle={() => onOpen(r.a)} onPause={onPause} onAskDelete={setDel}>
              {renderAgent && renderAgent(r.a, jump && jump.agentId === r.a.id ? { focus: { agentId: r.a.id, taskId: jump.taskId }, n: jump.n } : {})}
            </HomeAgentRow>
          ))}
          {rows.length === 0 && <div className="empty"><b>No agents yet.</b><span>Add an agent to get started.</span></div>}
        </section>
        {side === "review" && (
          <aside className="h3-col" aria-label="Needs review">
            <div className="h3-colh"><div className="dt-title"><h2>Needs review</h2></div><button className="ibtn" aria-label="Close Needs review" onClick={() => setCol(null)}><X size={16} /></button></div>
            <div className="h3-colb">
              {reviewBy.map(({ a, list }) => (
                <div key={a.id} className="h3-g">
                  <div className="h3-gh"><AgentMark color={agentColor(a)} size={20} /><b>{a.name}</b><span className="cr-ct">{list.length}</span></div>
                  {list.map((t) => { const K = (KINDS[t.kind] || KINDS.claim)[1]; return (
                    <button key={t.id} className={"h3-it" + (jump && jump.taskId === t.id ? " on" : "")} onClick={() => jumpTo(t)}>
                      <span className="it-ic" title={(KINDS[t.kind] || KINDS.claim)[0]}><K size={14} /></span>
                      <span className="h3-itx"><b>{t.ref || t.claim.id}</b><em>{(t.title || t.type) + " \u00b7 " + (t.subject || t.claim.payer)}</em></span>
                    </button>
                  ); })}
                </div>
              ))}
              {review.length === 0 && <p className="ag-muted">Nothing is waiting for you.</p>}
            </div>
          </aside>
        )}
        {side === "team" && (
          <aside className="h3-col h3-team" aria-label="Team">
            <TeamInsights claims={claims} agents={agents} myGone={myGone} full={teamFull} onFull={() => setTeamFull(!teamFull)} />
          </aside>
        )}
      </div>
      {del && (
        <Dialog title={"Delete " + del.name + "?"} confirmLabel="Delete agent" onConfirm={() => { onDelete(del); setDel(null); }} onCancel={() => setDel(null)}>
          <p>{agentStats(del, claims).worked} claims it worked go back to unassigned. This cannot be undone.</p>
        </Dialog>
      )}
    </div>
  );
}


const FOLLOWUPS = ["Check the payer portal first", "Only work Medicare claims", "Send every result to me for review"];

function DraftCard({ icon: I, title, desc, children }) {
  return (
    <section className="tcard">
      <div className="tcard-h"><span className="tcard-i"><I size={18} /></span><div><h3>{title}</h3><p>{desc}</p></div></div>
      {children && <div className="tcard-b">{children}</div>}
    </section>
  );
}

/* ---------- After the last Full Denial is solved: offer to build an agent for that work ---------- */
function seedFromFullDenials(count, taken) {
  let name = "Full Denials Agent", k = 2;
  while (taken.includes(name)) name = "Full Denials Agent " + k++;
  const lines = [
    BASE_LINE,
    "Work claims in Full Denials with CO-16 and remark M76 (diagnosis missing, incomplete or invalid).",
    "Review the diagnosis codes against the chart. Remove symptom, history or conflicting codes (Excludes1), correct the 7th character, and point every line to the confirmed diagnosis.",
    "Then prepare the resubmission to the payer. Do not send it until it is approved.",
    "Prepare claims with the same cause together, oldest first.",
    UNSURE_LINE,
  ];
  return {
    id: Date.now(),
    text: "Build an agent that does what I just did on the Full Denials: fix the diagnoses, then resubmit.",
    reply: "Here is a draft built from the Full Denials you just solved. You fixed the diagnoses on " + count + (count === 1 ? " claim" : " claims") + " and prepared each resubmission. I added the instructions, suggested context and an auto-assign rule for Commercial claims that stays off until you turn it on. Change anything below, then create the agent.",
    draft: { name, description: "Fixes the diagnoses on Full Denials (CO-16 / M76) and prepares the resubmission.", instructions: lines.join("\n"), context: ["Payer policies", "Appeals guide", "ICD-10 coding guidelines"], rule: { payer: "Commercial", on: false } },
  };
}
function AgentOffer({ offer, progress, onBuild, onLater, onView }) {
  if (offer.stage === "done") {
    const { total, ready } = progress, all = total > 0 && ready >= total;
    return (
      <section className="offer" role="region" aria-label="Agent set up" aria-live="polite">
        <span className="offer-i"><AgentEmblem size={22} animate={!all} /></span>
        <div className="offer-t">
          <div className="offer-c">
            <h3>{offer.name} is set up and working</h3>
            <p>{total > 0 ? "It started on " + total + " Full Denials that nobody owns yet. " : "It is watching for new Full Denials. "}Every result comes to you for review, and nothing is sent without your approval.</p>
          </div>
          <ul className="offer-ck">
            <li><Check size={14} />Instructions saved</li>
            <li><Check size={14} />{offer.docs} context documents added</li>
            {total > 0 && <li><Check size={14} />Started on {total} Full Denials</li>}
          </ul>
          {total > 0 && (
            <>
              <div className="offer-pg" role="progressbar" aria-label="Results ready for review" aria-valuemin={0} aria-valuemax={total} aria-valuenow={ready}><i style={{ width: (ready / total) * 100 + "%" }} /></div>
              <div className="offer-st">{all ? "All " + total + " results are ready for review" : ready + " of " + total + " ready for review"}</div>
            </>
          )}
          <div className="offer-b"><button className="offer-go" onClick={onLater}>Done</button><button className="offer-no" onClick={onView}>View agent</button></div>
        </div>
        <button className="ibtn offer-x" aria-label="Dismiss" onClick={onLater}><X size={16} /></button>
      </section>
    );
  }
  const { count } = offer;
  return (
    <section className="offer" role="region" aria-label="Build an agent for Full Denials">
      <span className="offer-i"><AgentEmblem size={22} /></span>
      <div className="offer-t">
        <div className="offer-c">
          <h3>Build an agent for Full Denials?</h3>
          <p>You solved all {count} Full Denials in My Claims. An agent can do the first pass next time: fix the diagnoses, prepare the resubmission, and send each result to you for review.</p>
        </div>
        <div className="offer-b"><button className="offer-go" onClick={onBuild}>Build Agent</button><button className="offer-no" onClick={onLater}>Not Now</button></div>
      </div>
      <button className="ibtn offer-x" aria-label="Dismiss" onClick={onLater}><X size={16} /></button>
    </section>
  );
}

/* ---------- triggers: when an agent runs (a time, or something that happens) ---------- */
const FREQS = [["once", "Once"], ["hourly", "Hourly"], ["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["yearly", "Yearly"]];
const WEEKDAYS = [["weekdays", "Weekdays"], ["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"]];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const EVENTS = [["assigned", "a new claim is assigned"], ["denied", "a claim is denied"], ["payment", "a payment arrives"], ["status", "a claim changes status"], ["alert", "an alert fires"], ["incident", "an incident is declared"], ["deploy", "a deploy is about to ship"], ["finding", "a security finding arrives"], ["skill", "a skill is proposed"]];
const DOMS = [...Array.from({ length: 28 }, (_, i) => [String(i + 1), "Day " + (i + 1)]), ["last", "Last day"]];
const DAYS31 = Array.from({ length: 31 }, (_, i) => [String(i + 1), String(i + 1)]);
const pad2 = (n) => String(n).padStart(2, "0");
const timeText = (at) => at.h + ":" + pad2(at.m) + " " + at.ap;
const tid = () => "t" + Math.random().toString(36).slice(2, 7);
const isoToday = () => TODAY.getFullYear() + "-" + pad2(TODAY.getMonth() + 1) + "-" + pad2(TODAY.getDate());
const newTrigger = (type) => (type === "event" ? { id: tid(), type: "event", event: "assigned" } : { id: tid(), type: "time", freq: "daily", day: "weekdays", dom: "1", month: 0, date: isoToday(), at: { h: 9, m: 0, ap: "AM" } });
const defaultTriggers = () => [{ ...newTrigger("time"), freq: "weekly", day: "weekdays", at: { h: 6, m: 0, ap: "AM" } }, newTrigger("event")];
const lc = (x) => x.charAt(0).toLowerCase() + x.slice(1);
function triggerText(t) {
  if (t.type === "event") return "When " + (EVENTS.find((e) => e[0] === t.event) || EVENTS[0])[1];
  const at = timeText(t.at);
  if (t.freq === "once") return "Once on " + new Date(t.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " at " + at;
  if (t.freq === "hourly") return "Hourly at :" + pad2(t.at.m);
  if (t.freq === "daily") return "Daily at " + at;
  if (t.freq === "weekly") return (t.day === "weekdays" ? "Weekdays" : WEEKDAYS.find((x) => x[0] === t.day)[1] + "s") + " at " + at;
  if (t.freq === "monthly") return "Monthly on " + (t.dom === "last" ? "the last day" : "day " + t.dom) + " at " + at;
  return "Yearly on " + MONTHS[t.month].slice(0, 3) + " " + t.dom + " at " + at;
}
const triggersSummary = (list) => (!list.length ? "None, runs when you ask" : list.slice(0, 2).map((t, i) => (i ? lc(triggerText(t)) : triggerText(t))).join(", ") + (list.length > 2 ? ", +" + (list.length - 2) + " more" : ""));
function waitingText(a) {
  const list = a.triggers;
  if (!list) return "Waiting for the next run, " + SCHEDULE + ".";
  const tm = list.find((x) => x.type === "time");
  if (tm) return "Waiting for the next run: " + lc(triggerText(tm)) + ".";
  const ev = list.find((x) => x.type === "event");
  return ev ? "Waiting until " + (EVENTS.find((e) => e[0] === ev.event) || EVENTS[0])[1] + "." : "Waiting until you run it.";
}
/* ---------- Athelas templates: ready-made agents. Adding one makes you your own copy of it. ---------- */
const TPL = (id, cat, by, icon, name, desc, lines, context, skills, triggers) => ({ id, cat, by, icon, name, desc, lines, context, skills, triggers });
const TPL_CATS = ["Revenue cycle", "Productivity", "Healthcare integration", "Engineering patterns", "Operations", "Compliance and security", "Business", "Meta"];
const athelasTemplates = () => [
  TPL("claim-status", "Revenue cycle", "Athelas", Search, "Claim Status Agent", "Checks where submitted claims stand and recommends the next action.", ["Check the status of submitted claims. Never send, post or appeal on your own. Leave every result for review.", "Look up each claim with /rcm-claim-status and say how fresh the answer is.", "If a payer response is hard to read, break it down with /x12-edi-handling.", "Recommend one next action per claim: wait, resubmit, appeal, call the payer or fix the data."], ["Payer portal guides", "Claim status code reference"], ["rcm-claim-status", "x12-edi-handling"], [{"type": "time", "freq": "weekly", "day": "weekdays", "at": {"h": 7, "m": 0, "ap": "AM"}}]),
  TPL("eligibility", "Revenue cycle", "Athelas", ShieldCheck, "Eligibility Agent", "Checks coverage before a visit or claim and explains what it found.", ["Check coverage before a visit or claim. Never send, post or appeal on your own. Leave every result for review.", "Get the benefit summary with /rcm-eligibility-check.", "Read 271 responses with /x12-edi-handling when needed.", "Flag other coverage and say which payer is primary."], ["Payer portal guides", "Eligibility checklist"], ["rcm-eligibility-check", "x12-edi-handling"], [{"type": "event", "event": "assigned"}]),
  TPL("denial-analysis", "Revenue cycle", "Athelas", Ban, "Denial Analysis Agent", "Finds why claims are denied and which denials can be prevented.", ["Study denials on aggregated data only. Never show patient-level details. Leave every finding for review.", "Group denials by payer, reason code and procedure with /rcm-denial-analysis.", "Name the root cause: eligibility, authorization, coding, documentation, timely filing or payer error.", "Estimate the recoverable dollars and say how sure you are."], ["Denial reason code reference", "Denial root-cause taxonomy"], ["rcm-denial-analysis"], [{"type": "time", "freq": "weekly", "day": "mon", "at": {"h": 7, "m": 0, "ap": "AM"}}]),
  TPL("appeals", "Revenue cycle", "Athelas", FilePlus, "Appeals Agent", "Drafts payer-specific appeal letters and tracks the appeal deadline.", ["Work denied claims as a first pass. Never send, post or appeal on your own. Leave every result for review.", "Draft the appeal with /rcm-appeal-letter and quote the payer policy for every claim you make.", "Check the deadline with /rcm-timely-filing-watch and escalate if it is under 3 days.", "Check where the claim stands with /rcm-claim-status before you draft, so you do not appeal a claim that was already paid.","If a fact is missing, list it instead of guessing."], ["Payer appeal rules", "Appeals guide"], ["rcm-appeal-letter", "rcm-timely-filing-watch", "rcm-claim-status"], [{"type": "event", "event": "denied"}]),
  TPL("posting", "Revenue cycle", "Athelas", Wallet, "Payment Posting Agent", "Reads remittances and prepares payments to be posted.", ["Prepare payments for posting. Never post on your own. Leave every result for review.", "Read each remittance with /rcm-eob-parse and hold the batch if the totals do not balance.", "Prepare the postings with /rcm-payment-posting and list the variances.", "Use /x12-edi-handling for 835 files."], ["Remittance posting SOP", "Deposit verification guide"], ["rcm-eob-parse", "rcm-payment-posting", "x12-edi-handling"], [{"type": "event", "event": "payment"}]),
  TPL("ar-followup", "Revenue cycle", "Athelas", RefreshCw, "AR Follow-up Agent", "Prioritizes aged accounts and recommends the next action on each.", ["Work aged accounts as a first pass. Never send, post or appeal on your own. Leave every result for review.", "Rank the accounts with /rcm-ar-followup.", "Check each one with /rcm-claim-status.", "If an appeal is the right step, draft it with /rcm-appeal-letter."], ["AR follow-up playbook", "Appeals guide"], ["rcm-ar-followup", "rcm-claim-status", "rcm-appeal-letter"], [{"type": "time", "freq": "weekly", "day": "weekdays", "at": {"h": 7, "m": 0, "ap": "AM"}}]),
  TPL("prior-auth", "Revenue cycle", "Athelas", ClipboardCheck, "Prior Authorization Agent", "Finds out if a service needs authorization and prepares the request.", ["Prepare authorization requests. Never send, post or appeal on your own. Leave every result for review.", "Decide if authorization is needed with /rcm-prior-auth and name the rule you used.", "Check coverage with /rcm-eligibility-check.", "Prepare the document checklist and draft the clinical summary from structured fields only."], ["Payer authorization rules", "Clinical documentation checklist"], ["rcm-prior-auth", "rcm-eligibility-check"], [{"type": "event", "event": "assigned"}]),
  TPL("coding-check", "Revenue cycle", "Athelas", Code, "Coding Check Agent", "Checks diagnosis and procedure codes and modifiers before and after submission.", ["Check codes as a first pass. Suggest, never change. A certified coder decides.", "Check codes and modifiers with /rcm-coding-check.", "Map between code systems with /terminology-mapping when needed."], ["ICD-10 coding guidelines", "CPT coding guidelines", "Payer policies"], ["rcm-coding-check", "terminology-mapping"], [{"type": "event", "event": "assigned"}]),
  TPL("underpayment", "Revenue cycle", "Athelas", ListChecks, "Underpayment Review Agent", "Compares what was paid with the contract and flags underpayments.", ["Review payments against the contract. Never send, post or appeal on your own. Leave every result for review.", "Read the remittance with /rcm-eob-parse.", "Compare it with the contract using /rcm-underpayment-review.", "List underpaid claims as appeal candidates."], ["Contract and fee schedule"], ["rcm-underpayment-review", "rcm-eob-parse"], [{"type": "event", "event": "payment"}]),
  TPL("timely-filing", "Revenue cycle", "Athelas", Clock, "Timely Filing Watch", "Warns before claims pass a filing or appeal deadline.", ["Watch deadlines. Only read and summarize. Never change a claim.", "List claims near their deadline with /rcm-timely-filing-watch and give the source of each deadline.", "Check for payer policy changes with /payer-policy-monitor."], ["Payer filing deadlines"], ["rcm-timely-filing-watch", "payer-policy-monitor"], [{"type": "time", "freq": "daily", "day": "weekdays", "at": {"h": 8, "m": 0, "ap": "AM"}}]),
  TPL("payer-policy", "Revenue cycle", "Athelas", FileText, "Payer Policy Monitor", "Notices payer policy changes and proposes updates to the reference files.", ["Watch public payer publications only. Propose updates for the owner to approve. Never edit a reference file yourself.", "Find changes with /payer-policy-monitor and record the source and date.", "Propose each update as a change for the payer owner."], ["Payer reference files"], ["payer-policy-monitor"], [{"type": "time", "freq": "weekly", "day": "mon", "at": {"h": 6, "m": 0, "ap": "AM"}}]),
  TPL("weekly-review", "Productivity", "Athelas", ClipboardCheck, "Weekly Review", "Sums up the week: what was worked, what is waiting and what needs attention.", ["Every week, sum up how the billing team did. Only read and summarize. Never change a claim.", "List the claims worked, the results approved and the results waiting for review.", "Show the top denial patterns with /rcm-denial-analysis.", "Flag underpayments with /rcm-underpayment-review.", "Warn about deadlines with /rcm-timely-filing-watch."], ["Contract and fee schedule"], ["rcm-denial-analysis", "rcm-underpayment-review", "rcm-timely-filing-watch"], [{"type": "time", "freq": "weekly", "day": "mon", "at": {"h": 8, "m": 0, "ap": "AM"}}]),
  TPL("daily-planning", "Productivity", "Athelas", ListChecks, "Daily Planning", "Plans the biller's day: what to submit, fix, post and defer, oldest claims first.", ["Every morning, plan the biller's day. Only read and suggest. Never change a claim.", "Start with the oldest claims, and keep up with the new ones.", "For each claim, name the next step: submit or resubmit, work the denial, correct it with claim frequency code 7, post the payment, write off or push the balance to the next party, defer it with a reason and an expiry, or mark it Updated in EHR.", "When a claim is denied, pull up the patient's other claims. They may have the same cause.", "Flag the supporting work too: claim notes, eligibility checks, claim status inquiries (276), appeals and medical records requests, and deferrals to extend or cancel.", "Use /rcm-ar-followup for the aged accounts, check status with /rcm-claim-status and warn about deadlines with /rcm-timely-filing-watch."], [], ["rcm-ar-followup", "rcm-claim-status", "rcm-timely-filing-watch"], [{"type": "time", "freq": "weekly", "day": "weekdays", "at": {"h": 8, "m": 0, "ap": "AM"}}]),
  TPL("interface-builder", "Healthcare integration", "Commure", Plug, "Interface Builder", "Scaffolds a new integration and checks it against X12, HL7 v2 and EMR notes.", ["Work in a branch. Never change production. Leave every change for review.", "Start from /integration-engine-scaffold and follow its readiness checklist.", "Check messages with /x12-edi-handling or /hl7v2-message-handling.", "Read the EMR specifics with /emr-integration-notes.", "Build tests with /synthetic-phi-generator. Never use real patient data."], ["Integration Engine guide", "Interface readiness checklist"], ["integration-engine-scaffold", "x12-edi-handling", "hl7v2-message-handling", "emr-integration-notes", "synthetic-phi-generator"], []),
  TPL("fhir-mapper", "Healthcare integration", "Commure", Stethoscope, "FHIR Mapping Agent", "Maps data to FHIR resources and checks them with the validator.", ["Work in a branch. Never change production. Leave every change for review.", "Build the mapping table with /fhir-resource-mapping and run the validator before you claim conformance.", "Bind codes with /terminology-mapping.", "Create test resources with /synthetic-phi-generator."], ["US Core profiles", "FHIR validator guide"], ["fhir-resource-mapping", "terminology-mapping", "synthetic-phi-generator"], []),
  TPL("workflow-reviewer", "Engineering patterns", "Commure", RefreshCw, "Workflow Reviewer", "Reviews Temporal workflows and service authentication.", ["Work in a branch. Never change production. Leave every change for review.", "Review workflows with /temporal-workflow-patterns: determinism, retries, timeouts and versioning.", "Check authentication with /service-auth-patterns and never put a secret in code.", "Never put patient data in workflow arguments."], ["Temporal determinism checklist", "Auth patterns guide"], ["temporal-workflow-patterns", "service-auth-patterns"], []),
  TPL("ci-flake", "Engineering patterns", "Commure", Search, "CI Flake Debugger", "Finds why a test fails now and then and proposes a fix.", ["Work in a branch. Never change production. Leave every change for review.", "Classify the flake with /ci-flake-debugging and write a minimal repro.", "Propose a fix. Quarantine a test only with an expiry date and the owner's approval."], ["CI troubleshooting guide"], ["ci-flake-debugging"], []),
  TPL("db-reviewer", "Engineering patterns", "Commure", LayoutGrid, "Database Performance Reviewer", "Reviews queries, indexes and migrations on large tables.", ["Work in a branch. Never change production. Leave every change for review.", "Analyze queries with /db-query-performance.", "Propose indexes and safe migration steps. Never run changes in production."], ["Database guidelines"], ["db-query-performance"], []),
  TPL("ui-builder", "Engineering patterns", "Commure", Pencil, "UI Builder", "Builds screens from the design system with accessible states.", ["Work in a branch. Never change production. Leave every change for review.", "Build with /design-system-ui: use tokens, cover loading, empty and error states, and check accessibility.", "Use fake data only."], ["Design system documentation"], ["design-system-ui"], []),
  TPL("oncall-triage", "Operations", "Commure", Zap, "On-call Triage Agent", "Makes a first assessment when an alert fires.", ["Only read. Never restart, scale or roll back on your own. Propose the exact step and leave it for a human.", "Triage with /incident-triage: impact, timeline, recent deploys and ranked hypotheses.", "Get the data with /observability-queries and follow the runbook with /runbook-lookup.", "Say unknown when the evidence is not there."], ["Incident severity rubric", "Runbooks"], ["incident-triage", "observability-queries", "runbook-lookup"], [{"type": "event", "event": "alert"}]),
  TPL("release-guard", "Operations", "Commure", ShieldCheck, "Release Guard", "Assesses the risk of a deploy and what to watch afterwards.", ["Only read. Never restart, scale or roll back on your own. Propose the exact step and leave it for a human.", "Assess the release with /release-safety-check: risk, rollout and rollback plan.", "List the metrics to watch using /observability-queries."], ["Release checklist"], ["release-safety-check", "observability-queries"], [{"type": "event", "event": "deploy"}]),
  TPL("postmortem", "Operations", "Commure", FileText, "Post-mortem Writer", "Writes a blameless post-mortem after an incident.", ["Only read. Never restart, scale or roll back on your own. Propose the exact step and leave it for a human.", "Write it with /incident-postmortem using facts and links only.", "List action items with owners."], ["Post-mortem template"], ["incident-postmortem"], []),
  TPL("pipeline-health", "Operations", "Commure", Search, "Claim Pipeline Health Agent", "Finds why claim submission, remittance or status metrics degrade.", ["Only read. Never restart, scale or roll back on your own. Propose the exact step and leave it for a human.", "Investigate with /claim-pipeline-health and show the queries you ran.", "Get the data with /observability-queries."], ["Claim pipeline overview"], ["claim-pipeline-health", "observability-queries"], [{"type": "time", "freq": "hourly", "day": "weekdays", "at": {"h": 12, "m": 0, "ap": "AM"}}]),
  TPL("privacy-assistant", "Compliance and security", "Commure", ShieldCheck, "Privacy Assistant", "Answers whether data is PHI and how it may be handled.", ["Never share patient data. Use tokens and leave every decision to a person.", "Classify the data and the handling with /hipaa-data-handling and cite the policy.", "Remove identifiers with /phi-deidentification before data leaves the PHI boundary.", "Escalate suspected incidents to the privacy officer at once."], ["HIPAA policies"], ["hipaa-data-handling", "phi-deidentification"], []),
  TPL("vendor-review", "Compliance and security", "Commure", ListChecks, "Vendor Review Agent", "Checks a vendor or connector for a BAA and data flow before it is allowed.", ["Never share patient data. Use tokens and leave every decision to a person.", "Check the vendor with /vendor-baa-check: data types, BAA and subprocessors.", "Use /hipaa-data-handling for the handling rules.", "Never change the allowlist."], ["Vendor policy"], ["vendor-baa-check", "hipaa-data-handling"], []),
  TPL("pentest-triage", "Compliance and security", "Commure", Ban, "Pentest Triage Agent", "Sorts security findings by real risk and assigns an owner.", ["Never share patient data. Use tokens and leave every decision to a person.", "Triage with /pentest-triage: deduplicate, rate severity with context and propose an owner and SLA.", "Never exploit or scan anything."], ["Severity rubric"], ["pentest-triage"], [{"type": "event", "event": "finding"}]),
  TPL("audit-evidence", "Compliance and security", "Commure", ClipboardCheck, "Audit Evidence Agent", "Collects evidence for HIPAA, SOC 2 and customer audits.", ["Never share patient data. Use tokens and leave every decision to a person.", "Build the evidence index with /audit-evidence-collection and link every item.", "Never include screenshots that show patient data."], ["Audit control list"], ["audit-evidence-collection"], [{"type": "time", "freq": "monthly", "day": "weekdays", "dom": "1", "at": {"h": 9, "m": 0, "ap": "AM"}}]),
  TPL("scoping", "Business", "Commure", Pencil, "Scoping Assistant", "Estimates scope, effort and risks for an implementation.", ["Draft only. Never send anything to a customer. Leave every document for review.", "Scope with /implementation-scoping and write the assumptions out.", "Read the EMR specifics with /emr-integration-notes.", "Give effort as ranges, not commitments."], ["Implementation playbook"], ["implementation-scoping", "emr-integration-notes"], []),
  TPL("sow-quote", "Business", "Commure", FileText, "SOW and Quote Assistant", "Drafts an SOW and a price quote from approved templates and the price book.", ["Draft only. Never send anything to a customer. Leave every document for review.", "Draft the SOW with /sow-drafting and flag every clause that differs from the template.", "Price with /pricing-quote using the approved price book only."], ["SOW templates", "Approved price book"], ["sow-drafting", "pricing-quote"], []),
  TPL("roi-case", "Business", "Commure", Wallet, "ROI Case Agent", "Builds a clear ROI case from the customer's own numbers.", ["Draft only. Never send anything to a customer. Leave every document for review.", "Build the model with /roi-business-case and label every number as sourced or assumed.", "Show a range, not a single figure."], ["ROI model template"], ["roi-business-case"], []),
  TPL("skill-curator", "Meta", "Commure", ListChecks, "Skill Curator", "Reviews proposed skills for quality, overlap and safety.", ["Review skills. Advisory only. Never merge a skill yourself.", "Review each proposal with /skill-curator: trigger quality, one job, overlap and a PHI scan.", "Run the evals with /skill-eval-runner and report any regression."], ["Skill template and lint rules"], ["skill-curator", "skill-eval-runner"], [{"type": "event", "event": "skill"}]),
  TPL("skill-analyst", "Meta", "Commure", Search, "Skill Usage Analyst", "Reports how skills perform: use, failures and human edits.", ["Report at team level only. Never rank individuals.", "Write the weekly report with /skill-usage-failure-report: top skills, failure modes and skills that never trigger.", "Recommend fixes."], ["Telemetry guide"], ["skill-usage-failure-report"], [{"type": "time", "freq": "weekly", "day": "mon", "at": {"h": 9, "m": 0, "ap": "AM"}}]),
];
function agentFromTemplate(t, taken) {
  let name = t.name, n = 2; while (taken.includes(name)) name = t.name + " " + n++;
  return { id: "ag" + Date.now(), name, init: initials(name), description: t.desc, instructions: t.lines.join("\n"), context: [...t.context], rule: null, triggers: t.triggers.map((x) => ({ ...newTrigger(x.type), ...x })), notify: { when: "ready", app: true, slack: false }, level: "suggest", perms: { send: true, post: true, writeoff: true, appeal: true }, skills: t.skills.slice(), fromTemplate: t.id, paused: false };
}
const TPL_TINT = { "Revenue cycle": ["#e6f5f3", "#cfeae6", "#0e8a85"], Productivity: ["#eaf6e8", "#d3ecce", "#2f8f3a"], "Healthcare integration": ["#f1ecff", "#e3d9ff", "#6d3fd1"], "Engineering patterns": ["#fff1e6", "#ffe0c7", "#c2540a"], Operations: ["#fdeceb", "#fad6d4", "#c2342f"], "Compliance and security": ["#e8f1f8", "#d1e3f1", "#2f77a8"], Business: ["#fdf3dc", "#f8e5b6", "#a8710a"], Meta: ["#f1f1f3", "#e3e3e8", "#52525b"] }; /* the color of each category: revenue cycle teal, productivity green, integration purple, engineering orange, operations red, compliance steel blue, business amber, meta grey */
const CAT_NONE = ["#f1f2f5", "#e4e6eb", "#5b6472"]; /* agents without a category */
const catTint = (cat) => TPL_TINT[cat] || CAT_NONE;
function agentCat(a, tpls) { /* the category of an agent: its template's, a built-in billing agent, or the main category of the skills it uses */
  if (a.fromTemplate) { const t = tpls.find((x) => x.id === a.fromTemplate); if (t) return t.cat; }
  if (["claim-status", "prior-auth", "appeals", "underpayment"].includes(a.id)) return "Revenue cycle";
  if (a.id === "daily-planning") return "Productivity";
  const n = {};
  (a.skills || []).forEach((id) => { const k = EXT.skills.find((s) => s.id === id); if (k) n[k.cat] = (n[k.cat] || 0) + 1; });
  const top = Object.entries(n).sort((x, y) => y[1] - x[1])[0];
  return top ? top[0] : null;
}
const CONN_LABELS = { "git-and-ci": "Git and CI", "incident-io": "incident.io", "aws-context": "AWS context", "ehr-air": "EHR (AIR)", "fhir-sandbox": "FHIR sandbox", "ocr-service": "OCR service", "emr-sandboxes": "EMR sandboxes", "integration-engine-sandbox": "Integration Engine" };
const connLabel = (id) => CONN_LABELS[id] || id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, " ");
function connectorsFor(t) { /* the connectors of the bundles that hold this agent's skills, most shared first */
  const n = {};
  EXT.plugins.filter((p) => p.skills.some((k) => t.skills.includes(k))).forEach((p) => p.connectors.forEach((c) => { if (c !== "data-gateway") n[c] = (n[c] || 0) + 1; }));
  return Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map((e) => e[0]).slice(0, 2);
}
const tplReadOnly = (t) => /Only read|Never change a claim/i.test(t.lines.join(" "));
function TplBadge({ t }) { const ro = tplReadOnly(t); return <span className={"tb" + (ro ? " ro" : "")} title={ro ? "It only reads and reports. It never changes anything." : "It prepares changes and waits for your approval."}>{ro ? "Read-only" : "You approve"}</span>; }
function FlowStrip({ t, compact }) { /* when it runs, what it works with, who decides */
  const first = t.triggers[0], trig = first ? { ...newTrigger(first.type), ...first } : null;
  const conns = connectorsFor(t), c = EXT.connectors.find((x) => x.id === conns[0]), CI = c ? c.icon : LayoutGrid;
  const TI = !trig ? Play : trig.type === "event" ? Zap : Clock;
  const cap = trig ? triggerText(trig) + (t.triggers.length > 1 ? " +" + (t.triggers.length - 1) : "") : "When you ask it to";
  const tip = cap + ". Works with " + (conns.map(connLabel).join(", ") || "your claims") + ". You review the result.";
  return (
    <span className={"flow" + (compact ? " mini" : "")} role="img" aria-label={tip} title={tip}>
      <span className="fl-row"><span className="fl-n"><TI size={compact ? 12 : 14} /></span><i /><span className="fl-n big"><CI size={compact ? 15 : 18} /></span><i /><span className="fl-n"><ClipboardCheck size={compact ? 12 : 14} /></span></span>
      <span className="fl-cap">{cap}</span>
    </span>
  );
}
function TemplateRow({ t, onAdd, onPick, selected, onGo }) {
  const I = t.icon, tip = "By " + t.by + ". Uses " + t.skills.length + (t.skills.length === 1 ? " skill: " : " skills: ") + t.skills.join(", ");
  const act = onPick || onAdd, tint = TPL_TINT[t.cat] || TPL_TINT.Meta;
  return (
    <div className="hx-item"><div className={"hx-row hx-int tpr" + (selected ? " sel" : "")} style={{ "--hm-a": tint[0], "--hm-b": tint[1], "--hm-fg": tint[2] }} title={tip} onClick={() => act(t)} onDoubleClick={onGo ? () => onGo(t) : undefined}>
      <button className="hx-main" aria-label={(onPick ? "Select " : "Use ") + t.name + ". " + t.desc} aria-pressed={onPick ? !!selected : undefined} onClick={(e) => { e.stopPropagation(); act(t); }}>
        <span className="hx-tile"><I size={20} /></span>
        <span className="hx-txt"><span className="ext-nm"><b className="hx-name">{t.name}</b><TplBadge t={t} /></span><span className="hx-desc">{t.desc}</span></span>
      </button>
      {onPick ? <span className={"rd" + (selected ? " on" : "")} aria-hidden="true">{selected && <Check size={12} />}</span> : <span className="btn tpr-use" aria-hidden="true">Use</span>}
    </div></div>
  );
}
/* ready-made agents grouped by category; a heading folds its group, a search opens every group that matches */
function TemplateGroups({ templates, onAdd, searching, flat, onPick, pick, onGo }) {
  const [shut, setShut] = useState(new Set());
  if (flat) return <div className="hx-list">{templates.map((t) => <TemplateRow key={t.id} t={t} onAdd={onAdd} onPick={onPick} selected={pick === t.id} onGo={onGo} />)}</div>;
  return TPL_CATS.map((c) => {
    const items = templates.filter((t) => t.cat === c);
    if (!items.length) return null;
    const closed = !searching && shut.has(c);
    return (
      <section key={c} className="ext-sec" aria-label={c}>
        <button className={"ext-gh" + (closed ? " shut" : "")} aria-expanded={!closed} onClick={() => { const n = new Set(shut); closed ? n.delete(c) : n.add(c); setShut(n); }}><ChevronDown size={14} />{c}<span className="n">{items.length}</span></button>
        {!closed && <div className="hx-list">{items.map((t) => <TemplateRow key={t.id} t={t} onAdd={onAdd} onPick={onPick} selected={pick === t.id} onGo={onGo} />)}</div>}
      </section>
    );
  });
}
function AddAgentModal({ templates, onAdd, onDescribe, onClose, mode }) {
  const ref = useRef(null);
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const [sel, setSel] = useState({ k: "all" }); /* all, a category, or a connector */
  const [pick, setPick] = useState(null); /* null, "blank", or a template id */
  const chosen = pick && pick !== "blank" ? templates.find((t) => t.id === pick) : null;
  const go = (id) => { const v = id || pick; if (!v) return; if (v === "blank") onDescribe(); else onAdd(templates.find((t) => t.id === v)); };
  const hit = (t) => !term || (t.name + " " + t.desc + " " + t.cat + " " + t.skills.join(" ")).toLowerCase().includes(term);
  const match = (t, v) => v.k === "all" || (v.k === "cat" && t.cat === v.v) || (v.k === "conn" && connectorsFor(t).includes(v.v));
  const shown = templates.filter((t) => hit(t) && match(t, sel));
  const count = (v) => templates.filter((t) => hit(t) && match(t, v)).length;
  const same = (v) => sel.k === v.k && sel.v === v.v;
  const conns = (() => { const n = {}; templates.forEach((t) => connectorsFor(t).forEach((c) => { n[c] = (n[c] || 0) + 1; })); return Object.keys(n).sort((a, b) => n[b] - n[a] || a.localeCompare(b)); })();
  const showAll = mode === "templates";
  useEffect(() => {
    const prev = document.activeElement;
    const inp = ref.current && ref.current.querySelector(".am-s input");
    if (ref.current) (inp || ref.current).focus(); /* start in the search box, so you can type at once */
    const key = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key === "Tab" && ref.current) { /* keep Tab inside the modal */
        const f = [...ref.current.querySelectorAll("button:not([disabled]), input")];
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1], at = document.activeElement;
        if (e.shiftKey && (at === first || at === ref.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); if (prev && prev.focus) prev.focus(); };
  }, []);
  return (
    <div className="dlg-back" onMouseDown={onClose}>
      <div className="dlg am" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="am-t" onMouseDown={(e) => e.stopPropagation()}>
        <div className="am-h">
          <h2 id="am-t">{showAll ? "Ready-made agents" : "Add an agent"}</h2>
          <button className="ibtn" aria-label="Close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="am-body">
          <nav className="am-rail" aria-label="Filters">
            <p className="am-rh">Categories</p>
            {[{ k: "all" }, ...TPL_CATS.map((v) => ({ k: "cat", v }))].map((v) => <button key={v.k + (v.v || "")} className={"am-c" + (same(v) ? " on" : "")} aria-pressed={same(v)} onClick={() => setSel(v)}><span>{v.k === "all" ? "All" : v.v}</span><i>{count(v)}</i></button>)}
            <p className="am-rh">Works with</p>
            {conns.map((c) => { const v = { k: "conn", v: c }, CI = (EXT.connectors.find((x) => x.id === c) || {}).icon || LayoutGrid; return <button key={c} className={"am-c" + (same(v) ? " on" : "")} aria-pressed={same(v)} onClick={() => setSel(v)}><span className="am-cn"><CI size={14} />{connLabel(c)}</span><i>{count(v)}</i></button>; })}
          </nav>
          <div className="am-main">
            <button className={"am-blank" + (pick === "blank" ? " sel" : "")} aria-pressed={pick === "blank"} onClick={() => setPick("blank")} onDoubleClick={() => go("blank")}>
              <span className="am-bi"><Plus size={20} /></span>
              <span className="am-bt"><b>Start from blank</b><span>Write the instructions yourself, or describe the agent and draft them with AI.</span></span>
              <span className={"rd" + (pick === "blank" ? " on" : "")} aria-hidden="true">{pick === "blank" && <Check size={12} />}</span>
            </button>
        <label className="am-s"><Search size={16} /><input aria-label="Search agents" placeholder="Search agents, skills or jobs" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "ArrowDown") { const r = ref.current && ref.current.querySelector(".am-b .hx-main"); if (r) { e.preventDefault(); r.focus(); } } else if (e.key === "Enter" && shown.length === 1) { e.preventDefault(); if (pick === shown[0].id) go(); else setPick(shown[0].id); } }} />{q && <button className="am-x" aria-label="Clear search" onClick={() => { setQ(""); const i = ref.current && ref.current.querySelector(".am-s input"); if (i) i.focus(); }}><X size={14} /></button>}</label>
        {term && <p className="am-n" aria-live="polite">{shown.length} {shown.length === 1 ? "agent" : "agents"}</p>}
        <div className="am-b" onKeyDown={(e) => { if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return; const rows = [...ref.current.querySelectorAll(".am-b .hx-main")], i = rows.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); if (e.key === "ArrowDown") (rows[i + 1] || rows[i]).focus(); else if (i === 0) ref.current.querySelector(".am-s input").focus(); else rows[i - 1].focus(); }}>{shown.length ? <TemplateGroups templates={shown} onAdd={onAdd} onPick={(t) => setPick(t.id)} pick={pick} onGo={(t) => go(t.id)} searching={!!term} flat={sel.k !== "all"} /> : <div className="empty"><b>No agents match.</b><span>Try a different word, or start from blank above.</span></div>}</div>
          </div>
        </div>
        <div className="am-f"><span className="am-sel">{pick === "blank" ? "Selected: Start from blank" : chosen ? "Selected: " + chosen.name : "Select an agent or start from blank"}</span><span className="am-fb"><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={!pick} onClick={() => go()}>Continue</button></span></div>
      </div>
    </div>
  );
}
/* typing "/" in the instructions opens the skills you can use; picking one writes /skill-name */
const skillTokens = (text, skills) => [...new Set([...text.matchAll(/(?:^|\s)\/([a-z0-9-]+)/gi)].map((m) => m[1]).filter((n) => skills.some((k) => k.name === n)))];
function SkillTextarea({ value, onChange, skills, rows, placeholder, autoFocus, label }) {
  const ref = useRef(null);
  const [pop, setPop] = useState(null);
  const closedAt = useRef(-1); /* Esc keeps the popup closed for this slash until you type a new one */
  const list = pop ? skills.filter((k) => k.name.includes(pop.q.toLowerCase())).slice(0, 8) : [];
  const detect = (v, caret) => { const m = v.slice(0, caret).match(/(^|\s)\/([a-z0-9-]*)$/i); const st = m ? caret - m[2].length - 1 : -1; if (!m) closedAt.current = -1; setPop(m && st !== closedAt.current ? { q: m[2], start: st, idx: 0 } : null); };
  const insert = (k) => {
    const el = ref.current, caret = el.selectionStart;
    onChange(value.slice(0, pop.start) + "/" + k.name + " " + value.slice(caret));
    const at = pop.start + k.name.length + 2; setPop(null);
    setTimeout(() => { el.focus(); el.setSelectionRange(at, at); }, 0);
  };
  const key = (e) => {
    if (!pop || !list.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setPop({ ...pop, idx: (pop.idx + 1) % list.length }); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setPop({ ...pop, idx: (pop.idx + list.length - 1) % list.length }); }
    else if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); insert(list[Math.min(pop.idx, list.length - 1)]); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closedAt.current = pop.start; setPop(null); }
  };
  return (
    <div className="sl-wrap">
      <textarea ref={ref} className="ag-ta" aria-label={label} autoFocus={autoFocus} placeholder={placeholder} rows={rows} value={value} onChange={(e) => { onChange(e.target.value); detect(e.target.value, e.target.selectionStart); }} onKeyDown={key} onBlur={() => setTimeout(() => setPop(null), 120)} />
      {pop && list.length > 0 && (
        <ul className="sl-pop" role="listbox" aria-label="Skills">
          {list.map((k, i) => <li key={k.id}><button role="option" aria-selected={i === pop.idx} className={i === pop.idx ? "on" : ""} onMouseDown={(e) => { e.preventDefault(); insert(k); }} onMouseEnter={() => setPop({ ...pop, idx: i })}><b>{k.name}</b><span>{k.desc}</span></button></li>)}
        </ul>
      )}
    </div>
  );
}

function PillMenu({ value, options, onChange, label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));
  const cur = options.find((o) => o[0] === value);
  return (
    <div className="pm" ref={ref}>
      <button className={"tg-pill" + (open ? " on" : "")} aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>{cur ? cur[1] : value}<ChevronDown size={14} /></button>
      {open && <ul className="pm-pop" role="listbox" aria-label={label}>{options.map(([k, l]) => <li key={k}><button role="option" aria-selected={k === value} className={k === value ? "on" : ""} onClick={() => { onChange(k); setOpen(false); }}>{l}</button></li>)}</ul>}
    </div>
  );
}
function TimePill({ at, onChange, minutesOnly, label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null), hRef = useRef(null), mRef = useRef(null);
  useOutside(ref, () => setOpen(false));
  useEffect(() => { const el = minutesOnly ? mRef.current : hRef.current; if (open && el) { el.focus(); el.select(); } }, [open]);
  const setH = (v) => { const n = parseInt(String(v).replace(/\D/g, ""), 10); if (!isNaN(n)) onChange({ ...at, h: Math.min(12, Math.max(1, n)) }); };
  const setM = (v) => { const n = parseInt(String(v).replace(/\D/g, "").slice(-2) || "0", 10); onChange({ ...at, m: Math.min(59, Math.max(0, n)) }); };
  return (
    <div className="pm" ref={ref}>
      <button className={"tg-pill" + (open ? " on" : "")} aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>{minutesOnly ? ":" + pad2(at.m) : timeText(at)}</button>
      {open && (
        <div className="tp-pop" role="dialog" aria-label="Pick a time" onKeyDown={(e) => { if (e.key === "Enter") setOpen(false); }}>
          {!minutesOnly && <><input ref={hRef} className="tp-in" aria-label="Hour" inputMode="numeric" value={String(at.h)} onFocus={(e) => e.target.select()} onChange={(e) => setH(e.target.value)} /><span className="tg-w">:</span></>}
          <input ref={mRef} className="tp-in" aria-label="Minutes" inputMode="numeric" value={pad2(at.m)} onFocus={(e) => e.target.select()} onChange={(e) => setM(e.target.value)} />
          {!minutesOnly && <div className="tp-ap" role="group" aria-label="AM or PM">{["AM", "PM"].map((ap) => <button key={ap} aria-pressed={at.ap === ap} className={at.ap === ap ? "on" : ""} onClick={() => onChange({ ...at, ap })}>{ap}</button>)}</div>}
        </div>
      )}
    </div>
  );
}
function DatePill({ date, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));
  return (
    <div className="pm" ref={ref}>
      <button className={"tg-pill" + (open ? " on" : "")} aria-label="Date" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>{new Date(date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</button>
      {open && <div className="tp-pop" role="dialog" aria-label="Pick a date"><input className="tp-date" type="date" aria-label="Pick a date" value={date} onChange={(e) => e.target.value && onChange(e.target.value)} /></div>}
    </div>
  );
}
function TriggerRow({ t, onChange, onDelete }) {
  const up = (patch) => onChange({ ...t, ...patch });
  return (
    <div className="tg-row">
      <span className="tg-ic">{t.type === "time" ? <Clock size={16} /> : <Zap size={16} />}</span>
      {t.type === "event" ? (
        <><span className="tg-w">When</span><PillMenu label="Event" value={t.event} options={EVENTS} onChange={(v) => up({ event: v })} /></>
      ) : (
        <>
          <PillMenu label="Frequency" value={t.freq} options={FREQS} onChange={(v) => up({ freq: v })} />
          {t.freq === "once" && <><span className="tg-w">on</span><DatePill date={t.date} onChange={(v) => up({ date: v })} /></>}
          {t.freq === "weekly" && <><span className="tg-w">on</span><PillMenu label="Day of the week" value={t.day} options={WEEKDAYS} onChange={(v) => up({ day: v })} /></>}
          {t.freq === "monthly" && <><span className="tg-w">on</span><PillMenu label="Day of the month" value={t.dom} options={DOMS} onChange={(v) => up({ dom: v })} /></>}
          {t.freq === "yearly" && <><span className="tg-w">on</span><PillMenu label="Month" value={String(t.month)} options={MONTHS.map((m, i) => [String(i), m])} onChange={(v) => up({ month: +v })} /><PillMenu label="Day" value={t.dom === "last" ? "1" : t.dom} options={DAYS31} onChange={(v) => up({ dom: v })} /></>}
          <span className="tg-w">at</span>
          <TimePill label="Time" at={t.at} minutesOnly={t.freq === "hourly"} onChange={(at) => up({ at })} />
        </>
      )}
      <span className="grow" />
      <button className="ibtn" aria-label="Remove trigger" onClick={onDelete}><Trash2 size={16} /></button>
    </div>
  );
}
function AddTrigger({ onAdd }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));
  return (
    <div className="pm" ref={ref}>
      <button className="btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><Plus size={16} />Add trigger</button>
      {open && <ul className="pm-pop" role="menu">{[["time", "On a schedule"], ["event", "When something happens"]].map(([k, l]) => <li key={k}><button role="menuitem" onClick={() => { onAdd(k); setOpen(false); }}>{l}</button></li>)}</ul>}
    </div>
  );
}
const LEVELS = [["suggest", "Assist", "Prepares the work and explains it. You do the step."], ["prepare", "Approve", "Prepares the change and does the step once you approve."], ["act", "Autopilot", "Does the step on its own when every condition you set is met."]];
const BX_LV = { suggest: "assist", prepare: "approve", act: "auto" }, BX_LV_BACK = { assist: "suggest", approve: "prepare", auto: "act" }; /* the builder and the onboarding share the three levels */
const PERMS = [["send", "Send or resubmit a claim"], ["post", "Post a payment"], ["writeoff", "Write off a balance"], ["appeal", "Send an appeal"]];
const withSetup = (d) => ({ triggers: defaultTriggers(), notify: { when: "ready", app: true, slack: false }, level: "suggest", perms: { send: true, post: true, writeoff: true, appeal: true }, ...d });
/* the agent's name is inferred from its instructions (the standard opening and closing lines are ignored) */
function inferName(text, taken) {
  const t = text.split("\n").filter((l) => l !== BASE_LINE && l !== UNSURE_LINE).join(" ").toLowerCase();
  const kind = /medicare/.test(t) ? "Medicare" : /denial|denied|reject|appeal/.test(t) ? "Denials" : /medicaid|secondary|cob|coordination/.test(t) ? "Secondary Claims" : /post|payment|remit|deposit/.test(t) ? "Posting" : /eligib|coverage/.test(t) ? "Eligibility" : /coding|diagnos|icd|cpt|modifier/.test(t) ? "Coding" : /follow-?up|status/.test(t) ? "Follow-up" : null;
  const base = kind ? kind + " Agent" : "New Agent";
  let name = base, n = 2; while (taken.includes(name)) name = base + " " + n++;
  return name;
}
/* "View all skills and connectors" inside How I will work */
function SkillLibrary({ skills, instructions, onAddSkill }) {
  const [tab, setTab] = useState("skills"), [q, setQ] = useState("");
  const [on, setOn] = useState(() => Object.fromEntries(EXT.connectors.map((c) => [c.id, !!c.connected])));
  const term = q.trim().toLowerCase();
  const used = new Set((instructions.match(/\/([a-z0-9-]+)/gi) || []).map((x) => x.slice(1).toLowerCase()));
  const sk = skills.filter((k) => !term || (k.name + " " + k.desc + " " + (k.cat || "")).toLowerCase().includes(term));
  const cs = EXT.connectors.filter((c) => !term || (connLabel(c.id) + " " + c.desc + " " + c.cat).toLowerCase().includes(term));
  return (
    <div className="lib" role="region" aria-label="Skills and connectors">
      <div className="lib-top">
        <div className="seg lib-seg" role="tablist" aria-label="Skills and connectors">
          <button role="tab" aria-selected={tab === "skills"} className={tab === "skills" ? "on" : ""} onClick={() => setTab("skills")}>Skills <em>{skills.length}</em></button>
          <button role="tab" aria-selected={tab === "conn"} className={tab === "conn" ? "on" : ""} onClick={() => setTab("conn")}>Connectors <em>{EXT.connectors.length}</em></button>
        </div>
        <label className="ds-search lib-q"><input aria-label={tab === "skills" ? "Search skills" : "Search connectors"} placeholder={tab === "skills" ? "Search skills" : "Search connectors"} value={q} onChange={(e) => setQ(e.target.value)} /><Search size={16} /></label>
      </div>
      <ul className="lib-l">
        {tab === "skills" ? sk.map((k) => { const u = used.has(k.name.toLowerCase()); return (
          <li key={k.id} className="lib-r">
            <span className="lib-ic" aria-hidden="true"><FileText size={14} /></span>
            <span className="lib-t"><b>/{k.name}</b><span>{k.desc}</span></span>
            {u ? <span className="ext-st"><i />In use</span> : <button className="btn" aria-label={"Add /" + k.name + " to the instructions"} onClick={() => onAddSkill(k)}>Add</button>}
          </li>
        ); }) : cs.map((c) => { const CI = c.icon || LayoutGrid; return (
          <li key={c.id} className="lib-r">
            <span className="lib-ic" aria-hidden="true"><CI size={14} /></span>
            <span className="lib-t"><b>{connLabel(c.id)}</b><span>{c.desc}</span></span>
            {on[c.id] ? <span className="ext-st"><i />Connected</span> : <button className="btn" onClick={() => setOn((p) => ({ ...p, [c.id]: true }))}>Connect</button>}
          </li>
        ); })}
        {(tab === "skills" ? sk : cs).length === 0 && <li className="onb-empty">Nothing matches.</li>}
      </ul>
      <p className="onb-small">{tab === "skills" ? "Add puts the skill on a new line of the instructions. You can also type / in the instructions." : "Connectors are shared with the whole team. Prototype: nothing is connected for real."}</p>
    </div>
  );
}
/* The agent page's settings column: a section per customization, a short summary, and a pencil to edit */
function AgentSideCards({ agent, known, onEdit }) {
  const s = withSetup({ ...agent }), color = agentColor(agent);
  const L = OB_LEVELS.find((l) => l.k === BX_LV[s.level || "suggest"]) || OB_LEVELS[0];
  const asks = PERMS.filter(([k]) => s.perms && s.perms[k]).map(([k]) => ({ send: "Send", post: "Post", writeoff: "Write off", appeal: "Appeal" })[k]);
  const used = skillTokens(s.instructions || "", EXT.skills); /* skills are objects with a name */
  const colorName = (PERSONAL_COLORS.find(([c]) => c === color) || [null, "Its own color"])[1];
  const docs = s.context || [];
  const sec = (key, title, chip, text, more) => (
    <section key={key} className="adp-si" aria-labelledby={"adp-si-" + key}>
      <div className="adp-si-h">
        <h3 id={"adp-si-" + key}>{title}</h3>
        {chip && <span className="adp-chip">{chip}</span>}
        {onEdit && <button className="ibtn adp-pen" aria-label={"Edit " + title.toLowerCase()} title="Edit" onClick={onEdit}><Pencil size={14} /></button>}
      </div>
      {text && <p className="adp-si-t">{text}</p>}
      {more}
    </section>
  );
  return (
    <aside className="adp-side" aria-label="Agent settings">
      <div className="adp-sc">
        {sec("me", "Personalization", <><i className="adp-sw" style={{ background: color }} />{colorName}</>, agent.name)}
        {sec("how", "How I will work", used.length ? used.length + (used.length === 1 ? " skill" : " skills") : null, (s.instructions || "No instructions yet.").split("\n").filter(Boolean).join(" "))}
        {sec("next", "What happens next", "Level " + L.n + " · " + L.l, OB_LV_SUB[L.k])}
        {sec("perm", "Permissions", asks.length + " of " + PERMS.length + " need approval", asks.length ? "Asks you first to " + PERMS.filter(([k]) => s.perms && s.perms[k]).map(([, l]) => l.charAt(0).toLowerCase() + l.slice(1)).join(", ") + "." : "Nothing needs your approval.")}
        {sec("where", "Where I work", docs.length + (docs.length === 1 ? " document" : " documents"), docs.length ? docs.join(", ") : "No documents yet.")}
        {sec("when", "When I run", null, triggersSummary(s.triggers))}
        {sec("tell", "How I tell you", null, notifySum(s.notify))}
        {sec("rule", "Auto-assign", s.rule && s.rule.on ? "On" : "Off", s.rule ? s.rule.payer + " claims" : "No rule yet.")}
      </div>
    </aside>
  );
}
/* Settings tab on the agent page: every customization, read-only, each with Edit */
const notifySum = (n) => { if (!n) return "When results are ready, in the app"; const w = ({ ready: "When results are ready", daily: "Once a day, in a summary", never: "Never" })[n.when] || "When results are ready"; const wh = [n.app && "in the app", n.slack && "in Slack"].filter(Boolean).join(" and "); return w + (n.when !== "never" && wh ? ", " + wh : ""); };
function AgentSettingsView({ agent, known, onEdit }) {
  const s = withSetup({ ...agent }), color = agentColor(agent);
  const L = OB_LEVELS.find((l) => l.k === BX_LV[s.level || "suggest"]) || OB_LEVELS[0];
  const asks = PERMS.filter(([k]) => s.perms && s.perms[k]).map(([k]) => ({ send: "Send", post: "Post", writeoff: "Write off", appeal: "Appeal" })[k]);
  const used = skillTokens(s.instructions || "", known || []);
  const colorName = (PERSONAL_COLORS.find(([c]) => c === color) || [null, "Its own color"])[1];
  const edit = <button className="btn-ter" onClick={onEdit}><Pencil size={14} />Edit</button>;
  return (
    <div className="bx-in started bx-cards adp-set">
      {bxCard(<Pencil size={18} />, "Personalization", null, <div className="pz"><span className="pz-prev" aria-hidden="true" style={{ "--c": color }}><AgentMark color={color} size={40} /></span><div className="pz-f"><div className="adp-kv"><span>Name</span><b>{agent.name}</b></div><div className="adp-kv"><span>Emblem color</span><b><i className="adp-sw" style={{ background: color }} />{colorName}</b></div></div></div>, "adp-h-me", edit)}
      {bxCard(<ClipboardCheck size={18} />, "How I will work", null, (
        <>
          <div className="adp-instr">{(s.instructions || "No instructions yet.").split("\n").filter(Boolean).map((l, i) => <p key={i}>{l}</p>)}</div>
          {used.length > 0 && <div className="sl-hint"><span className="sl-used">Skills used: {used.map((n) => <span key={n} className="ext-chip">{n}</span>)}</span></div>}
        </>
      ), "adp-h-how", edit)}
      {bxCard(<Gauge size={18} />, "What happens next", null, (
        <>
          <div className="adp-lv"><span className="adp-lv-n">Level {L.n}</span><b>{L.l}</b><span>{OB_LV_SUB[L.k]}</span></div>
          <div className="adp-kv"><span>Always ask me first</span><b>{asks.length ? asks.join(", ") : "Nothing"}</b></div>
        </>
      ), "adp-h-next", edit)}
      {bxCard(<Plug size={18} />, "Where I work", null, (s.context || []).length ? <ul className="ag-docs">{s.context.map((x) => <li key={x}><FileText size={14} />{x}</li>)}</ul> : <p className="ag-muted">No documents yet.</p>, "adp-h-where", edit)}
      {bxCard(<Clock size={18} />, "When I run", triggersSummary(s.triggers), null, "adp-h-when", edit)}
      {bxCard(<Bell size={18} />, "How I tell you", notifySum(s.notify), null, "adp-h-notify", edit)}
      {bxCard(<Users size={18} />, "Auto-assign", s.rule ? s.rule.payer + " claims, " + (s.rule.on ? "on" : "off") : "No rule", null, "adp-h-rule", edit)}
    </div>
  );
}
/* a settings card, the same one Set up your team uses */
const bxCard = (icon, title, sub, body, id, aside) => (
  <section className="onb-sc" aria-labelledby={id} key={id}>
    <div className="onb-sc-h"><span className="onb-sc-ic" aria-hidden="true">{icon}</span><span className="onb-sc-t"><h3 id={id}>{title}</h3>{sub && <span>{sub}</span>}</span>{aside && <span className="bx-aside">{aside}</span>}</div>
    {body && <div className="onb-sc-b">{body}</div>}
  </section>
);
/* what the agent would do with three made-up claims at its level and approvals */
function bxPreview(d) {
  const ask = PERMS.filter(([k]) => d.perms[k]).map(([, l]) => l.charAt(0).toLowerCase() + l.slice(1));
  return [["Claim CL-41207", "9:05 AM", ""], ["Claim CL-41219", "9:12 AM", "ask"], ["Claim CL-41233", "9:20 AM", "missing"]].map(([label, time, flag]) => {
    let txt;
    if (!d.instructions.trim()) txt = "Add instructions and I will show what I would do.";
    else if (flag === "missing") txt = "Something is missing, so I would tell you why and what you need to do.";
    else if (d.level === "suggest") txt = "I would prepare the work as your instructions say and explain it. You do the step.";
    else if (d.level === "prepare") txt = "I would prepare the change as your instructions say. It waits for your approval.";
    else if (flag === "ask" && ask.length) txt = "I would prepare the change, then ask you first because it would " + ask[0] + ".";
    else txt = "I would make the change on my own as your instructions say, and log it.";
    return { label, time, txt };
  });
}
function AgentBuilder({ agents, onCreate, onCancel, seed, onBrowse, skills, templates = [], onPick, pickedId = "blank", mode }) {
  const editing = mode === "edit";
  const blank = () => withSetup({ name: "", description: "", instructions: "", context: [], rule: null });
  const [draft, setDraft] = useState(seed ? withSetup(seed.draft) : blank());
  const [note, setNote] = useState(seed ? seed.reply : ""); /* what the builder did, shown inside the Instructions box */
  const [drafted, setDrafted] = useState(!!seed);
  const [snap, setSnap] = useState(null); /* the draft before the last AI change, for Undo */
  const [sel, setSel] = useState(null); /* the setting being edited: one at a time */
  const [busy, setBusy] = useState(false);
  const [doc, setDoc] = useState("");
  const [flash, setFlash] = useState(0); /* lights the name for a moment when the system sets it */
  const [conns, setConns] = useState(() => Object.fromEntries(Object.entries(OB_CLINIC_CONNS).map(([k, c]) => [k, c[2] === "air" ? "air" : "none"])));
  const [demoConn, setDemoConn] = useState(false), [allPrev, setAllPrev] = useState(false), [tq, setTq] = useState("");
  const [showLib, setShowLib] = useState(false);
  const [tf, setTf] = useState({ k: "all" }); /* the template filter: all, a category, or what it works with */
  const tHit = (t) => !tq.trim() || (t.name + " " + t.desc + " " + t.cat + " " + t.skills.join(" ")).toLowerCase().includes(tq.trim().toLowerCase());
  const tMatch = (t, v) => v.k === "all" || (v.k === "cat" && t.cat === v.v) || (v.k === "conn" && connectorsFor(t).includes(v.v));
  const tCount = (v) => templates.filter((t) => tHit(t) && tMatch(t, v)).length;
  const tCats = [...new Set(templates.map((t) => t.cat))];
  const tConns = (() => { const n = {}; templates.forEach((t) => connectorsFor(t).forEach((c) => { n[c] = (n[c] || 0) + 1; })); return Object.keys(n).sort((a, b) => n[b] - n[a] || a.localeCompare(b)); })();
  const tShown = templates.filter((t) => tHit(t) && tMatch(t, tf));
  const alive = useRef(true), touched = useRef(!!seed), nameT = useRef(null); /* touched: you renamed it, so we stop inferring */
  useEffect(() => () => { alive.current = false; clearTimeout(nameT.current); }, []);
  const taken = agents.map((a) => a.name);
  const d = draft;
  const fromTpl = seed && seed.template; /* the template this draft started from, if any */
  const known = [...(skills || []), ...EXT.skills.filter((k) => !(skills || []).some((s2) => s2.id === k.id))]; /* every catalog skill, so a template's skills are recognized in its instructions */
  /* ask the builder: a template or your own description makes a first draft, a suggestion refines the draft */
  const run = (t, refine) => {
    if (!t.trim() || busy) return;
    setSnap(d); setBusy(true);
    setTimeout(() => {
      if (!alive.current) return;
      const r = draftFrom(t, taken, refine ? d : null);
      const keep = touched.current && d.name.trim();
      const auto = /^New Agent/.test(r.draft.name) ? inferName(t + " " + r.draft.instructions, taken) : r.draft.name;
      setDraft(withSetup({ ...d, ...r.draft, name: keep ? d.name : auto }));
      if (!keep) setFlash((n) => n + 1);
      setNote(r.reply); setDrafted(true); setBusy(false);
    }, 800);
  };
  const undo = () => { if (snap) { setDraft(snap); setSnap(null); setNote(""); setDrafted(false); } };
  const set = (patch) => setDraft((d0) => ({ ...d0, ...patch }));
  const onInstructions = (v) => {
    set({ instructions: v });
    if (!v.trim()) { setDrafted(false); setNote(""); setSnap(null); }
    if (!touched.current) { clearTimeout(nameT.current); nameT.current = setTimeout(() => { if (!alive.current || touched.current) return; setDraft((d0) => { const nm = v.trim() ? inferName(v, taken) : ""; if (nm !== d0.name) setFlash((n) => n + 1); return { ...d0, name: nm }; }); }, 400); }
  };
  const drafting = busy;
  const skel = (n) => <div className="bx-skel" aria-hidden="true">{Array.from({ length: n }, (_, k) => <i key={k} style={{ width: 92 - k * 11 + "%" }} />)}</div>;
  const nWhen = ({ ready: "When results are ready", daily: "Once a day, in a summary", never: "Never" })[d.notify.when];
  const nWhere = [d.notify.app && "in the app", d.notify.slack && "in Slack"].filter(Boolean).join(" and ");
  const approvals = PERMS.filter(([k]) => d.perms[k]).length;
  const sum = {
    context: d.context.length ? d.context.length + (d.context.length === 1 ? " document" : " documents") : "No documents",
    rule: d.rule ? d.rule.payer + " claims, " + (d.rule.on ? "on" : "off") : "No rule",
    triggers: triggersSummary(d.triggers),
    notify: nWhen + (d.notify.when !== "never" && nWhere ? ", " + nWhere : ""),
    level: LEVELS.find((l) => l[0] === d.level)[1],
    perms: approvals === 0 ? "Nothing needs your approval" : approvals + (approvals === 1 ? " step needs" : " steps need") + " your approval",
  };
  const TILES = [["context", FileText, "Context"], ["rule", Users, "Auto-assign"], ["triggers", Clock, "Triggers"], ["notify", Bell, "Notifications"], ["level", Zap, "Agent level"], ["perms", ShieldCheck, "Permissions"]];
  const editors = {
    context: (
      <>
        {d.context.length > 0 && <ul className="ag-docs">{d.context.map((x) => <li key={x}><FileText size={16} /><span>{x}</span><button className="ibtn rm" aria-label={"Remove " + x} onClick={() => set({ context: d.context.filter((y) => y !== x) })}><X size={16} /></button></li>)}</ul>}
        <div className="ag-add"><input aria-label="Add a document" placeholder="Add a document" value={doc} onChange={(e) => setDoc(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && doc.trim()) { set({ context: [...d.context, doc.trim()] }); setDoc(""); } }} /><button className="btn" disabled={!doc.trim()} onClick={() => { set({ context: [...d.context, doc.trim()] }); setDoc(""); }}>Add</button></div>
      </>
    ),
    rule: (
      <div className="bld-rule">
        <select aria-label="Payer group" value={d.rule ? d.rule.payer : ""} onChange={(e) => set({ rule: e.target.value ? { payer: e.target.value, on: d.rule ? d.rule.on : false } : null })}>
          <option value="">No rule</option>{PAYER_GROUPS.map((g) => <option key={g} value={g}>{g} claims</option>)}
        </select>
        <button className={"sw" + (d.rule && d.rule.on ? " on" : "")} role="switch" aria-checked={!!(d.rule && d.rule.on)} aria-label="Auto-assign" disabled={!d.rule} onClick={() => set({ rule: { ...d.rule, on: !d.rule.on } })}><span /></button>
      </div>
    ),
    triggers: (
      <div className="tg">
        {d.triggers.length === 0 && <p className="bx-empty">No triggers. The agent only runs when you ask it to.</p>}
        {d.triggers.map((t) => <TriggerRow key={t.id} t={t} onChange={(nt) => set({ triggers: d.triggers.map((x) => (x.id === t.id ? nt : x)) })} onDelete={() => set({ triggers: d.triggers.filter((x) => x.id !== t.id) })} />)}
        <div><AddTrigger onAdd={(type) => set({ triggers: [...d.triggers, newTrigger(type)] })} /></div>
      </div>
    ),
    notify: (
      <div className="bx-form">
        <div className="bx-opts" role="radiogroup" aria-label="When to tell you">
          {[["ready", "When results are ready for review"], ["daily", "Once a day, in a summary"], ["never", "Never"]].map(([k, l]) => <label key={k} className="bx-opt"><input type="radio" name="bx-notify" checked={d.notify.when === k} onChange={() => set({ notify: { ...d.notify, when: k } })} />{l}</label>)}
        </div>
        <div className="bx-row">
          <label className="bx-ck"><Cb label="Tell me in the app" checked={d.notify.app} disabled={d.notify.when === "never"} onChange={() => set({ notify: { ...d.notify, app: !d.notify.app } })} />In the app</label>
          <label className="bx-ck"><Cb label="Tell me in Slack" checked={d.notify.slack} disabled={d.notify.when === "never"} onChange={() => set({ notify: { ...d.notify, slack: !d.notify.slack } })} />In Slack</label>
        </div>
      </div>
    ),
    level: (
      <div className="bx-opts lv" role="radiogroup" aria-label="Agent level">
        {LEVELS.map(([k, l, t]) => <label key={k} className={"bx-lv" + (d.level === k ? " on" : "")}><input type="radio" name="bx-level" checked={d.level === k} onChange={() => set({ level: k })} /><span><b>{l}</b><i>{t}</i></span></label>)}
      </div>
    ),
    perms: (
      <ul className="bx-perms">
        {PERMS.map(([k, l]) => <li key={k}><span>{l}</span><span className="bx-pn">{d.perms[k] ? "Needs my approval" : "On its own"}</span><button className={"sw" + (d.perms[k] ? " on" : "")} role="switch" aria-checked={!!d.perms[k]} aria-label={l + ": needs my approval"} onClick={() => set({ perms: { ...d.perms, [k]: !d.perms[k] } })}><span /></button></li>)}
      </ul>
    ),
  };
  useEffect(() => { if (!sel) return; const el = document.getElementById("bx-ed-" + sel); if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [sel]);
  const ready = !!d.instructions.trim() && !drafting;
  const create = () => onCreate({ ...d, skills: skillTokens(d.instructions, known), fromTemplate: fromTpl ? fromTpl.id : undefined, name: d.name.trim() || inferName(d.instructions, taken), description: d.description || d.instructions.split("\n")[0].slice(0, 90) });
  return (
    <div className="bx">
      <header className="bx-bar">
        <button className="ibtn" aria-label="Back to Agents" onClick={onCancel}><ArrowLeft size={18} /></button>
        <span className="bx-tile sm">{d.color ? <AgentMark color={d.color} size={20} /> : <AgentEmblem size={20} animate={busy} />}</span>
        <label className={"bx-nm" + (flash ? " flash" : "")} key={"nm" + flash} title="Rename the agent"><input aria-label="Agent name" placeholder="New agent" value={d.name} style={{ width: Math.max(9, d.name.length + 2) + "ch" }} onChange={(e) => { touched.current = true; set({ name: e.target.value }); }} /><Pencil size={14} /></label>
        <span className="bx-pill">{editing ? "Editing" : "Draft"}</span>
        <span className="grow" />
        <span className="bx-fmsg">{drafting ? "Drafting your agent" : !d.instructions.trim() ? "Add instructions to continue." : (editing ? "Changes apply to new work." : "You can change all of this later.")}</span>
        <button className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn primary" disabled={!ready} onClick={create}>{editing ? "Save changes" : "Create agent"}</button>
      </header>
      <div className={"bx-split" + (editing ? " one" : "")}>
        {!editing && <aside className="onb-list bx-tlist" aria-label="Templates">
          <h2 className="onb-list-h">Start from</h2>
          <div className="bx-tqrow">
            <label className="ds-search bx-tq"><input aria-label="Search templates" placeholder="Search templates" value={tq} onChange={(e) => setTq(e.target.value)} /><Search size={16} /></label>
            <ExtMenu label="Filter templates" iconNode={<><FigIcon name="filter" size={16} />{tf.k !== "all" && <i className="fil-dot" />}</>}>{(close) => (
              <div className="bx-tf">
                <div className="xm-sec"><b>Category</b>
                  {[{ k: "all" }, ...tCats.map((c) => ({ k: "cat", v: c }))].map((v) => { const on = tf.k === v.k && tf.v === v.v; return <button key={v.k + (v.v || "")} role="menuitemradio" aria-checked={on} className={"xm-ck bx-tf-o" + (on ? " on" : "")} onClick={() => { setTf(v); close(); }}><span>{v.k === "all" ? "All templates" : v.v}</span><em>{tCount(v)}</em>{on && <Check size={14} />}</button>; })}
                </div>
                <div className="xm-sec"><b>Works with</b>
                  {tConns.map((c) => { const v = { k: "conn", v: c }, on = tf.k === "conn" && tf.v === c; const CI = (EXT.connectors.find((x) => x.id === c) || {}).icon || LayoutGrid; return <button key={c} role="menuitemradio" aria-checked={on} className={"xm-ck bx-tf-o" + (on ? " on" : "")} onClick={() => { setTf(v); close(); }}><CI size={14} aria-hidden="true" /><span>{connLabel(c)}</span><em>{tCount(v)}</em>{on && <Check size={14} />}</button>; })}
                </div>
              </div>
            )}</ExtMenu>
          </div>
          {tf.k !== "all" && <div className="bx-tfa"><span className="bx-tfc">{tf.k === "conn" ? connLabel(tf.v) : tf.v}<button aria-label={"Remove filter " + (tf.k === "conn" ? connLabel(tf.v) : tf.v)} onClick={() => setTf({ k: "all" })}><X size={12} /></button></span><span className="bx-tfn">{tShown.length} {tShown.length === 1 ? "template" : "templates"}</span></div>}
          <ul>
            <li><button className={"onb-li" + (pickedId === "blank" ? " on" : "")} aria-current={pickedId === "blank" ? "true" : undefined} onClick={() => onPick && onPick(null)}><span className="bx-tic blank" aria-hidden="true"><Plus size={16} /></span><span className="onb-li-t"><b>Start from blank</b><span>Write the instructions yourself, or draft them with AI.</span></span></button></li>
            {tShown.map((t) => { const I = t.icon; return (
              <li key={t.id}><button className={"onb-li" + (pickedId === t.id ? " on" : "")} aria-current={pickedId === t.id ? "true" : undefined} onClick={() => onPick && onPick(t)}><span className="bx-tic" aria-hidden="true"><I size={16} /></span><span className="onb-li-t"><b>{t.name}</b><span>{t.desc}</span></span></button></li>
            ); })}
          </ul>
          {tShown.length === 0 && <p className="onb-empty">No templates match. <button className="btn-ter" onClick={() => { setTf({ k: "all" }); setTq(""); }}>Clear search and filter</button></p>}
        </aside>}
      <div className="bx-body">
        <div className="bx-in started bx-cards">
          {bxCard(<Pencil size={18} />, "Personalization", "Give your agent a name and a color, so you can spot its work.", (
            <PersonalCard name={d.name} placeholder="New agent" onName={(v) => { touched.current = true; set({ name: v }); }} color={d.color || MARK_COLORS[hashId(String(d.name || "new")) % MARK_COLORS.length]} onColor={(c) => set({ color: c })} />
          ), "bx-h-me")}
          {bxCard(<ClipboardCheck size={18} />, "How I will work", "Your instructions, one per line. Type / to use a skill.", (
            <>
              {drafting ? skel(5) : <SkillTextarea label="Instructions" autoFocus={!seed} skills={skills || []} placeholder="Describe what the agent should do, or write the instructions, one per line." rows={Math.min(14, Math.max(6, d.instructions.split("\n").length + 1))} value={d.instructions} onChange={onInstructions} />}
              {!drafting && skillTokens(d.instructions, known).length > 0 && <div className="sl-hint"><span className="sl-used">Skills used: {skillTokens(d.instructions, known).map((n) => <span key={n} className="ext-chip">{n}</span>)}</span></div>}
              {!drafting && <button className="btn-ter bx-lib-t" aria-expanded={showLib} onClick={() => setShowLib(!showLib)}>{showLib ? <ChevronDown size={14} className="up" /> : <ChevronDown size={14} />}{showLib ? "Hide skills and connectors" : "View all skills and connectors"}</button>}
              {showLib && !drafting && <SkillLibrary skills={skills || []} instructions={d.instructions} onAddSkill={(k) => onInstructions(d.instructions.replace(/\s+$/, "") + (d.instructions.trim() ? "\n" : "") + "Use /" + k.name + ".")} />}
              {note && !drafting && <div className="bx-nt" aria-live="polite"><AgentEmblem size={18} animate={false} /><span>{note}</span>{snap && <button className="link" onClick={undo}>Undo</button>}</div>}
              {!fromTpl && drafted && <div className="bx-tpl"><span className="bx-tl-l">Refine the draft</span><div className="bx-chips">{FOLLOWUPS.map((f2) => <button key={f2} className="bx-chip" disabled={busy} onClick={() => run(f2, true)}>{f2}</button>)}</div></div>}
            </>
          ), "bx-h-how", !drafted && <button className="btn bx-draft" disabled={!d.instructions.trim() || busy} onClick={() => run(d.instructions, false)}><AgentEmblem size={16} animate={busy} />Draft with AI</button>)}
          {bxCard(<Gauge size={18} />, "What happens next", "How much should I do on my own?", (
            <>
              <LevelCard color={d.color || MARK_COLORS[hashId(String(d.name || "new")) % MARK_COLORS.length]} level={BX_LV[d.level]} onLevel={(k) => set({ level: BX_LV_BACK[k] })}
 />
            </>
          ), "bx-h-next")}
          {bxCard(<ShieldCheck size={18} />, "Permissions", PERMS.filter(([k]) => d.perms[k]).length + " of " + PERMS.length + " steps need your approval", (
            <PermList items={PERMS} value={d.perms} onToggle={(k) => set({ perms: { ...d.perms, [k]: !d.perms[k] } })} />
          ), "bx-h-perm")}
          {bxCard(<Plug size={18} />, "Where I work", "Documents I read, and sign-ins and inboxes shared with the whole team.", (
            <>
              <h4 className="bx-sub">Documents</h4>
              {editors.context}
              <h4 className="bx-sub">Sign-ins and inboxes</h4>
              {Object.entries(OB_CLINIC_CONNS).map(([k, c]) => { const lab = conns[k] === "air" ? "Already in Air" : conns[k] === "connected" ? "Connected" : demoConn && c[1] === "sign" ? "Demo sign-in" : null; return (
                <div key={k} className="onb-conn">
                  <span className="onb-ci" aria-hidden="true">{c[1] === "inbox" ? <MessageSquare size={16} /> : <Lock size={16} />}</span>
                  <span className="onb-cn"><b>{c[0]}</b><span>{c[1] === "sign" ? "Sign-in" : "Inbox"} · shared with the team</span></span>
                  {lab ? <span className="ext-st"><i />{lab}</span> : <button className="btn" onClick={() => setConns((p) => ({ ...p, [k]: "connected" }))}>Connect</button>}
                </div>
              ); })}
              {!demoConn && <button className="btn-ter" onClick={() => setDemoConn(true)}>Use demo sign-ins for all</button>}
              <p className="onb-small">Prototype: do not enter real sign-ins. Nothing typed here is saved or sent. Connecting is never required to create the agent.</p>
            </>
          ), "bx-h-where")}
          {bxCard(<Clock size={18} />, "When I run", sum.triggers, editors.triggers, "bx-h-when")}
          {bxCard(<Bell size={18} />, "How I tell you", sum.notify, editors.notify, "bx-h-notify")}
          {bxCard(<Users size={18} />, "Auto-assign", sum.rule, editors.rule, "bx-h-rule")}
          {bxCard(<Sparkles size={18} />, "Here's how I'd handle this (3)", "Three made-up claims at your current setting.", (
            <>
              <ul className="onb-log" aria-live="polite">{bxPreview(d).map((x) => <li key={x.label}><i aria-hidden="true" /><span className="onb-lg-b"><b>{x.label}</b><span className={allPrev ? "" : "clamp"}>{x.txt}</span></span><em>{x.time}</em></li>)}</ul>
              <button className="btn-ter" onClick={() => setAllPrev(!allPrev)}>{allPrev ? "Show less" : "Show all"}</button>
            </>
          ), "bx-h-prev")}
        </div>
      </div>
      </div>
    </div>
  );
}

/* ---------- App ---------- */


/* ---------- First-run onboarding: meet the team of agents you will direct (concept, synthetic data) ---------- */
const OB_LEVELS = [
  { k: "assist", n: 1, l: "Assist", i: ["I prepare the work and explain it."], y: ["You do the step.", "You confirm every update."] },
  { k: "approve", n: 2, l: "Approve", i: ["I prepare the work.", "I do the step once you approve."], y: ["You approve or send back every draft."] },
  { k: "auto", n: 3, l: "Autopilot", i: ["I do the step on my own when every condition you set is met."], y: ["You handle exceptions and gaps.", "You handle anything I can't finish."] },
];
const OB_ASK = [["send", "Send", "sends something outside Air"], ["post", "Post", "posts a payment"], ["writeoff", "Write off", "writes off a balance"]];
const OB_NEVER = "Never sends, posts or changes a record without your approval.";
const OB_STUCK = "When I can't finish, I tell you why and what you need to do, and I may suggest a rule so I can finish next time.";
const OBA = (id, name, color, job, when, steps, sources, scope, needs, trig, act, src, miss, ex, kind, unit, stuck, preset) => ({ id, name, color, job, when, steps, sources, scope, needs, trig, act, src, miss, ex, kind, unit, stuck, preset: !!preset });
const OB_AGENTS = Object.fromEntries([
  OBA("denial-sorting", "Denial Sorting", "#d6336c", "Sorts new denials by reason and sends each one to the right next step.", "Every morning, and when a remittance with a denial arrives.",
    ["Reads each new denial and its reason code.", "Groups denials by reason and payer.", "Pulls the patient's other claims that may share the cause.", "Puts each one in the right queue with a short note."],
    ["Remittances", "Claim history", "Payer denial codes"], "Denials · Availity", ["availity"],
    ["a remittance with a denial arrives", "the morning run starts"], "sort the denial and pick its next step", ["the denial code and the claim history", "the remittance and the payer's rules"], ["add a claim note and ask you", "send a task to the biller on the claim"],
    [["Claim CL-30412, CO-16", "8:42 AM", ""], ["Claim CL-30455, CO-197", "8:47 AM", "missing"], ["Claim CL-30481, PR-1", "8:55 AM", ""]], "denial sorts", "Claim CL-", ["The remittance for this claim has no reason code.", "Open the remittance and add the reason, or tell me where to find it.", "a remittance has no reason code"]),
  OBA("fix-drafting", "Fix Drafting", "#6d4fe0", "Drafts the fix for a denied or rejected claim so it is ready to resubmit.", "When a denial is sorted or a claim is rejected.",
    ["Reads the denial and the claim.", "Finds what needs to change in the chart and the codes.", "Drafts the corrected claim, with frequency code 7 when needed.", "Leaves the draft for your approval."],
    ["Visit notes", "Claim history", "Payer policies"], "Denials and rejections · Availity", ["availity"],
    ["a denial is sorted", "a claim is rejected"], "draft the fix", ["the denial code and the visit note", "the payer policy and the claim history"], ["send a task to the ordering provider", "add a claim note and ask you"],
    [["Claim CL-30412, missing modifier", "9:02 AM", ""], ["Claim CL-30477, wrong date of service", "9:10 AM", ""], ["Claim CL-30490, no visit note", "9:18 AM", "missing"]], "claim fixes", "Claim CL-", ["The visit note for this claim is not in the chart.", "Add the visit note, or ask the provider to sign it.", "the visit note is missing"]),
  OBA("appeals-drafting", "Appeals Drafting", "#e8590c", "Drafts appeal letters with the payer policy and the records that support them.", "When a denial needs an appeal, before the deadline.",
    ["Checks the appeal deadline.", "Pulls the records the payer asked for.", "Drafts the appeal letter and quotes the policy.", "Leaves the packet for your approval before anything is sent."],
    ["Payer appeal rules", "Visit notes", "Remittances"], "Appeals · eviCore", ["evicore"],
    ["a denial is marked for appeal", "the deadline is under 10 days"], "draft the appeal and the packet", ["the payer policy and the visit note", "the remittance and the medical records"], ["send a records request to the clinic", "add a claim note and ask you"],
    [["Claim CL-29980, medical necessity", "9:20 AM", "send"], ["Claim CL-30011, timely filing", "9:31 AM", ""], ["Claim CL-30102, no records", "9:44 AM", "missing"]], "appeals", "Claim CL-", ["The payer asked for records that are not in Air.", "Upload the records, or send a request to the clinic.", "the payer asks for records that are not in Air"]),
  OBA("claim-watch", "Claim Watch", "#12a594", "Watches claims that are waiting on a payer and tells you when something changes.", "Every few hours, on claims that are waiting.",
    ["Checks the status of waiting claims.", "Notices denials, record requests and payments.", "Defers claims that are still in process, with a reason and an expiry.", "Brings you anything that needs a decision."],
    ["Claim status (276/277)", "Payer portals", "Remittances"], "Waiting claims · Availity", ["availity"],
    ["a claim has waited 14 days", "the afternoon check runs"], "check the claim and defer it if it is still in process", ["the claim status response", "the payer portal"], ["add a claim note and ask you", "send a claim status inquiry again tomorrow"],
    [["Claim CL-28877, in process", "10:05 AM", ""], ["Claim CL-28901, records requested", "10:12 AM", ""], ["Claim CL-28950, no response", "10:20 AM", "missing"]], "claim checks", "Claim CL-", ["The payer portal did not answer for this claim.", "Check the portal sign-in, or call the payer.", "the payer portal does not answer"]),
  OBA("remittance-reading", "Remittance Reading", "#f08c00", "Reads remittances and matches each payment line to its claim.", "When an ERA or a scanned EOB arrives.",
    ["Reads the remittance.", "Matches each line to its claim.", "Flags lines that do not match.", "Hands the matched lines to posting."],
    ["ERAs", "Scanned EOBs", "Deposits"], "Payments · clinic work email", ["email"],
    ["an ERA arrives", "a scanned EOB lands in the inbox"], "read the remittance and match each line to its claim", ["the ERA and the deposit", "the scanned EOB"], ["flag the line for you", "look for the EOB in the clinic inbox"],
    [["ERA ER-7731, 12 lines", "8:30 AM", ""], ["EOB EB-2210, 3 lines", "8:41 AM", ""], ["ERA ER-7740, 1 line with no claim", "8:52 AM", "missing"]], "remittance matches", "ERA ER-", ["One payment line has no matching claim.", "Find the claim, or mark the line for the payer.", "a payment line has no matching claim"]),
  OBA("posting-drafting", "Posting Drafting", "#2f9e44", "Builds the payment lines the posting engine could not post on its own.", "When a payment needs manual lines.",
    ["Reads the payment and the claim.", "Builds the payment lines in the posting tool.", "Checks the totals against the deposit.", "Leaves the posting for your approval."],
    ["ERAs", "Deposits", "Contracts"], "Manual posting · clinic work email", ["email"],
    ["a payment needs manual lines", "the morning run starts"], "build the payment lines", ["the remittance and the deposit", "the contract and the remittance"], ["flag the payment for you", "add a claim note and ask you"],
    [["Payment PY-5510, 4 lines", "9:05 AM", "post"], ["Payment PY-5522, 2 lines", "9:16 AM", "post"], ["Payment PY-5531, deposit not found", "9:24 AM", "missing"]], "postings", "Payment PY-", ["The deposit for this payment is not in Air yet.", "Check the bank deposit, then tell me to try again.", "the deposit is not in Air yet"]),
  OBA("underpayment-check", "Underpayment Check", "#0c8599", "Compares each payment with the contract and flags what was paid short.", "After a payment is posted.",
    ["Reads the posted payment.", "Compares it with the contract rate.", "Flags any amount paid short.", "Suggests a dispute when it is worth it."],
    ["Contracts", "Fee schedules", "Remittances"], "Posted payments · Air data", [],
    ["a payment is posted", "the weekly review runs"], "compare the payment with the contract", ["the contract rate and the remittance", "the fee schedule"], ["flag it for you", "add a claim note and ask you"],
    [["Claim CL-31002, paid short", "11:02 AM", ""], ["Claim CL-31018, paid in full", "11:10 AM", ""], ["Claim CL-31044, no contract on file", "11:21 AM", "missing"]], "underpayment checks", "Claim CL-", ["There is no contract on file for this payer.", "Upload the contract, or tell me which fee schedule to use.", "there is no contract on file"], true),
  OBA("eob-finder", "EOB Finder", "#1132ee", "Finds the EOB a payment is missing, in the inbox, the fax or the payer portal.", "When a payment arrives without its EOB.",
    ["Looks for the EOB in the clinic inbox.", "Checks the fax line.", "Checks the payer portal.", "Attaches the EOB to the payment."],
    ["Clinic work email", "Fax", "Payer portals"], "Missing EOBs · fax and Availity", ["availity"],
    ["a payment arrives without an EOB", "the morning run starts"], "find the EOB and attach it", ["the fax line and the clinic inbox", "the payer portal"], ["ask you where to look", "request the EOB from the payer"],
    [["Payment PY-5560", "10:31 AM", ""], ["Payment PY-5571", "10:40 AM", ""], ["Payment PY-5590", "10:52 AM", "missing"]], "EOB searches", "Payment PY-", ["I could not find the EOB anywhere.", "Request it from the payer, or upload it if you have it.", "the EOB cannot be found"]),
  OBA("claim-status-check", "Claim Status Check", "#12a594", "Checks where submitted claims stand and recommends the next step.", "Every morning, on claims with no answer.",
    ["Sends a claim status inquiry (276).", "Reads the answer (277).", "Recommends one next step.", "Brings you anything that needs a decision."],
    ["Claim status (276/277)", "Payer portals"], "Claim status · Availity", ["availity"],
    ["a claim has no answer after 21 days", "the morning run starts"], "check the claim status and recommend the next step", ["the 277 response", "the payer portal"], ["add a claim note and ask you", "try again tomorrow"],
    [["Claim CL-27710", "8:20 AM", ""], ["Claim CL-27744", "8:26 AM", ""], ["Claim CL-27790", "8:33 AM", "missing"]], "status checks", "Claim CL-", ["The payer did not answer the status inquiry.", "Call the payer, or let me try again tomorrow.", "the payer does not answer"]),
  OBA("ar-prioritizing", "A/R Prioritizing", "#d6336c", "Orders your A/R so the oldest and most valuable claims come first.", "Every morning, before you start.",
    ["Reads your open claims.", "Ranks them by age, amount and deadline.", "Puts today's list in order.", "Flags claims close to a deadline."],
    ["Open claims", "Aging report", "Filing deadlines"], "A/R · Air data", [],
    ["the morning run starts", "new claims arrive"], "rank the claim in today's list", ["the age and the amount", "the filing deadline"], ["flag it for you", "add a claim note and ask you"],
    [["Claim CL-26601, 94 days", "7:45 AM", ""], ["Claim CL-26650, 61 days", "7:46 AM", ""], ["Claim CL-26702, no amount", "7:47 AM", "missing"]], "priorities", "Claim CL-", ["This claim has no billed amount.", "Fix the amount on the claim so I can rank it.", "a claim has no amount"], true),
  OBA("payer-follow-up", "Payer Follow-up", "#6d4fe0", "Prepares payer calls and follow-up messages, and logs what was said.", "When a claim needs a call or a message.",
    ["Prepares the call notes and the reference numbers.", "Drafts the follow-up message.", "Logs what the payer said from voicemail.", "Sets the next follow-up date."],
    ["Voicemail", "Claim notes", "Payer contacts"], "Follow-ups · voicemail", ["vm"],
    ["a claim needs a call", "a payer leaves a voicemail"], "prepare the follow-up", ["the claim notes and the payer contacts", "the last voicemail"], ["ask you to call", "add a claim note and ask you"],
    [["Claim CL-28120, call payer", "1:05 PM", "send"], ["Claim CL-28133, voicemail", "1:12 PM", ""], ["Claim CL-28190, no contact", "1:20 PM", "missing"]], "follow-ups", "Claim CL-", ["There is no payer contact for this claim.", "Add the payer phone number or the portal message address.", "there is no payer contact"]),
  OBA("eligibility-check", "Eligibility Check", "#2f9e44", "Checks coverage before each visit and flags what changed.", "The day before each visit.",
    ["Checks coverage with the payer.", "Compares it with what is on file.", "Flags changes and new copays.", "Leaves updates for your approval."],
    ["Payer portals", "Visit schedule", "Insurance on file"], "Upcoming visits · Availity", ["availity"],
    ["a visit is booked", "the day before a visit"], "check coverage and compare it with the file", ["the payer portal", "the insurance card on file"], ["ask the patient for a new card", "add a note and ask you"],
    [["Visit VS-4410, tomorrow 9:00", "4:02 PM", ""], ["Visit VS-4418, tomorrow 10:30", "4:05 PM", ""], ["Visit VS-4433, card expired", "4:09 PM", "missing"]], "coverage checks", "Visit VS-", ["The insurance card on file has expired.", "Ask the patient for a new card at check-in.", "the card on file has expired"]),
  OBA("intake-updates", "Intake Updates", "#f08c00", "Updates insurance and contact details from intake forms and patient texts.", "When a form or a text comes in.",
    ["Reads the intake form or the text.", "Finds what changed.", "Prepares the update to the record.", "Leaves the update for your approval."],
    ["Intake forms", "Patient texting", "Records on file"], "Intake · patient texting", ["text"],
    ["an intake form is signed", "a patient texts a new card"], "prepare the record update", ["the intake form", "the patient's text and the card photo"], ["text the patient a question", "add a note and ask you"],
    [["Patient PT-8801, new address", "9:12 AM", ""], ["Patient PT-8815, new insurance", "9:20 AM", ""], ["Patient PT-8822, photo unreadable", "9:31 AM", "missing"]], "record updates", "Patient PT-", ["The card photo is too blurry to read.", "Ask the patient for a new photo.", "a card photo cannot be read"]),
  OBA("prior-auth-drafting", "Prior Auth Drafting", "#6d4fe0", "Builds the prior authorization request and packet from the signed order.", "When an order is signed.",
    ["Reads the signed order.", "Matches it to the payer's criteria.", "Builds the request and the packet.", "Leaves it for your approval before it is sent."],
    ["Signed orders", "Visit notes", "Payer criteria"], "Prior auth · UnitedHealthcare portal", ["uhc"],
    ["an order is signed", "a visit is booked"], "build the request and packet", ["the visit note and the signed order", "the order and the payer's criteria"], ["send a task to the ordering provider", "ask you in Needs review"],
    [["Order OR-6610, knee MRI", "10:02 AM", "send"], ["Order OR-6624, sleep study", "10:15 AM", ""], ["Order OR-6631, unsigned", "10:26 AM", "missing"]], "prior auth drafts", "Order OR-", ["The order is not signed yet.", "Ask the ordering provider to sign it.", "the order is not signed"]),
  OBA("prior-auth-watching", "Prior Auth Watching", "#0c8599", "Watches submitted authorizations and tells you when a payer answers.", "Every few hours, on submitted requests.",
    ["Checks each submitted request.", "Reads approvals, denials and requests for more.", "Records the authorization number.", "Brings you anything that needs a decision."],
    ["eviCore", "Medicare Advantage portal", "Voicemail"], "Submitted auths · eviCore", ["evicore", "ma"],
    ["the afternoon check runs", "a payer leaves a voicemail"], "check the request and record the answer", ["the payer portal", "the payer's voicemail"], ["add a note and ask you", "check again tomorrow"],
    [["Request RQ-7710", "2:04 PM", ""], ["Request RQ-7725", "2:11 PM", ""], ["Request RQ-7733, more info asked", "2:20 PM", "missing"]], "auth checks", "Request RQ-", ["The payer asked for more clinical notes.", "Add the notes, or send a task to the provider.", "the payer asks for more notes"]),
  OBA("reporting", "Reporting", "#1132ee", "Builds the reports you make by hand today, straight from Air data.", "Every Monday morning, and when you ask.",
    ["Reads the report you send today.", "Rebuilds it from Air data.", "Checks the numbers against last week.", "Leaves the report for your review."],
    ["Air data", "Your current report"], "Weekly reports · Air data", ["upload"],
    ["it is Monday morning", "you ask for a report"], "build the report", ["Air data", "Air data and the report you uploaded"], ["ask you which numbers to use", "add a note and ask you"],
    [["Report RP-101, denials by reason", "7:30 AM", ""], ["Report RP-102, A/R aging", "7:32 AM", ""], ["Report RP-103, staff productivity", "7:35 AM", "missing"]], "reports", "Report RP-", ["One column in your report has no source in Air.", "Tell me where that number comes from.", "a column has no source"]),
  OBA("team-workload", "Team Workload", "#12a594", "Shows who has too much work and suggests how to rebalance it.", "Every morning and after lunch.",
    ["Counts open work by biller and agent.", "Finds who is over or under.", "Suggests how to move work.", "Moves it only after you approve."],
    ["Air data", "Assignments"], "Workload · Air data", [],
    ["the morning run starts", "someone has twice the average"], "suggest how to rebalance the work", ["open claims by biller", "open claims and deadlines"], ["ask you who should take it", "add a note and ask you"],
    [["Biller BL-2, 31 open claims", "8:01 AM", ""], ["Biller BL-5, 4 open claims", "8:01 AM", ""], ["Biller BL-7, out today", "8:02 AM", "missing"]], "workload moves", "Biller BL-", ["I do not know who covers for this biller.", "Pick a backup for days they are out.", "no backup is set"], true),
  OBA("denial-insight", "Denial Insight", "#d6336c", "Finds the denial reasons that cost the most and where they come from.", "Every week.",
    ["Groups denials by reason and payer.", "Finds the reasons that cost the most.", "Traces them to a step or a team.", "Suggests one change to try."],
    ["Air data", "Remittances"], "Denials · Air data", [],
    ["the weekly review runs", "a denial reason doubles"], "find the costliest denial reasons", ["denials by reason", "denials by payer and location"], ["ask you what to look at", "add a note and ask you"],
    [["Reason CO-16, up this week", "9:00 AM", ""], ["Payer group, timely filing", "9:01 AM", ""], ["Location LC-3, no data", "9:02 AM", "missing"]], "insights", "Insight IN-", ["One location has no denial data this week.", "Check that its remittances are coming in.", "a location has no data"]),
  OBA("report-sharing", "Report Sharing", "#f08c00", "Sends the weekly report outside Air, only after you approve it.", "Every Monday, after the report is ready.",
    ["Prepares the email with the report.", "Checks the recipients.", "Waits for your approval.", "Sends it and logs who got it."],
    ["Report recipients", "The weekly report"], "Weekly report · email", ["recipients"],
    ["the weekly report is ready", "you approve a report"], "prepare the report email", ["the weekly report", "the weekly report and last week's notes"], ["ask you who should get it", "add a note and ask you"],
    [["Report RP-101, to the owners", "10:00 AM", "send"], ["Report RP-102, to the clinic leads", "10:01 AM", "send"], ["Report RP-103, no recipients", "10:02 AM", "missing"]], "report emails", "Report RP-", ["This report has no recipients.", "Add who should get it.", "a report has no recipients"]),
].map((a) => [a.id, a]));
const OB_BILLER_ALL = ["denial-sorting", "fix-drafting", "appeals-drafting", "claim-watch", "remittance-reading", "posting-drafting", "underpayment-check", "eob-finder", "claim-status-check", "ar-prioritizing", "payer-follow-up", "eligibility-check", "intake-updates", "prior-auth-drafting", "prior-auth-watching"];
const OB_CLINIC_CONNS = { availity: ["Availity", "sign"], uhc: ["UnitedHealthcare Provider Portal", "sign"], evicore: ["eviCore", "sign"], ma: ["Medicare Advantage portal", "sign"], email: ["Clinic work email", "inbox"], fax: ["Fax", "inbox", "air"], vm: ["Voicemail", "inbox"], text: ["Patient texting", "inbox", "air"] };
const OB_PERSONAS = {
  biller: {
    name: "Lena", role: "biller", line: "Your agents sort the day's claims, finish what they can, and bring you the rest. You direct the team and make every call.",
    q: "You are a biller. What kind?", multi: false,
    cards: [["denials", "Denials and appeals", "Sort, fix and appeal denied claims."], ["posting", "Payment posting", "Read remittances and post payments."], ["ar", "A/R and claim status", "Follow up on claims that are waiting."], ["elig", "Eligibility and prior auth", "Check coverage and prepare prior auths."], ["all", "I do it all", "A bit of everything, every day."]],
    teams: { denials: ["denial-sorting", "fix-drafting", "appeals-drafting", "claim-watch"], posting: ["remittance-reading", "posting-drafting", "underpayment-check", "eob-finder"], ar: ["claim-status-check", "ar-prioritizing", "payer-follow-up", "claim-watch"], elig: ["eligibility-check", "intake-updates", "prior-auth-drafting", "prior-auth-watching"], all: ["denial-sorting", "posting-drafting", "claim-status-check", "prior-auth-drafting"] },
    more: (pick) => (pick === "all" ? OB_BILLER_ALL : ["claim-watch", "ar-prioritizing", "underpayment-check"]),
    conns: OB_CLINIC_CONNS,
  },
  manager: {
    name: "Marco", role: "billing manager", line: "Your agents keep an eye on the work, the team and the reports, and bring you what needs a decision. You direct the team.",
    q: "What do you want to keep an eye on?", multi: true,
    cards: [["done", "Is the work getting done", "What is finished and what is stuck."], ["eff", "Is my team efficient", "Time saved and how fast work is reviewed."], ["dist", "Is work well distributed", "Who has too much and who has room."], ["reports", "Reports I build by hand", "The reports you rebuild every week."]],
    reportsQ: "Which reports do you build by hand?", reports: ["Denials by reason", "A/R aging", "Collections by payer", "Staff productivity"],
    team: ["reporting", "team-workload", "denial-insight", "report-sharing"], more: () => ["ar-prioritizing", "claim-watch"],
    conns: { airdata: ["Air data", "data", "air", "Already in Air"], upload: ["Upload the report you send today", "data", "", "Upload", "the report you send today"], recipients: ["Report recipients", "data", "", "Add", "who gets the report"] },
  },
  frontdesk: {
    name: "Priya", role: "front desk", line: "Your agents check coverage, keep intake up to date and prepare prior auths, and bring you what needs a decision. You direct the team.",
    q: "What do you handle at the desk?", multi: true,
    cards: [["checkin", "Check-in and insurance", "Coverage checks before each visit."], ["sched", "Scheduling", "Visits and open slots."], ["pa", "Prior auth and referrals", "Requests, packets and payer answers."], ["updates", "Patient updates", "Contact and insurance changes."]],
    team: ["eligibility-check", "intake-updates", "prior-auth-drafting", "prior-auth-watching"], more: () => ["claim-status-check", "payer-follow-up"],
    conns: OB_CLINIC_CONNS,
  },
};
const OB_TAG = { conn: "Connect a sign-in", data: "Add a source", level: "Pick a level", ready: "Ready", on: "On" };
const obMissing = (P, st, id) => (OB_AGENTS[id].needs || []).filter((c) => !st.demo && st.conns[c] === "none" && P.conns[c]);
const obTag = (P, st, id, s) => (s === "conn" && obMissing(P, st, id).every((c) => P.conns[c][1] === "data") ? OB_TAG.data : OB_TAG[s]);
const obFresh = (role) => ({ status: "new", stage: "L", q1: false, q2: false, pick: OB_PERSONAS[role].multi ? [] : null, reports: [], team: {}, added: [], sel: null, demo: false, defaults: true, conns: Object.fromEntries(Object.entries(OB_PERSONAS[role].conns).map(([k, c]) => [k, c[2] === "air" ? "air" : "none"])), d: null });
const obAg = (st, id) => ({ in: true, on: false, level: "approve", levelSet: OB_AGENTS[id].preset, ch: {}, note: "", ask: { send: true, post: true, writeoff: true }, run: 0, notify: { when: "ready", app: true, slack: false }, auto: { on: false, scope: 0 }, ...(st.team[id] || {}) });
const obBase = (P, st) => (P.teams ? P.teams[st.pick] || [] : P.team);
const obTeamIds = (P, st) => [...new Set([...obBase(P, st).filter((id) => obAg(st, id).in !== false), ...st.added.filter((id) => obAg(st, id).in !== false)])];
const obMoreIds = (P, st) => { const team = obTeamIds(P, st); return [...new Set([...obBase(P, st), ...P.more(st.pick), ...st.added])].filter((id) => !team.includes(id)).slice(0, 6); };
const obConnOk = (st, id) => (OB_AGENTS[id].needs || []).every((c) => st.demo || st.conns[c] !== "none");
const obStatus = (st, id) => { const t = obAg(st, id); return t.on ? "on" : !obConnOk(st, id) ? "conn" : !t.levelSet ? "level" : "ready"; };
const obOpt = (a, t, k) => a[k][t.ch[k] || 0];
const obName = (st, id) => ((st.team[id] || {}).name || "").trim() || OB_AGENTS[id].name; /* the name you gave it, or its own */
const obColor = (st, id) => (st.team[id] || {}).color || OB_AGENTS[id].color;
function obPreview(st, id, role) {
  const a = OB_AGENTS[id], t = obAg(st, id), strict = role === "manager" && st.defaults;
  return a.ex.map(([label, time, flag], i) => {
    let txt;
    if (flag === "missing") txt = "Something is missing, so I would " + obOpt(a, t, "miss") + ".";
    else if (t.level === "assist") txt = "I would " + a.act + " using " + obOpt(a, t, "src") + " and explain it. You do the step.";
    else if (t.level === "approve") txt = "I would " + a.act + " using " + obOpt(a, t, "src") + ". It waits for your approval.";
    else if (flag && (t.ask[flag] || strict)) txt = "I would " + a.act + ", then ask you first because it " + OB_ASK.find((x) => x[0] === flag)[2] + ".";
    else txt = "I would " + a.act + " using " + obOpt(a, t, "src") + " and finish it on my own.";
    if (t.note.trim() && i === 0) txt += " I would also follow your note.";
    return { label, time, txt };
  });
}
/* The onboarding pages use the app's own components: tiles, cards, grouped rows with pills, the segmented control, the switch, suggestion banners and the button variants */
const OB_TONE = { conn: "amber", data: "amber", level: "amber", ready: "green", on: "blue" };
/* the onboarding, kept as the first thread: what you were asked, what you answered, and what each agent will do */
function obThread(P, st) {
  const labelOf = (k) => (P.cards.find((c) => c[0] === k) || [k, k])[1];
  const ids = obTeamIds(P, st);
  const msgs = [
    { from: "agent", text: "Hello, " + P.name + ". " + P.line },
    { from: "agent", text: P.q },
    { from: "you", text: P.multi ? (st.pick || []).map(labelOf).join(", ") : labelOf(st.pick) },
  ];
  if (P.reports && (st.pick || []).includes("reports") && (st.reports || []).length) msgs.push({ from: "agent", text: P.reportsQ }, { from: "you", text: st.reports.join(", ") });
  msgs.push({ from: "agent", card: { title: "Your team is set up. Here is what each agent will do.", rows: ids.map((id) => { const L = OB_LEVELS.find((l) => l.k === obAg(st, id).level); return [obName(st, id), "Level " + L.n + ", " + L.l + ". " + OB_AGENTS[id].job]; }), text: "Nothing is sent, posted or changed without your approval. You can change any of this in an agent's settings." } });
  return { id: "ob-setup", name: "Set up your team", msgs };
}
/* Permissions: each step that needs your approval, with a switch */
function PermList({ items, value, onToggle }) {
  return (
    <div className="pm-l">
      {items.map(([k, l]) => (
        <div key={k} className="pm-r">
          <span className="pm-t">{l}</span>
          <span className={"pm-s" + (value[k] ? " on" : "")}>{value[k] ? "Needs my approval" : "Runs on its own"}</span>
          {obSw(!!value[k], l + ": needs my approval", () => onToggle(k))}
        </div>
      ))}
    </div>
  );
}
const OB_PERM_ITEMS = [["send", "Send something outside Air"], ["post", "Post a payment"], ["writeoff", "Write off a balance"]];
const OB_RUN = (a) => [a.when, "Weekdays at 7:00 AM", "Every 2 hours during work hours", "Only when I start it"];
const OB_LV_SUB = { assist: "I prepare the work, you do the step.", approve: "I do the step once you approve.", auto: "I act on my own when every condition is met." };
/* Personalization: the agent's name and the color of its emblem */
const PERSONAL_COLORS = [["#1132ee", "Blue"], ["#6d4fe0", "Violet"], ["#d6336c", "Pink"], ["#e8590c", "Orange"], ["#f08c00", "Amber"], ["#2f9e44", "Green"], ["#12a594", "Teal"], ["#0c8599", "Cyan"]];
function PersonalCard({ name, placeholder, onName, color, onColor, job }) {
  const ref = useRef(null), idx = Math.max(0, PERSONAL_COLORS.findIndex(([c]) => c === color));
  const move = (n) => { const c = PERSONAL_COLORS[(n + PERSONAL_COLORS.length) % PERSONAL_COLORS.length][0]; onColor(c); setTimeout(() => { const b = ref.current && ref.current.querySelector('[aria-checked="true"]'); if (b) b.focus(); }, 0); };
  return (
    <div className="pz">
      <span className="pz-prev" aria-hidden="true" style={{ "--c": color }}><AgentMark color={color} size={40} /></span>
      <div className="pz-f">
        <label className="pz-name"><span>Name</span><input value={name} placeholder={placeholder} maxLength={40} onChange={(e) => onName(e.target.value)} /></label>
        <div className="pz-col"><span id="pz-cl">Emblem color</span>
          <div className="pz-sw" role="radiogroup" aria-labelledby="pz-cl" ref={ref} onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(idx + 1); } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(idx - 1); } }}>
            {PERSONAL_COLORS.map(([c, l], i) => <button key={c} role="radio" aria-checked={c === color} aria-label={l} title={l} tabIndex={c === color ? 0 : -1} className={"pz-c" + (c === color ? " on" : "")} style={{ "--c": c }} onClick={() => move(i)}><i />{c === color && <Check size={12} />}</button>)}
          </div>
        </div>
        {job && <p className="pz-job">{job}</p>}
      </div>
    </div>
  );
}
function LevelCard({ level, onLevel, ask, askList, onAsk, extraYou, color }) {
  const idx = OB_LEVELS.findIndex((l) => l.k === level), ref = useRef(null), lv = OB_LEVELS[idx];
  const move = (n) => { const k = OB_LEVELS[Math.max(0, Math.min(2, n))].k; onLevel(k); setTimeout(() => { const b = ref.current && ref.current.querySelector('[aria-checked="true"]'); if (b) b.focus(); }, 0); };
  return (
    <>
      <div className="lv-pick" role="radiogroup" aria-label="How much should I do on my own?" ref={ref} onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(idx + 1); } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(idx - 1); } }}>
        {OB_LEVELS.map((l, i) => (
          <button key={l.k} role="radio" aria-checked={level === l.k} tabIndex={level === l.k ? 0 : -1} className={"lv-opt" + (level === l.k ? " on" : "")} onClick={() => move(i)}>
            <span className="lv-top"><span className="lv-n">Level {l.n}</span><span className="lv-rd" aria-hidden="true">{level === l.k && <i />}</span></span>
            <b>{l.l}</b>
            <span className="lv-s">{OB_LV_SUB[l.k]}</span>
          </button>
        ))}
      </div>
      <div className="rsp" aria-live="polite">
        <div className="rsp-row"><span className="rsp-who" aria-hidden="true">{color ? <AgentMark color={color} size={18} /> : <AgentEmblem size={16} animate={false} />}</span><span className="rsp-t"><b>I do</b><span>{lv.i.join(" ")}</span></span></div>
        <div className="rsp-row"><span className="rsp-who you" aria-hidden="true">LR</span><span className="rsp-t"><b>You do</b><span>{lv.y.join(" ")}{extraYou ? " " + extraYou : ""}</span></span></div>
      </div>
      {askList && askList.length > 0 && <div className="ask-b">
        <span className="ask-t"><b>Always ask me first</b><span>I stop and ask before these at every level, even on Autopilot.</span></span>
        <div className="ask-chips" role="group" aria-label="Always ask me first">
          {askList.map(([k, l]) => <button key={k} className={"ask-c" + (ask[k] ? " on" : "")} aria-pressed={!!ask[k]} onClick={() => onAsk(k)}>{ask[k] ? <Check size={14} /> : <Plus size={14} />}{l}</button>)}
        </div>
      </div>}
    </>
  );
}
function ObSeg({ value, onChange, labelId }) {
  const idx = OB_LEVELS.findIndex((l) => l.k === value), ref = useRef(null);
  const move = (n) => { const k = OB_LEVELS[Math.max(0, Math.min(2, n))].k; onChange(k); setTimeout(() => { const b = ref.current && ref.current.querySelector('[aria-checked="true"]'); if (b) b.focus(); }, 0); };
  return (
    <div className="seg onb-seg" role="radiogroup" aria-labelledby={labelId} ref={ref} onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(idx + 1); } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(idx - 1); } }}>
      {OB_LEVELS.map((l, i) => <button key={l.k} role="radio" aria-checked={value === l.k} tabIndex={value === l.k ? 0 : -1} className={value === l.k ? "on" : ""} onClick={() => move(i)}>{l.l}</button>)}
    </div>
  );
}
const obSw = (on, label, onChange) => <button className={"sw" + (on ? " on" : "")} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}><span /></button>;
/* Landing: "This is Athelas Agents", after the Design System 3.0 landing frame */
const OB_SPARKS = [[8, 72, 0], [16, 34, 3.2], [24, 86, 1.4], [31, 18, 5.1], [38, 64, 2.2], [46, 90, 6.3], [57, 26, 0.8], [63, 78, 4.4], [71, 44, 2.9], [78, 12, 6.8], [84, 68, 1.9], [91, 38, 5.6], [12, 52, 7.4], [52, 60, 3.8]];
function ObLanding({ go, onSkip, h1 }) {
  return (
    <div className="onl" role="region" aria-label="Athelas Agents">
      <div className="onl-bg" aria-hidden="true">
        <i className="onl-blob b1" /><i className="onl-blob b2" /><i className="onl-blob b3" /><i className="onl-blob b4" />
        <span className="onl-grid" /><span className="onl-noise" />
        {OB_SPARKS.map(([x, y, d], i) => <i key={i} className="onl-spark" style={{ left: x + "%", top: y + "%", animationDelay: -d + "s" }} />)}
      </div>
      <div className="onl-c">
        <div className="onl-em" aria-hidden="true">
          <span className="onl-glow" />
          <span className="onl-ring r1"><i /></span>
          <span className="onl-ring r2"><i /></span>
          <span className="onl-mark"><AgentEmblem size={196} /></span>
        </div>
        <h1 ref={h1} tabIndex={-1} className="onl-h">{["This", "is", "Athelas", "Agents"].map((w, i) => <React.Fragment key={w}><span style={{ "--d": i }}>{w}</span>{i < 3 ? " " : ""}</React.Fragment>)}</h1>
        <div className="onl-acts">
          <button className="onl-cta" onClick={() => go("A")}><span className="onl-cta-ic" aria-hidden="true"><AgentEmblem size={20} animate={false} /></span>Set your team up</button>
        </div>
      </div>
    </div>
  );
}
/* A: hello and about you, asked as a thread: the team asks, you answer, it replies */
const obReduce = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function ObHello({ P, st, set, setAg, go, onSkip, h1, say }) {
  const [openT, setOpenT] = useState(null), [adding, setAdding] = useState(false); /* the team tiles in the reply */
  const labelOf = (k) => (P.cards.find((c) => c[0] === k) || [k, k])[1];
  const q2Need = !!P.reports && st.q1 && (st.pick || []).includes("reports");
  const team = obBase(P, st).map((id) => OB_AGENTS[id].name);
  /* the thread, in order; it grows as you answer */
  const items = [{ k: "hi", who: "agent" }, { k: "q1", who: "agent" }];
  if (st.q1) items.push({ k: "a1", who: "you" });
  if (q2Need) items.push({ k: "q2", who: "agent" });
  if (q2Need && st.q2) items.push({ k: "a2", who: "you" });
  if (st.q1 && (!q2Need || st.q2)) items.push({ k: "done", who: "agent" });
  const [shown, setShown] = useState(() => (st.q1 ? items.length : 1)); /* coming back shows the whole thread at once */
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState(() => (P.multi ? [...(st.pick || [])] : []));
  const [rdraft, setRdraft] = useState(() => [...(st.reports || [])]);
  const endRef = useRef(null), askRef = useRef(null), acted = useRef(false);
  useEffect(() => {
    if (shown > items.length) { setShown(items.length); return; }
    if (shown >= items.length) return;
    const next = items[shown];
    if (next.who === "you") { setShown(shown + 1); return; }
    setTyping(true);
    const tm = setTimeout(() => { setTyping(false); setShown((n) => n + 1); }, obReduce() ? 150 : next.k === "q1" ? 1000 : 850);
    return () => clearTimeout(tm);
  }, [shown, items.length]);
  const visible = items.slice(0, shown), last = visible[visible.length - 1];
  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ block: "nearest", behavior: obReduce() ? "auto" : "smooth" });
    if (!last) return;
    if (last.k === "q1" && !st.q1) say(P.q + (P.multi ? " Pick all that apply." : ""));
    if (last.k === "q2" && !st.q2) say(P.reportsQ);
    if (last.k === "done") say("Your team is ready to meet. " + team.length + " agents.");
    if (acted.current && askRef.current) { const b = askRef.current.querySelector("button"); if (b) b.focus(); }
  }, [shown, typing]);
  const answer1 = (pick) => { acted.current = true; set((s) => ({ ...s, pick, q1: true, q2: false })); };
  const answer2 = () => { acted.current = true; set((s) => ({ ...s, reports: rdraft, q2: true })); };
  const change1 = () => { acted.current = true; setDraft(P.multi ? [...(st.pick || [])] : []); setShown(2); set((s) => ({ ...s, q1: false, q2: false })); };
  const change2 = () => { acted.current = true; setRdraft([...(st.reports || [])]); set((s) => ({ ...s, q2: false })); };
  const tile = (k, l, sub, on, onClick, i) => (
    <button key={k} className={"pa-tile onb-tile" + (on ? " on" : "")} aria-pressed={on} onClick={onClick} style={{ "--i": i }}>
      <span className="onb-tile-h"><span className="onb-tile-l">{l}</span><span className={"onb-ck" + (on ? " on" : "")} aria-hidden="true">{on && <Check size={12} />}</span></span>
      {sub && <span className="pa-ts">{sub}</span>}
    </button>
  );
  const av = <span className="cmsg-av onb-av" aria-hidden="true"><AgentEmblem size={18} animate={false} /></span>;
  const msg = (it) => {
    if (it.k === "hi") return <div key="hi" className="cmsg agent onb-m">{av}<p>Hello, {P.name}. {P.line}</p></div>;
    if (it.k === "q1") return (
      <div key="q1" className="onb-q-wrap">
        <div className="cmsg agent onb-m">{av}<p>{P.q}{P.multi && !st.q1 ? " Pick all that apply." : ""}</p></div>
        {!st.q1 && (
          <div className="onb-ask-t" ref={askRef} role="group" aria-label={P.q}>
            <div className="onb-tiles">{P.cards.map(([k, l, sub], i) => tile(k, l, sub, P.multi ? draft.includes(k) : st.pick === k, () => (P.multi ? setDraft((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k])) : answer1(k)), i))}</div>
            {P.multi && <div className="onb-send"><button className="btn primary" disabled={!draft.length} onClick={() => answer1(draft)}>Send</button><span>{draft.length ? draft.length + " selected" : "Pick at least one"}</span></div>}
          </div>
        )}
      </div>
    );
    if (it.k === "a1") return <div key="a1" className="cmsg you onb-m"><p>{P.multi ? (st.pick || []).map(labelOf).join(", ") : labelOf(st.pick)}</p><button className="btn-ter onb-chg" onClick={change1} aria-label="Change my answer">Change</button></div>;
    if (it.k === "q2") return (
      <div key="q2" className="onb-q-wrap">
        <div className="cmsg agent onb-m">{av}<p>{P.reportsQ}{!st.q2 ? " Pick all that apply." : ""}</p></div>
        {!st.q2 && (
          <div className="onb-ask-t" ref={askRef} role="group" aria-label={P.reportsQ}>
            <div className="onb-tiles four">{P.reports.map((r, i) => tile(r, r, null, rdraft.includes(r), () => setRdraft((d) => (d.includes(r) ? d.filter((x) => x !== r) : [...d, r])), i))}</div>
            <div className="onb-send"><button className="btn primary" disabled={!rdraft.length} onClick={answer2}>Send</button><span>{rdraft.length ? rdraft.length + " selected" : "Pick at least one"}</span></div>
          </div>
        )}
      </div>
    );
    if (it.k === "a2") return <div key="a2" className="cmsg you onb-m"><p>{(st.reports || []).join(", ")}</p><button className="btn-ter onb-chg" onClick={change2} aria-label="Change my answer about reports">Change</button></div>;
    return (
      <div key="done" className="cmsg agent onb-m">{av}
        <div className="cmsg-card onb-done">
          {(() => {
            const cards = [...new Set([...obBase(P, st), ...st.added])], inTeam = obTeamIds(P, st), more = obMoreIds(P, st).filter((id) => !cards.includes(id));
            const add = (id) => set((s) => ({ ...s, added: s.added.includes(id) ? s.added : [...s.added, id], team: { ...s.team, [id]: { ...obAg(s, id), in: true } } }));
            return (
              <>
                <div className="tm-h">
                  <p className="cmsg-t">Got it. Here is a team for the way you work.</p>
                  <span className="tm-sub">Keep the ones you want. You can change this later.</span>
                </div>
                <ul className="tm-l" aria-label="Your team">
                  {cards.map((id, i) => { const a = OB_AGENTS[id], inn = inTeam.includes(id), isOpen = openT === id; return (
                    <li key={id} className={"tm-r" + (inn ? "" : " excl") + (isOpen ? " open" : "")} style={{ "--i": i }}>
                      <div className="tm-row">
                        <span className="tm-em" aria-hidden="true"><AgentMark color={a.color} size={22} /></span>
                        <span className="tm-x"><b>{a.name}</b><span className="tm-job">{a.job}</span><span className="tm-run"><Clock size={12} aria-hidden="true" />{a.when.replace(/\.$/, "")}</span></span>
                        <button className="btn-ter tm-how" aria-expanded={isOpen} aria-controls={"tm-d-" + id} onClick={() => setOpenT(isOpen ? null : id)}>{isOpen ? "Hide" : "How it works"}<ChevronDown size={14} className={isOpen ? "up" : ""} /></button>
                        <span className="tm-sw">{obSw(inn, (inn ? "Remove " : "Include ") + a.name, () => setAg(id, { in: !inn }))}</span>
                      </div>
                      {isOpen && (
                        <div className="tm-d" id={"tm-d-" + id}>
                          <div><span className="tm-dl">What I do</span><ol>{a.steps.map((x) => <li key={x}>{x}</li>)}</ol></div>
                          <div><span className="tm-dl">What I use</span><span>{a.sources.join(", ")}</span></div>
                          <div><span className="tm-dl">Never touches</span><span>{OB_NEVER}</span></div>
                        </div>
                      )}
                    </li>
                  ); })}
                  {more.length > 0 && (
                    <li className={"tm-r tm-addr" + (adding ? " open" : "")}>
                      <button className="tm-addh" aria-expanded={adding} onClick={() => setAdding(!adding)}><span className="tm-em add" aria-hidden="true"><Plus size={14} /></span>Add another agent<ChevronDown size={14} className={adding ? "up" : ""} aria-hidden="true" /></button>
                      {adding && <ul className="tm-more">{more.map((id) => { const a = OB_AGENTS[id]; return <li key={id}><span className="tm-em" aria-hidden="true"><AgentMark color={a.color} size={20} /></span><span className="tm-x"><b>{a.name}</b><span className="tm-job">{a.job}</span></span><button className="btn" onClick={() => add(id)}><Plus size={14} />Add</button></li>; })}</ul>}
                    </li>
                  )}
                </ul>
                <p className="tm-f"><b>{inTeam.length} of {cards.length}</b> agents included. Nothing is sent, posted or changed without your approval.</p>
              </>
            );
          })()}
          <div className="cmsg-acts" ref={acted.current ? askRef : null}><button className="btn primary" disabled={!obTeamIds(P, st).length} onClick={() => set((s) => { const ids = obTeamIds(P, s); return { ...s, stage: "C", sel: ids[0] || null }; })}>Set up my team</button><button className="btn-ter" onClick={onSkip}>Set up later</button></div>
        </div>
      </div>
    );
  };
  return (
    <div className="hub onb">
      <div className="onb-hd">
        <span className="onb-team" aria-hidden="true"><AgentEmblem size={36} animate={false} /></span>
        <h1 ref={h1} tabIndex={-1}>Set up your agents</h1>
      </div>
      <div className="onb-thread" aria-live="off">
        {visible.map(msg)}
        {typing && <div className="cmsg agent onb-m" aria-hidden="true">{av}<p className="onb-dots"><i /><i /><i /></p></div>}
        <div ref={endRef} />
      </div>
      {!(last && last.k === "done") && <div className="onb-foot"><button className="btn-ter" onClick={onSkip}>Set up later</button></div>}
    </div>
  );
}
/* B: meet your team */
function ObMeet({ P, st, set, setAg, go, h1 }) {
  const cards = [...new Set([...obBase(P, st), ...st.added])], team = obTeamIds(P, st), more = obMoreIds(P, st).filter((id) => !cards.includes(id));
  const [open, setOpen] = useState(null), [adding, setAdding] = useState(false);
  const add = (id) => set((s) => ({ ...s, added: s.added.includes(id) ? s.added : [...s.added, id], team: { ...s.team, [id]: { ...obAg(s, id), in: true } } }));
  return (
    <div className="hub onb">
      <div className="onb-hd">
        <span className="onb-team" aria-hidden="true"><AgentEmblem size={36} animate={false} /></span>
        <h1 ref={h1} tabIndex={-1}>Meet your team</h1>
        <p>These agents fit the way you work. Open one to see how it works, and keep the ones you want. You can change this later.</p>
      </div>
      <div className="onb-grid">
        {cards.map((id) => {
          const a = OB_AGENTS[id], inn = team.includes(id), isOpen = open === id;
          return (
            <article key={id} className={"fc fc2 onb-card" + (inn ? "" : " excl")} aria-label={a.name}>
              <div className="onb-card-h"><AgentMark color={a.color} size={32} /><span className="onb-card-t"><b>{a.name}</b><span>{a.job}</span></span></div>
              <dl className="onb-dl"><div><dt>When it runs</dt><dd>{a.when}</dd></div><div><dt>Never touches</dt><dd>{OB_NEVER}</dd></div></dl>
              {isOpen && (
                <div className="onb-more" id={"onbm-" + id}>
                  <h3>What I do</h3><ol>{a.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                  <h3>What I use</h3><p>{a.sources.join(", ")}</p>
                  <h3>When I can't finish</h3><p>{OB_STUCK}</p>
                </div>
              )}
              <div className="onb-card-f">
                <button className="btn-ter" aria-expanded={isOpen} aria-controls={"onbm-" + id} onClick={() => setOpen(isOpen ? null : id)}>{isOpen ? "Show less" : "How it works"}</button>
                <button className={"btn" + (inn ? "" : " neutral")} aria-pressed={inn} aria-label={(inn ? "Remove " : "Include ") + a.name} onClick={() => setAg(id, { in: !inn })}>{inn ? <><Check size={16} />Included</> : <><Plus size={16} />Include</>}</button>
              </div>
            </article>
          );
        })}
      </div>
      <div className={"onb-ghost" + (adding ? " open" : "")}>
        <button className="onb-ghost-h" aria-expanded={adding} onClick={() => setAdding(!adding)}><Plus size={16} />Add another agent</button>
        {adding && (
          <ul className="onb-addl">
            {more.length ? more.map((id) => { const a = OB_AGENTS[id]; return <li key={id}><AgentMark color={a.color} size={24} /><span className="onb-al-t"><b>{a.name}</b><span>{a.job}</span></span><button className="btn" onClick={() => add(id)}>Add</button></li>; }) : <li className="onb-none">Every agent for this role is already on your team.</li>}
          </ul>
        )}
      </div>
      <div className="onb-foot">
        <button className="btn primary" onClick={() => set((s) => { const ids = obTeamIds(P, s); return { ...s, stage: "C", sel: ids.find((id) => ["conn", "level"].includes(obStatus(s, id))) || ids[0] || null }; })}>Set up my team</button>
        <button className="btn-ter" onClick={() => go("A")}><ArrowLeft size={16} />Back</button>
      </div>
    </div>
  );
}
/* the left pane of C and D: a summary row, then groups with a pill and a count */
function ObGroup({ tone, label, n, children }) {
  return <div className="onb-g"><div className="onb-gh"><span className={"pl-pill " + tone}><i />{label}</span><span className="pl-count"><b>{n}</b></span></div>{children}</div>;
}
function ObRow({ on, color, title, tag, tone, line, meta, onClick }) {
  return (
    <button className={"onb-row" + (on ? " on" : "")} aria-current={on ? "true" : undefined} onClick={onClick}>
      <AgentMark color={color} size={24} />
      <span className="onb-row-b">
        <span className="onb-row-t"><b>{title}</b>{tag && <span className={"pl-pill " + tone}>{tag}</span>}</span>
        <span className="onb-row-j">{line}</span>
        {meta && <span className="onb-row-s">{meta}</span>}
      </span>
    </button>
  );
}
/* C: set up your team. A plain list of the agents to configure, and one agent at a time in a single column */
function ObSetup({ P, role, st, set, setAg, go, h1, say, onFinish }) {
  const ids = obTeamIds(P, st), more = obMoreIds(P, st);
  const sel = ids.includes(st.sel) ? st.sel : ids[0];
  const a = sel ? OB_AGENTS[sel] : null, t = sel ? obAg(st, sel) : null;
  const lv = t ? OB_LEVELS.find((l) => l.k === t.level) : null, prev = sel ? obPreview(st, sel, role) : [];
  const save = () => { set((x) => { const team = { ...x.team }; ids.forEach((id) => { team[id] = { ...obAg(x, id), on: true, levelSet: true }; }); return { ...x, team }; }); onFinish(); }; /* the agents on your team start when you save, and you land on Home */
  const [allPrev, setAllPrev] = useState(false), [adding, setAdding] = useState(false);
  const paneRef = useRef(null);
  const pick = (id) => { set((x) => ({ ...x, sel: id })); if (paneRef.current) paneRef.current.scrollTop = 0; };
  const useDemo = () => { set((x) => ({ ...x, demo: true })); say("Demo data is on for the whole team."); };
  const connect = (k) => { set((x) => ({ ...x, conns: { ...x.conns, [k]: "connected" } })); say(P.conns[k][0] + " is connected for the whole team."); };
  const addAgent = (id) => { set((x) => ({ ...x, added: x.added.includes(id) ? x.added : [...x.added, id], team: { ...x.team, [id]: { ...obAg(x, id), in: true } }, sel: id })); setAdding(false); };
  const connLabel = (k) => (st.conns[k] === "air" ? "Already in Air" : st.conns[k] === "connected" ? "Connected" : st.demo ? "Demo data" : null);
  const brief = a ? ["When ", { k: "trig" }, ", I will " + a.act + ". I'll use ", { k: "src" }, ". If something is missing, I'll ", { k: "miss" }, ". If I can't finish, I'll tell you why and what you need to do."] : [];
  const signs = a ? (a.needs || []).filter((k) => P.conns[k] && P.conns[k][1] === "sign") : [], inboxes = Object.keys(P.conns).filter((k) => P.conns[k][1] === "inbox"), data = Object.keys(P.conns).filter((k) => P.conns[k][1] === "data");
  const connRow = (k) => { const c = P.conns[k], lab = connLabel(k); return (
    <div key={k} className="onb-conn">
      <span className="onb-ci" aria-hidden="true">{c[1] === "inbox" ? <MessageSquare size={16} /> : c[1] === "data" ? <FileText size={16} /> : <Lock size={16} />}</span>
      <span className="onb-cn"><b>{c[0]}</b><span>{c[1] === "sign" ? "Sign-in" : c[1] === "inbox" ? "Inbox" : "Data"} · shared with the team</span></span>
      {lab ? <span className="ext-st"><i />{lab}</span> : <button className="btn" onClick={() => connect(k)}>{c[3] || "Connect"}</button>}
    </div>
  ); };
  const card = (icon, title, sub, body, id) => (
    <section className="onb-sc" aria-labelledby={id}>
      <div className="onb-sc-h"><span className="onb-sc-ic" aria-hidden="true">{icon}</span><span className="onb-sc-t"><h3 id={id}>{title}</h3>{sub && <span>{sub}</span>}</span></div>
      <div className="onb-sc-b">{body}</div>
    </section>
  );
  return (
    <div className="onb-c2">
      <div className="onb-top">
        <span className="onb-top-em" aria-hidden="true"><AgentEmblem size={20} animate={false} /></span>
        <h1 ref={h1} tabIndex={-1}>Set up your team</h1>
        <span className="grow" />
        <button className="btn primary" disabled={!ids.length} onClick={save}>Save and see my team work</button>
      </div>
      <div className="onb-split">
        <aside className="onb-list" aria-label="Agents to set up">
          <h2 className="onb-list-h">Your team</h2>
          <ul>
            {ids.map((id) => { const ra = OB_AGENTS[id]; return (
              <li key={id}><button className={"onb-li" + (id === sel ? " on" : "")} aria-current={id === sel ? "true" : undefined} onClick={() => pick(id)}>
                <AgentMark color={obColor(st, id)} size={24} /><span className="onb-li-t"><b>{obName(st, id)}</b><span>{ra.job}</span></span>
              </button></li>
            ); })}
          </ul>
          {ids.length === 0 && <p className="onb-empty">No agents on your team yet.</p>}
          {more.length > 0 && (
            <div className="onb-more2">
              <button className="btn-ter" aria-expanded={adding} onClick={() => setAdding(!adding)}><Plus size={14} />Add another agent</button>
              {adding && <ul>{more.map((id) => { const ra = OB_AGENTS[id]; return <li key={id} className="onb-addrow"><AgentMark color={ra.color} size={20} /><span className="onb-li-t"><b>{ra.name}</b><span>{ra.job}</span></span><button className="btn" aria-label={"Add " + ra.name} onClick={() => addAgent(id)}>Add</button></li>; })}</ul>}
            </div>
          )}
          {role === "manager" && (
            <div className="onb-teamdef">
              <span><b>Team default</b><span>Require approval for anything that sends, posts or changes data.</span></span>
              {obSw(st.defaults, "Require approval for anything that sends, posts or changes data", (v) => { set((x) => ({ ...x, defaults: v })); say(v ? "Approval is required for anything that sends, posts or changes data." : "Team default off."); })}
            </div>
          )}
        </aside>
        <section className="onb-pane" aria-label={a ? a.name : "No agent selected"}>
          {!a ? <div className="empty"><b>Pick an agent on the left.</b><span>Or add one to your team.</span></div> : (
            <>
              <div className="onb-ph">
                <span className="onb-ph-em"><AgentMark color={obColor(st, sel)} size={28} /></span>
                <span className="onb-ph-t"><b>{obName(st, sel)}</b><span>{a.job}</span></span>
                <span className="grow" />
                <button className="btn-ter" onClick={() => setAg(sel, { in: false, on: false })}>Remove</button>
              </div>
              <div className="onb-pb" ref={paneRef}>
                <div className="onb-pin">
                  {card(<Pencil size={18} />, "Personalization", "Give your agent a name and a color, so you can spot its work.", (
                    <PersonalCard name={(t.name || "")} placeholder={a.name} onName={(v) => setAg(sel, { name: v })} color={obColor(st, sel)} onColor={(col) => { setAg(sel, { color: col }); say(obName(st, sel) + ": emblem color changed."); }} />
                  ), "onb-h-me")}
                  {card(<ClipboardCheck size={18} />, "How I will work", null, (
                    <>
                      <p className="onb-brief">
                        {brief.map((seg, i) => (typeof seg === "string" ? <React.Fragment key={i}>{seg}</React.Fragment> : (
                          <select key={i} className="onb-pick" aria-label={seg.k === "trig" ? "When I start" : seg.k === "src" ? "What I use" : "What I do if something is missing"} value={t.ch[seg.k] || 0} onChange={(e) => { setAg(sel, (x) => ({ ch: { ...x.ch, [seg.k]: +e.target.value } })); say("Preview updated."); }}>
                            {a[seg.k].map((o, j) => <option key={o} value={j}>{o}</option>)}
                          </select>
                        )))}
                        {" "}{t.level === "auto" ? "I act on my own only when every condition you set is met, and I still ask you first for anything you marked." : "I'll never send, post or change a record without your approval."}
                      </p>
                      <label className="onb-field"><span>Anything else I should know?</span><textarea className="ag-ta" rows={3} value={t.note} onChange={(e) => setAg(sel, { note: e.target.value })} placeholder="For example: skip claims for the sleep lab until next week." /></label>
                    </>
                  ), "onb-h-how")}
                  {card(<Gauge size={18} />, "What happens next", "How much should I do on my own?", (
                    <>
                      <LevelCard color={obColor(st, sel)} level={t.level} onLevel={(k) => { setAg(sel, { level: k, levelSet: true }); const L = OB_LEVELS.find((x) => x.k === k); say(a.name + ": Level " + L.n + ", " + L.l + ". The lists and the preview are updated."); }}
                        extraYou={role === "manager" && st.defaults ? "You approve anything that sends, posts or changes data. This is a team default." : ""} />
                    </>
                  ), "onb-h-next")}
                  {card(<ShieldCheck size={18} />, "Permissions", OB_PERM_ITEMS.filter(([k]) => t.ask[k]).length + " of " + OB_PERM_ITEMS.length + " steps need your approval", (
                    <PermList items={OB_PERM_ITEMS} value={t.ask} onToggle={(k) => { setAg(sel, (x) => ({ ask: { ...x.ask, [k]: !x.ask[k] } })); say("Preview updated."); }} />
                  ), "onb-h-perm")}
                  {card(<Plug size={18} />, "Where I work", "Shared with the whole team. Connect once and every agent can use it.", (
                    <>
                      {data.map(connRow)}{signs.map(connRow)}{inboxes.map(connRow)}
                      {!st.demo && (signs.length > 0 || data.some((k) => st.conns[k] === "none")) && <button className="btn-ter" onClick={useDemo}>{signs.length ? "Use demo sign-ins for all" : "Use demo data for all"}</button>}
                      <p className="onb-small">Prototype: do not enter real sign-ins. Nothing typed here is saved or sent. Connecting is never required to save.</p>
                    </>
                  ), "onb-h-where")}
                  {card(<Clock size={18} />, "When I run", OB_RUN(a)[t.run || 0], (
                    <div className="cf-opts" role="radiogroup" aria-label="When I run">
                      {OB_RUN(a).map((o, k) => <label key={k} className="cf-o"><input type="radio" name={"run-" + sel} checked={(t.run || 0) === k} onChange={() => setAg(sel, { run: k })} /><span>{o}</span></label>)}
                    </div>
                  ), "onb-h-run")}
                  {card(<Bell size={18} />, "How I tell you", notifySum(t.notify), (
                    <>
                      <div className="cf-opts" role="radiogroup" aria-label="When I tell you">
                        {[["ready", "When results are ready for review"], ["daily", "Once a day, in a summary"], ["never", "Never"]].map(([k, l]) => <label key={k} className="cf-o"><input type="radio" name={"nt-" + sel} checked={t.notify.when === k} onChange={() => setAg(sel, (x) => ({ notify: { ...x.notify, when: k } }))} /><span>{l}</span></label>)}
                      </div>
                      <div className="cf-cks">
                        <label className="cf-o"><Cb label="In the app" checked={t.notify.app} onChange={() => setAg(sel, (x) => ({ notify: { ...x.notify, app: !x.notify.app } }))} /><span>In the app</span></label>
                        <label className="cf-o"><Cb label="In Slack" checked={t.notify.slack} onChange={() => setAg(sel, (x) => ({ notify: { ...x.notify, slack: !x.notify.slack } }))} /><span>In Slack</span></label>
                      </div>
                    </>
                  ), "onb-h-tell")}
                  {card(<Users size={18} />, "Auto-assign", t.auto.on ? "On: " + ["all new work like this", "only Medicare and Medicare Advantage", "only commercial payers"][t.auto.scope].replace(/^./, (x) => x.toLowerCase()) : "Off", (
                    <div className="cf-auto">
                      <select className="cf-sel" aria-label="Which work to assign" value={t.auto.scope} onChange={(e) => setAg(sel, (x) => ({ auto: { ...x.auto, scope: +e.target.value } }))}>
                        <option value={0}>All new work like this</option><option value={1}>Only Medicare and Medicare Advantage</option><option value={2}>Only commercial payers</option>
                      </select>
                      {obSw(t.auto.on, "Assign new work to " + obName(st, sel) + " automatically", (v) => setAg(sel, (x) => ({ auto: { ...x.auto, on: v } })))}
                    </div>
                  ), "onb-h-auto")}
                  {card(<Sparkles size={18} />, "Here's how I'd handle this (" + prev.length + ")", "Three made-up items at your current setting.", (
                    <>
                      <ul className="onb-log" aria-live="polite">{prev.map((p) => <li key={p.label}><i aria-hidden="true" /><span className="onb-lg-b"><b>{p.label}</b><span className={allPrev ? "" : "clamp"}>{p.txt}</span></span><em>{p.time}</em></li>)}</ul>
                      <button className="btn-ter" onClick={() => setAllPrev(!allPrev)}>{allPrev ? "Show less" : "Show all"}</button>
                    </>
                  ), "onb-h-prev")}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
/* D: watch your team work, same layout as C */
const obPlan = (P, st) => {
  const on = obTeamIds(P, st).filter((id) => obAg(st, id).on), items = [];
  on.forEach((id, k) => {
    const a = OB_AGENTS[id], t = obAg(st, id);
    for (let i = 0; i < 3; i++) items.push({ id: id + "-d" + i, agent: id, label: a.unit + (31200 + k * 97 + i * 13), need: t.level !== "auto", time: (9 + k) + ":" + String(5 + i * 9).padStart(2, "0") + " AM" });
    items.push({ id: id + "-f", agent: id, label: a.unit + (31260 + k * 97), need: false, time: (9 + k) + ":40 AM" });
  });
  if (on.length) items.splice(2, 0, { id: on[0] + "-x", agent: on[0], label: OB_AGENTS[on[0]].unit + 31290, need: true, stuck: true, time: "9:12 AM" });
  return items;
};
const OB_D0 = { n: 0, sel: null, res: {}, appr: {}, nudgeOff: {}, rule: {} };
function ObWatch({ P, st, set, setAg, go, h1, say, onFinish }) {
  const d = st.d || OB_D0;
  const items = useMemo(() => obPlan(P, st), [st.stage, st.pick, JSON.stringify(st.added)]);
  const setD = (fn) => set((x) => ({ ...x, d: { ...(x.d || OB_D0), ...fn(x.d || OB_D0) } }));
  useEffect(() => {
    if (!items.length || d.n >= items.length) return;
    const gap = Math.max(500, Math.round(10000 / items.length));
    const tm = setInterval(() => setD((x) => { const n = Math.min(items.length, x.n + 1), it = items[n - 1]; if (it) say("New: " + it.label + " from " + OB_AGENTS[it.agent].name + (it.stuck ? ". It couldn't finish." : ".")); return { n, sel: x.sel || (items[0] && items[0].id) }; }), gap);
    return () => clearInterval(tm);
  }, [items.length, d.n]);
  const shown = items.slice(0, d.n), lvOf = (id) => obAg(st, id).level;
  const needOf = (it) => it.stuck || (lvOf(it.agent) !== "auto" && it.need), res = (it) => d.res[it.id];
  const groups = { need: shown.filter((it) => needOf(it) && !res(it)), can: shown.filter((it) => !needOf(it) && !res(it)), done: shown.filter((it) => res(it)) };
  const sel = shown.find((it) => it.id === d.sel) || shown[0];
  const sa = sel ? OB_AGENTS[sel.agent] : null, slv = sel ? OB_LEVELS.find((l) => l.k === lvOf(sel.agent)) : null;
  const ch = (k) => (sa ? obOpt(sa, obAg(st, sel.agent), k) : "");
  const approve = (it) => { setD((x) => ({ res: { ...x.res, [it.id]: "approved" }, appr: { ...x.appr, [it.agent]: (x.appr[it.agent] || 0) + 1 } })); say("Approved " + it.label + "."); };
  const sendBack = (it) => { setD((x) => ({ res: { ...x.res, [it.id]: "sent" }, appr: { ...x.appr, [it.agent]: 0 } })); say("Sent back " + it.label + "."); };
  const nudge = Object.keys(d.appr).find((aid) => d.appr[aid] >= 3 && !d.nudgeOff[aid] && lvOf(aid) !== "auto");
  const tagOf = (it) => (res(it) === "approved" ? ["Approved", "green"] : res(it) === "sent" ? ["Sent back", "grey"] : it.stuck ? ["I couldn't finish this", "amber"] : needOf(it) ? ["Needs your decision", "amber"] : ["I can finish", "blue"]);
  const header = (acts) => (
    <>
      <h1 ref={h1} tabIndex={-1} className="vh">Watch your team work</h1>
      <DsTableHeader views={<DsTabs label="Today" value="today" onChange={() => {}} tabs={[["today", "Today's work"]]} />} actions={acts} />
    </>
  );
  if (!items.length) return (
    <div className="hub ext tlpg onb-c">
      {header(<button className="btn primary" onClick={onFinish}>Go to Hub</button>)}
      <div className="onb-panes one"><div className="empty"><b>No agents are on yet, so nothing runs today.</b><span>That is fine. Nothing is sorted or prepared until you turn an agent on. You can do that any time.</span><button className="btn" onClick={() => go("C")}>Back to set up</button></div></div>
    </div>
  );
  return (
    <div className="hub ext tlpg onb-c">
      {header(<>
        {slv && <span className="pl-pill blue onb-lv" aria-label={"Level for " + sa.name}><i />Level {slv.n} · {slv.l}</span>}
        {sa && <button className="btn" onClick={() => set((x) => ({ ...x, stage: "C", sel: sel.agent }))}>Agent settings</button>}
        <button className="btn primary" onClick={onFinish}>Go to Hub</button>
      </>)}
      <p className="onb-hint">A simulation with synthetic items. Results arrive over about ten seconds.</p>
      <div className="onb-panes">
        <aside className="onb-roster" aria-label="Today's work">
          <div className="onb-sum"><span className="onb-sum-ic" aria-hidden="true"><AgentEmblem size={20} animate={false} /></span><b>Today's summary</b><span aria-live="polite">{shown.length} of {items.length} in · {groups.need.length} need your decision · {groups.can.length} I can finish · {groups.done.length} done</span></div>
          {nudge && (
            <div className="rl-tip onb-nudge" role="status">
              <span className="rl-ic" aria-hidden="true"><Zap size={16} /></span>
              <div className="rl-tx"><b>Let {OB_AGENTS[nudge].name} do these on its own?</b><span>You approved 3 {OB_AGENTS[nudge].kind} without changes. At Autopilot it finishes them when every condition you set is met, and still asks you first for anything you marked.</span></div>
              <div className="rl-act"><button className="btn primary" onClick={() => { setAg(nudge, { level: "auto", levelSet: true }); setD((x) => ({ nudgeOff: { ...x.nudgeOff, [nudge]: true } })); say(OB_AGENTS[nudge].name + " is now on Autopilot."); }}>Let it</button><button className="btn-ter" onClick={() => setD((x) => ({ nudgeOff: { ...x.nudgeOff, [nudge]: true } }))}>Not now</button></div>
            </div>
          )}
          {[["need", "Needs your decision", "amber"], ["can", "I can finish these", "blue"], ["done", "Done", "green"]].map(([k, l, tone]) => (groups[k].length ? (
            <ObGroup key={k} tone={tone} label={l} n={groups[k].length}>
              {groups[k].map((it) => { const ra = OB_AGENTS[it.agent], [tg, tt] = tagOf(it); return <ObRow key={it.id} on={sel && it.id === sel.id} color={ra.color} title={it.label} tag={tg} tone={tt} line={it.stuck ? ra.stuck[0] : "I would " + ra.act + "."} meta={ra.name + " · " + it.time} onClick={() => setD(() => ({ sel: it.id }))} />; })}
            </ObGroup>
          ) : null))}
          {!shown.length && <p className="onb-empty">Your team is starting. The first results arrive in a moment.</p>}
        </aside>
        <section className="onb-detail" aria-label={sel ? sel.label : "Waiting for results"}>
          {!sel ? <div className="empty"><b>Waiting for the first result.</b><span>It takes a few seconds.</span></div> : (
            <>
              <div className="onb-dh"><AgentMark color={sa.color} size={32} /><span className="onb-dh-t"><h2>{sel.label}</h2><span>{sa.name} · {sa.scope}</span></span></div>
              {sel.stuck && !res(sel) && <div className="onb-ban amber top"><AlertTriangle size={16} aria-hidden="true" /><span className="onb-stuck"><b>I couldn't finish this.</b><span>Why: {sa.stuck[0]}</span><span>What you need to do: {sa.stuck[1]}</span></span></div>}
              <div className="onb-cols">
                <section aria-labelledby="onb-d1">
                  <h3 id="onb-d1"><span className="onb-n">1</span>What happened</h3>
                  <ul className="onb-log">
                    <li><i aria-hidden="true" /><span className="onb-lg-b"><span>Picked up {sel.label} because {ch("trig")}.</span></span><em>{sel.time}</em></li>
                    <li><i aria-hidden="true" /><span className="onb-lg-b"><span>{sel.stuck ? "Started to " + sa.act + ", but stopped: " + sa.stuck[0].charAt(0).toLowerCase() + sa.stuck[0].slice(1) : "Used " + ch("src") + " to " + sa.act + "."}</span></span><em>{sel.time}</em></li>
                    <li><i aria-hidden="true" /><span className="onb-lg-b"><span>{sel.stuck ? "So I'll " + ch("miss") + " until it is fixed." : needOf(sel) ? "Left it for your decision." : "Ready to finish it on my own at your Autopilot setting."}</span></span><em>{sel.time}</em></li>
                  </ul>
                </section>
                <section aria-labelledby="onb-d2">
                  <h3 id="onb-d2"><span className="onb-n">2</span>What happens next</h3>
                  {res(sel) === "approved" ? <p className="onb-p">Done. I did the step and logged it. Nothing else is needed.</p>
                    : res(sel) === "sent" ? <p className="onb-p">Sent back. I will redo it and bring it back to you.</p>
                    : sel.stuck ? (
                      <>
                        <p className="onb-p">{sa.stuck[1]} Then tell me to try again.</p>
                        {!d.rule[sel.id] ? <button className="btn" onClick={() => setD((x) => ({ rule: { ...x.rule, [sel.id]: "shown" } }))}>Suggest a rule so I can finish next time</button>
                          : d.rule[sel.id] === "shown" ? (
                            <div className="rl-tip onb-rule" role="status"><span className="rl-ic" aria-hidden="true"><Zap size={16} /></span><div className="rl-tx"><b>Suggested rule</b><span>When {sa.stuck[2]}, I will {ch("miss")} and try again the next morning.</span></div><div className="rl-act"><button className="btn primary" onClick={() => { setD((x) => ({ rule: { ...x.rule, [sel.id]: "saved" } })); say("Rule saved."); }}>Use this rule</button><button className="btn-ter" onClick={() => setD((x) => ({ rule: { ...x.rule, [sel.id]: "no" } }))}>Not now</button></div></div>
                          ) : d.rule[sel.id] === "saved" ? <p className="cp-done"><CircleCheck size={16} />Rule saved. Next time I will handle this on my own.</p> : <p className="onb-p">No rule for now.</p>}
                        <div className="onb-acts"><button className="btn primary" onClick={() => { setD((x) => ({ res: { ...x.res, [sel.id]: "approved" } })); say("Marked as handled."); }}>I fixed it, try again</button></div>
                      </>
                    ) : needOf(sel) ? (
                      <>
                        <p className="onb-p">{lvOf(sel.agent) === "assist" ? "I prepared it and explained it. Do the step, then confirm." : "Approve it and I will do the step. Send it back and I will redo it."}</p>
                        <div className="onb-acts"><button className="btn primary" onClick={() => approve(sel)}>{lvOf(sel.agent) === "assist" ? "Confirm" : "Approve"}</button><button className="btn" onClick={() => sendBack(sel)}>Send back</button></div>
                      </>
                    ) : (
                      <>
                        <p className="onb-p">I can finish this on my own. Every condition you set is met.</p>
                        <div className="onb-acts"><button className="btn primary" onClick={() => { setD((x) => ({ res: { ...x.res, [sel.id]: "approved" } })); say("Finished " + sel.label + "."); }}>Let it finish</button><button className="btn" onClick={() => sendBack(sel)}>Hold it for me</button></div>
                      </>
                    )}
                </section>
              </div>
              <div className="onb-ctx">
                <h3 className="onb-ch">Supporting context</h3>
                <div className="onb-cols">
                  <section aria-labelledby="onb-d3"><h4 id="onb-d3">What I used</h4><div className="onb-chips">{sa.sources.map((x) => <span key={x} className="chip">{x}</span>)}</div><p className="onb-small">Synthetic item. Nothing was sent, posted or changed.</p></section>
                  <section aria-labelledby="onb-d4"><h4 id="onb-d4">What was done</h4>
                    <ul className="onb-log">
                      <li><i aria-hidden="true" /><span className="onb-lg-b"><span>{sa.name} prepared the work.</span></span><em>{sel.time}</em></li>
                      {res(sel) && <li><i aria-hidden="true" /><span className="onb-lg-b"><span>{res(sel) === "approved" ? "You approved it. The step is done." : "You sent it back."}</span></span><em>Just now</em></li>}
                    </ul>
                  </section>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
function Onboarding({ role, st, set, onSkip, onFinish }) {
  const P = OB_PERSONAS[role] || OB_PERSONAS.biller;
  const [msg, setMsg] = useState("");
  const say = (m) => { setMsg(""); setTimeout(() => setMsg(m), 30); };
  const h1 = useRef(null);
  useEffect(() => { const tm = setTimeout(() => h1.current && h1.current.focus(), 40); return () => clearTimeout(tm); }, [st.stage, role]);
  const go = (stage) => set((s) => ({ ...s, stage }));
  const setAg = (id, patch) => set((s) => { const cur = obAg(s, id); return { ...s, team: { ...s.team, [id]: { ...cur, ...(typeof patch === "function" ? patch(cur) : patch) } } }; });
  const props = { P, role, st, set, setAg, go, h1, say };
  return (
    <>
      {st.stage === "L" && <ObLanding {...props} onSkip={onSkip} />}
      {st.stage === "A" && <ObHello {...props} onSkip={onSkip} />}
      {st.stage === "B" && <ObMeet {...props} />}
      {st.stage === "C" && <ObSetup {...props} onFinish={onFinish} />}
      {st.stage === "D" && <ObWatch {...props} onFinish={onFinish} />}
      <div className="vh" role="status" aria-live="polite">{msg}</div>
    </>
  );
}
/* Home: the person's start page. Before setup it offers the agents; after, it points to the Hub */
function AppHome({ role, setUp, onStart, onHub }) {
  const P = OB_PERSONAS[role] || OB_PERSONAS.biller;
  return (
    <div className="hub fleet-home h3 app-home">
      <div className="hub-top"><h1>Good morning, {P.name}.</h1></div>
      {setUp ? (
        <div className="rl-tip onb-eh" role="region" aria-label="Your agents">
          <span className="rl-ic onb-rl-em" aria-hidden="true"><AgentEmblem size={18} animate={false} /></span>
          <div className="rl-tx"><b>Your agents are working</b><span>See what they finished and what needs your review in the Hub.</span></div>
          <div className="rl-act"><button className="btn primary" onClick={onHub}>Open Hub</button></div>
        </div>
      ) : (
        <div className="rl-tip onb-eh" role="region" aria-label="Set up your agents">
          <span className="rl-ic onb-rl-em" aria-hidden="true"><AgentEmblem size={18} animate={false} /></span>
          <div className="rl-tx"><b>Set up your agents</b><span>A short introduction to the team that sorts your day, finishes what it can and brings you the rest.</span></div>
          <div className="rl-act"><button className="btn primary" onClick={onStart}>Set up your agents</button></div>
        </div>
      )}
      <div className="fc fc2 onb-ehcard"><div className="empty"><b>Your tasks and inbox</b><span>Tasks and Inbox are not part of this prototype.</span></div></div>
    </div>
  );
}
/* The home after "Set up later": no agents yet */
function ObEmptyHome({ role, onStart }) {
  const P = OB_PERSONAS[role] || OB_PERSONAS.biller;
  return (
    <div className="hub fleet-home h3">
      <div className="rl-tip onb-eh" role="region" aria-label="Set up your agents">
        <span className="rl-ic onb-rl-em" aria-hidden="true"><AgentEmblem size={18} animate={false} /></span>
        <div className="rl-tx"><b>Set up your agents</b><span>A short introduction to the team that sorts your day, finishes what it can and brings you the rest.</span></div>
        <div className="rl-act"><button className="btn primary" onClick={onStart}>Set up your agents</button></div>
      </div>
      <div className="h3-agh"><div className="dt-title"><h2>Top agents</h2></div></div>
      <div className="fc fc2 onb-ehcard">
        <div className="empty"><AgentEmblem size={32} animate={false} /><b>No agents yet, {P.name}.</b><span>Your work comes to you the usual way. Once your team is set up, each agent shows here with what it finished and what needs you.</span><button className="btn" onClick={onStart}>Set up your agents</button></div>
      </div>
    </div>
  );
}

/* The Agents column, opened from the top bar: what each agent is doing, and its recent activity */
const dockAgo = (t) => { if (!t.t) return t.note || ""; const m = Math.max(0, Math.round((Date.now() - t.t) / 60000)); return m < 1 ? "now" : m < 60 ? m + "m" : m < 1440 ? Math.round(m / 60) + "h" : Math.round(m / 1440) + "d"; };
const DOCK_STATE = { needs: "Needs your review", reviewed: "Checked by the Watchdog", working: "Working on it", queued: "Waiting for its turn", done: "Done" };
/* A suggested agent, as a card at the top of the Agents column: ask first, then show it working */
function DockOffer({ offer, progress, onBuild, onLater, onView, inDetail }) {
  if (offer.stage === "done") {
    const { total, ready } = progress, all = total > 0 && ready >= total;
    return (
      <section className="dk-offer done" role="region" aria-label={offer.name + " is set up"} aria-live="polite">
        <div className="dk-of-h"><span className="dk-of-em" aria-hidden="true"><AgentEmblem size={16} animate={!all} /></span><span className="dk-of-k">{inDetail ? "Just set up" : "New agent"}</span><button className="ibtn" aria-label="Dismiss" onClick={onLater}><X size={14} /></button></div>
        <b className="dk-of-t">{inDetail ? "Set up and working" : offer.name + " is set up and working"}</b>
        <p>{total > 0 ? "It started on " + total + " Full Denials that nobody owns yet. " : "It is watching for new Full Denials. "}Every result comes to you for review, and nothing is sent without your approval.</p>
        <ul className="dk-of-ck">
          <li><Check size={14} />Instructions saved</li>
          <li><Check size={14} />{offer.docs} context documents added</li>
          {total > 0 && <li><Check size={14} />Started on {total} Full Denials</li>}
        </ul>
        {total > 0 && (
          <div className="dk-of-pg">
            <div className="fc-bar" role="progressbar" aria-label="Results ready for review" aria-valuemin={0} aria-valuemax={total} aria-valuenow={ready}><i style={{ width: (ready / total) * 100 + "%" }} /></div>
            <span>{all ? "All " + total + " results are ready for review" : ready + " of " + total + " ready for review"}</span>
          </div>
        )}
        <div className="dk-of-a">{inDetail ? <><button className="btn primary" onClick={onLater}>Done</button><button className="btn-ter" onClick={onView}>Open agent page</button></> : <><button className="btn primary" onClick={onView}>Open agent page</button><button className="btn-ter" onClick={onLater}>Done</button></>}</div>
      </section>
    );
  }
  return (
    <section className="dk-offer" role="region" aria-label="Suggested agent">
      <div className="dk-of-h"><span className="dk-of-em" aria-hidden="true"><AgentEmblem size={16} /></span><span className="dk-of-k">Suggested agent</span><button className="ibtn" aria-label="Not now" onClick={onLater}><X size={14} /></button></div>
      <b className="dk-of-t">Build an agent for Full Denials?</b>
      <p>You solved all {offer.count} Full Denials in My Claims. An agent can do the first pass next time:</p>
      <ul className="dk-of-ck plain"><li>Fix the diagnoses</li><li>Prepare the resubmission</li><li>Send each result to you for review</li></ul>
      <div className="dk-of-a"><button className="btn primary" onClick={onBuild}>Build agent</button><button className="btn-ter" onClick={onLater}>Not now</button></div>
    </section>
  );
}
function AgentsDock({ setUp, agents, tasks, onClose, onStart, onOpenTask, onOpenHub, view: viewP, setView: setViewP, offer, offerProgress, onBuild, onOfferLater, onOfferView, onOpenAgent, onEditAgent }) {
  const [viewL, setViewL] = useState(null); /* null: the list, "all": every agent, or an agent id */
  const view = viewP !== undefined ? viewP : viewL, setView = setViewP || setViewL;
  const ref = useRef(null);
  useEffect(() => { const h = ref.current && ref.current.querySelector("h2"); if (h) h.focus(); }, [view]);
  const by = (id) => tasks.filter((t) => t.agent.id === id);
  const stat = (a) => { const l = by(a.id); return { total: l.length, done: l.filter((t) => t.grp === "done").length, review: l.filter((t) => t.grp === "needs").length, working: l.filter((t) => t.grp === "working").length, queued: l.filter((t) => t.grp === "queued").length }; };
  const totalWork = tasks.length, totalReview = tasks.filter((t) => t.grp === "needs").length;
  const pill = (a, s) => (a.paused ? ["Paused", "grey"] : s.review > 0 ? ["Needs you", "amber"] : s.working > 0 ? ["Live", "green"] : ["Idle", "grey"]);
  const recent = (l) => [...l].sort((x, y) => (y.t || 0) - (x.t || 0));
  const head = (title, back, openId) => (
    <div className="dk-h">
      {back && <button className="ibtn" aria-label="Back to agents" onClick={() => setView(null)}><ChevronLeft size={18} /></button>}
      <h2 tabIndex={-1}>{title}</h2>
      <span className="grow" />
      {openId && onOpenAgent && <button className="ibtn" aria-label="Open agent page" title="Open agent page" onClick={() => onOpenAgent(openId)}><Maximize2 size={15} /></button>}
      <button className="ibtn" aria-label="Close agents" onClick={onClose}><X size={16} /></button>
    </div>
  );
  const offerCard = offer && offer.stage !== "done" ? <DockOffer offer={offer} progress={offerProgress || { total: 0, ready: 0 }} onBuild={onBuild} onLater={onOfferLater} onView={onOfferView} /> : null;
  if (!setUp) return (
    <aside className="dk" ref={ref} aria-label="Agents">
      {head("Agents")}
      {offerCard}
      {!offerCard && <div className="dk-empty">
        <span className="dk-empty-em" aria-hidden="true"><AgentEmblem size={36} animate={false} /></span>
        <b>No agents yet</b>
        <span>Once your team is set up, you will see what each agent is working on, and what needs you.</span>
        <button className="btn primary" onClick={onStart}>Set up your agents</button>
      </div>}
    </aside>
  );
  if (view) {
    const a = view === "all" ? null : agents.find((x) => x.id === view);
    const rows = a ? recent(by(a.id)).slice(0, 14) : agents.map((x) => ({ x, s: stat(x), last: recent(by(x.id))[0] }));
    return (
      <aside className="dk" ref={ref} aria-label={a ? a.name + " recent activity" : "Recent activity"}>
        {head(a ? a.name : "Recent activity", true, a ? a.id : null)}
        {a && offer && offer.stage === "done" && offer.agentId === a.id && <DockOffer inDetail offer={offer} progress={offerProgress || { total: 0, ready: 0 }} onBuild={onBuild} onLater={onOfferLater} onView={onOfferView} />}
        <p className="dk-sum">{a ? (() => { const s = stat(a); return s.total + " tasks this week. " + s.done + " done, " + s.review + " need your review, " + s.working + " in progress."; })() : (agents.length === 1 ? "Your agent worked " : "Your " + agents.length + " agents worked ") + totalWork + " tasks this week. " + totalReview + " need your review."}</p>
        {a && (() => { const s = withSetup({ ...a }), L = OB_LEVELS.find((l) => l.k === BX_LV[s.level || "suggest"]) || OB_LEVELS[0]; const asks = PERMS.filter(([k]) => s.perms && s.perms[k]).map(([k]) => ({ send: "send", post: "post", writeoff: "write off", appeal: "appeal" })[k]); const row = (label, value) => <button className="dk-cz-r" onClick={() => onEditAgent && onEditAgent(a.id)}><span className="dk-cz-l">{label}</span><span className="dk-cz-v">{value}</span><Pencil size={13} aria-hidden="true" /></button>; return (
          <section className="dk-cz" aria-label={"Customize " + a.name}>
            <div className="dk-cz-h"><b>Customize</b>{onOpenAgent && <button className="btn" onClick={() => onOpenAgent(a.id)}>Open agent page</button>}</div>
            {row("How I will work", (s.instructions || "No instructions yet.").split("\n").filter(Boolean)[0] || "No instructions yet.")}
            {row("What happens next", "Level " + L.n + " · " + L.l + (asks.length ? ", asks first to " + asks.join(", ") : ""))}
            {row("When I run", triggersSummary(s.triggers))}
            {row("How I tell you", notifySum(s.notify))}
          </section>
        ); })()}
        <h3 className="dk-sec">Recent activity</h3>
        <ul className="dk-list">
          {a ? rows.map((t) => (
            <li key={t.id}><button className="dk-row" onClick={() => onOpenTask(t)}>
              <AgentMark color={agentColor(a)} size={28} />
              <span className="dk-row-t"><b>{t.title || t.type}</b><span>{(t.ref || t.claim.id) + " · " + DOCK_STATE[t.grp]}</span></span>
              <em>{dockAgo(t)}</em>
            </button></li>
          )) : rows.map(({ x, s, last }) => (
            <li key={x.id}><button className="dk-row" onClick={() => setView(x.id)}>
              <AgentMark color={agentColor(x)} size={28} />
              <span className="dk-row-t"><b>{x.name}</b><span>{s.done} of {s.total} tasks done</span></span>
              <em>{last ? dockAgo(last) : ""}</em>
            </button></li>
          ))}
        </ul>
        {a && <button className="btn-ter dk-more" onClick={() => (onOpenAgent ? onOpenAgent(a.id) : onOpenHub())}>Open agent page</button>}
      </aside>
    );
  }
  return (
    <aside className="dk" ref={ref} aria-label="Agents">
      {head("Agents")}
      {offerCard}
      <button className="dk-card" onClick={() => setView("all")}>
        <span className="dk-ic" aria-hidden="true"><Clock size={16} /></span>
        <span className="dk-ct"><b>Recent activity</b><span>{agents.length === 1 ? "Your agent worked" : "Your " + agents.length + " agents worked"} {totalWork} tasks this week. {totalReview} need your review.</span></span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
      <h3 className="dk-sec">Your agents</h3>
      <div className="dk-cards">
        {agents.map((a) => { const s = stat(a), [pl, tone] = pill(a, s), last = recent(by(a.id))[0]; return (
          <button key={a.id} className="dk-card" onClick={() => setView(a.id)}>
            <AgentMark color={agentColor(a)} size={28} />
            <span className="dk-ct"><b>{a.name}</b><span>{s.review} need review · {s.working} working</span><span className="dk-ct-m">{!last ? "No work yet" : !last.t ? "Last result " + dockAgo(last) : dockAgo(last) === "now" ? "Last result just now" : "Last result " + dockAgo(last) + " ago"}</span></span>
            <span className={"pl-pill " + tone}><i />{pl}</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        ); })}
      </div>
    </aside>
  );
}
const RULE_AFTER = 5; /* approvals of the same kind of result, without changes, before a rule is suggested */
/* Where the prototype starts, from the address.
   /claims: the Claims page, agents not set up and no onboarding first
   /hub: the Hub, agents already set up
   /onboarding: the onboarding landing
   / and /claims: the Claims page (the default for now) */
const START = (() => { const p = (typeof window !== "undefined" ? window.location.pathname : "/").replace(/\/+$/, "").toLowerCase(); return p.endsWith("/hub") ? "hub" : p.endsWith("/onboarding") ? "onboarding" : "claims"; })();
export default function App() {
  const [page, setPage] = useState(START === "claims" ? "claims" : "agents"); /* the address picks where the prototype starts */
  const [navOff, setNavOff] = useState(true); /* the sidebar starts collapsed to the icon rail */
  const [msg, setMsg] = useState("");
  const [agents, setAgents] = useState(SEED_AGENTS);
  const [seed] = useState(seedState);
  const [claims, setClaims] = useState(seed.claims);
  const [activity, setActivity] = useState(seed.activity);
  const [intent, setIntent] = useState(null);
  const [chats, setChats] = useState(() => [...SEED_CHATS, ...SEED_AGENTS.map(setupThread)]); /* every agent starts with its configuration thread */
  const [addOpen, setAddOpen] = useState(false); /* the Add an agent modal */
  /* demo control: view as a biller or a billing manager. ?role=manager starts as a manager, Shift+M switches, ?present or Shift+P hides the control */
  const [persona, setPersona] = useState(() => (/[?&]role=manager/.test(window.location.search) ? "manager" : /[?&]role=frontdesk/.test(window.location.search) ? "frontdesk" : "biller"));
  /* first-run onboarding: each user type keeps its own state; ?onboarding or Restart onboarding shows it */
  const [obMode, setObMode] = useState(true); /* the app always starts in the onboarding */
  const [obs, setObs] = useState(() => { const o = { biller: obFresh("biller"), manager: obFresh("manager"), frontdesk: obFresh("frontdesk") }; if (START === "hub") Object.keys(o).forEach((k) => { o[k] = { ...o[k], status: "done" }; }); return o; }); /* /hub starts with the agents set up */
  const ob = obs[persona] || obs.biller;
  const setOb = (fn) => setObs((p) => ({ ...p, [persona]: typeof fn === "function" ? fn(p[persona]) : fn }));
  const restartOb = () => { setObMode(true); setObs((p) => ({ ...p, [persona]: obFresh(persona) })); setPage("onboarding"); };
  const obSkipped = obMode && ob.status === "skipped";
  const obSetUp = !obMode || ob.status === "done"; /* the agents are set up */
  const firstRun = useRef(true);
  useEffect(() => { const first = firstRun.current; firstRun.current = false; if (first && START === "claims") return; /* /claims opens straight on Claims */ if (obs[persona] && obs[persona].status === "new") setPage("onboarding"); else setPage((pg) => (pg === "onboarding" ? "agents" : pg)); }, [persona]); /* on start, and for a user type that has not done the onboarding yet */
  const [hidePersona, setHidePersona] = useState(() => /[?&]present(=|&|$)/.test(window.location.search));
  useEffect(() => {
    const h = (e) => { const tg = e.target; if (!e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || (tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable))) return; const k = e.key.toLowerCase(); if (k === "p") setHidePersona((v) => !v); else if (k === "m") setPersona((v) => (v === "manager" ? "biller" : "manager")); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, []);
  const [mySkills, setMySkills] = useState([]); /* skills you create or upload: available to all agents */
  const [addedExt, setAddedExt] = useState([]); /* skills, connectors and plugins added from Discover */
  const availableSkills = (() => { const seen = new Set(); return [...EXT.skills.filter((k) => k.scope === "org" || k.scope === "you"), ...mySkills, ...EXT.skills.filter((k) => k.scope === "discover" && addedExt.includes(k.id))].filter((k) => !seen.has(k.id) && seen.add(k.id)); })();
  const skillsFor = (a) => [...EXT.skills.filter((k) => k.scope === "you").map((k) => ({ ...k, shared: true })), ...mySkills.map((k) => ({ ...k, shared: true })), ...EXT.skills.filter((k) => k.scope === "discover" && addedExt.includes(k.id)).map((k) => ({ ...k, shared: true })), ...EXT.skills.filter((k) => (k.scope === "org" && (k.agents || []).includes(a.id)) || (a.skills || []).includes(k.id))];
  const addSkill = (k) => { setMySkills((p) => [...p, { id: k.id, name: k.name, cat: k.cat, desc: k.desc, how: k.how, agents: "all", d: 0, scope: "you", icon: FileText }]); notify("Created " + k.name + ". It is available to all agents."); setPage("skills"); };
  const [myStep, setMyStep] = useState({}); /* My Claims: 0 = first action active, 1 = second active, 2 = done */
  const [myGone, setMyGone] = useState([]); /* My Claims: claims that are done and gone */
  const [gen, setGen] = useState({}); /* what you did with tasks that are not claims: approved, discarded or edited */
  const [focus, setFocus] = useState(null); /* the task a click in Live activity is taking you to */
  const [appr, setAppr] = useState({}); /* approvals made without changes, by agent and kind of result */
  const [autoRules, setAutoRules] = useState([]); /* rules: an agent approves one kind of result on its own */
  const [ruleOff, setRuleOff] = useState({}); /* suggestions you answered "Not now" to */
  const ruleKey = (aid, type) => aid + "|" + type;
  const ruleTipsFor = (aid) => Object.keys(appr).filter((k) => k.startsWith(aid + "|") && appr[k] >= RULE_AFTER && !ruleOff[k] && !autoRules.some((r) => ruleKey(r.agentId, r.type) === k)).map((k) => { const type = k.slice(aid.length + 1); return { type, n: appr[k], wait: claims.filter((c) => c.work && c.work.state === "ready" && c.work.agentId === aid && c.work.type === type).length }; });
  const addRule = (aid, type) => { const ag = agents.find((x) => x.id === aid); setAutoRules((p) => [...p, { agentId: aid, type }]); notify(`Rule on: ${ag ? ag.name : "The agent"} approves ${type.toLowerCase()} results on its own.`); };
  const dropRule = (aid, type) => { setAutoRules((p) => p.filter((r) => ruleKey(r.agentId, r.type) !== ruleKey(aid, type))); setRuleOff((p) => ({ ...p, [ruleKey(aid, type)]: true })); notify("Rule off. These results wait for your review again."); };
  const skipRule = (aid, type) => setRuleOff((p) => ({ ...p, [ruleKey(aid, type)]: true }));
  const [homeCard, setHomeCard] = useState(null); /* the agent card to open when you come back to Home */
  const [dockOpen, setDockOpen] = useState(false); /* the Agents column from the top bar */
  const [dockView, setDockView] = useState(null); /* what the column shows: the list, every agent, or one agent */
  const closeDock = () => { setDockOpen(false); setDockView(null); }; /* a full page takes the room, so the column folds away */
  const [agentFrom, setAgentFrom] = useState(null); /* the page an agent's page was opened from, for the breadcrumb */
  const [claimsTab, setClaimsTab] = useState("mine"); /* the Claims view to come back to */
  const prevPage = useRef(page);
  const isAgentPage = (p) => !!p && (p.startsWith("agent:") || p.startsWith("agent-edit:")) && p !== "agent:new";
  useEffect(() => { if (isAgentPage(page) && !isAgentPage(prevPage.current)) setAgentFrom(prevPage.current); prevPage.current = page; }, [page]);
  const [claimsJump, setClaimsJump] = useState(null); /* opens the Agent work view on the Claims page, filtered to one agent */
  const backToCard = (id) => { setHomeCard(id); setPage("agents"); };
  const renderAgent = (ag, o = {}) => <AgentPage key={ag.id + ":" + (o.n || 0)} embedded ruleTips={ruleTipsFor(ag.id)} rules={autoRules.filter((r) => r.agentId === ag.id)} onAddRule={(t) => addRule(ag.id, t)} onSkipRule={(t) => skipRule(ag.id, t)} onDropRule={(t) => dropRule(ag.id, t)} focus={o.focus || null} onFocused={() => {}} pa={paPre} paStep={paStep} onPaAccept={paAccept} goPA={() => setPage("prior-auth")} gen={gen} onGen={genAct} agents={agents} cat={agentCat(ag, athelasTemplates())} threads={[...chats.filter((c) => c.agentId === ag.id && c.setup), ...chats.filter((c) => c.agentId === ag.id && !c.setup)]} onBack={() => setPage("agents")} onOpenThread={(id) => setPage("chat:" + id)} onNewThread={(a) => setPage("chat:new:" + a.id)} skills={skillsFor(ag)} pickSkills={availableSkills} onManageSkills={() => goTools("skills")} agent={ag} claims={claims} activity={activity} onUpdate={(patch) => update(ag.id, patch)} onRule={(r) => setRule(ag, r)} onApprove={(ids) => review(ids, "approved")} onReview={review} onEdit={editProposal} onChat={sendChat} dir={dir} goClaims={goClaims} notify={notify} />; /* the whole agent page, inside its Home card */
  const [paOver, setPaOver] = useState({}), [paStep, setPaStep] = useState({}); /* what you did with authorizations: one record for Home, the agent and the page */
  const paPre = PA_PRE.map((r) => ({ ...r, ...(paOver[r.id] || {}) }));
  const SEED_IDS = SEED_AGENTS.map((a) => a.id);
  const dockAgents = obSetUp ? agents : agents.filter((a) => !SEED_IDS.includes(a.id)); /* before setup, only the agents you made yourself */
  const dockTasks = buildTasks(claims, activity, agents, gen || {}, paPre).filter((t) => dockAgents.some((a) => a.id === t.agent.id)); /* for the Agents column and its badge */
  const dockBadge = dockAgents.filter((a) => !a.paused && dockTasks.some((t) => t.agent.id === a.id && t.grp === "needs")).length; /* agents waiting on you */
  const paAccept = (r, i) => { const { toast, ...patch } = paOutcome(r, i); setPaOver((p) => ({ ...p, [r.id]: { ...p[r.id], ...patch } })); setPaStep((p) => ({ ...p, [r.id]: patch.grp ? 0 : (p[r.id] || 0) + 1 })); if (toast) notify(toast); };
  const genAct = (id, state, text) => setGen((p) => ({ ...p, [id]: { ...p[id], ...(state ? { state } : {}), ...(text != null ? { text } : {}) } }));
  const [offer, setOffer] = useState(null); /* the "build an agent" prompt */
  const [asked, setAsked] = useState(false); /* we ask once */
  const [builderSeed, setBuilderSeed] = useState(null);
  const onFullDenialsDone = (count) => { if (asked) return; setAsked(true); setOffer({ count }); setDockView(null); setDockOpen(true); }; /* the suggestion opens the Agents column, as a card */
  const buildFromOffer = () => {
    const o = offer, d = seedFromFullDenials(o.count, agents.map((a) => a.name)).draft;
    const a = { id: "ag" + Date.now(), name: d.name, init: initials(d.name), description: d.description, instructions: d.instructions, context: d.context, rule: { ...d.rule, on: false }, paused: false };
    const ids = claims.filter((c) => c.status === "Full Denials" && !c.assignee).map((c) => c.id); /* only Full Denials nobody owns yet */
    setAgents((p) => [...p, a]); setChats((p) => [setupThread(a), ...p]);
    if (ids.length) { const r = doAssign(claims, ids, a.id, { auto: true, agentIds: [...agentIds, a.id], now: Date.now(), reason: "Assigned when the agent was set up", owner: ME }); setClaims(r.claims); setActivity((x) => [...r.events, ...x]); }
    setOffer({ ...o, stage: "done", agentId: a.id, name: a.name, docs: a.context.length }); /* the biller stays in the work list */
    setClaimsJump({ agentId: a.id, n: Date.now() }); /* the new agent's claims are already in My Claims: open the first one */
    setDockView(a.id); setDockOpen(true); /* and the column shows the new agent, with its set-up card */
  };
  const offerTasks = offer && offer.agentId ? claims.filter((c) => c.assignee === offer.agentId && c.work) : [];
  const offerProgress = { total: offerTasks.length, ready: offerTasks.filter((c) => c.work.state === "ready").length };
  const laterOffer = () => setOffer(null);
  /* chats: a new chat appears in the menu with its first message */
  const smart = (t) => { const q = t.toLowerCase(); return /trigger|schedule|when do you run|how often/.test(q) ? "You can change when I run in the Triggers card on my page." : /instruction|only|never|always/.test(q) ? "Change my instructions in the Instructions card on my page. Type / to add a skill." : /try|test/.test(q) ? "Press Try it on 3 claims in my first message and I will show you the results." : CHAT_REPLY; };
  const reply = (id, t) => setTimeout(() => setChats((p) => p.map((c) => (c.id === id ? { ...c, msgs: [...c.msgs, { from: "agent", text: smart(t) }] } : c))), 900);
  const sendChatMsg = (chat, text) => {
    if (chat.id === "new") {
      const id = "c" + Date.now(), name = text.length > 40 ? text.slice(0, 37) + "..." : text;
      setChats((p) => [{ id, name, agentId: chat.agentId || null, msgs: [{ from: "you", text }] }, ...p]); setPage("chat:" + id); reply(id, text); return;
    }
    setChats((p) => p.map((c) => (c.id === chat.id ? { ...c, msgs: [...c.msgs, { from: "you", text }] } : c))); reply(chat.id, text);
  };
  /* "Try it on 3 claims": hand the agent a few claims nobody owns and report back in the thread */
  const tests = useRef([]);
  const threadAction = (action, chat) => {
    const a = agents.find((x) => x.id === chat.agentId);
    if (!a) return;
    if (action.id === "review") { setPage("agent:" + a.id); return; }
    if (action.id !== "try") return;
    const kind = inferName(a.instructions || "", []).replace(" Agent", "");
    const want = { Denials: ["Full Denials", "Partial Denials", "Rejections"], Posting: ["Payment Posting"], Eligibility: ["Decision Pending"], Coding: ["Rejections", "Partial Denials"], "Secondary Claims": ["Payment Posting", "Decision Pending"] }[kind];
    const free = claims.filter((c) => !c.assignee && !c.work);
    const pick = (want ? free.filter((c) => want.includes(c.status)) : []).concat(free).filter((c, i, arr) => arr.findIndex((y) => y.id === c.id) === i).slice(0, 3);
    const add = (m) => setChats((p) => p.map((c) => (c.id === chat.id ? { ...c, msgs: [...c.msgs.map((x) => (x.card && x.card.actions ? { ...x, card: { ...x.card, actions: x.card.actions.map((b) => (b.id === "try" ? { ...b, done: true } : b)) } } : x)), m] } : c)));
    if (!pick.length) { add({ from: "agent", text: "I could not find claims that nobody owns to try. Assign a few to me from Claims and I will start." }); return; }
    assign(pick.map((c) => c.id), a.id, true, "Test run from the thread");
    tests.current.push({ chatId: chat.id, ids: pick.map((c) => c.id) });
    add({ from: "agent", text: "Trying it on " + pick.length + (pick.length === 1 ? " claim" : " claims") + ": " + pick.map((c) => c.id).join(", ") + ". They are now assigned to me, and the results appear in Tasks as they finish. Nothing is sent or posted." });
  };
  useEffect(() => {
    if (!tests.current.length) return;
    tests.current = tests.current.filter((t) => {
      const done = t.ids.every((id) => { const c = claims.find((x) => x.id === id); return !c || !c.work || c.work.state === "ready"; });
      if (done) setChats((p) => p.map((c) => (c.id === t.chatId ? { ...c, msgs: [...c.msgs, { from: "agent", card: { title: "Done. " + t.ids.length + (t.ids.length === 1 ? " result is" : " results are") + " ready for review.", text: "I did not send or post anything. Open Tasks to approve, edit or reject each one.", actions: [{ id: "review", label: "Review results", primary: true }] } }] } : c)));
      return !done;
    });
  }, [claims]);
  /* an Athelas template becomes your own agent: a copy you can change */
  /* picking a template opens the creation screen filled in from it, so the biller can change anything before creating the agent */
  const addFromTemplate = (t) => {
    const a = agentFromTemplate(t, agents.map((x) => x.name));
    setBuilderSeed({
      id: Date.now(), template: t,
      reply: "This starts from the " + t.name + " template by " + t.by + ". It uses " + t.skills.length + (t.skills.length === 1 ? " skill" : " skills") + ". Change anything below, then create your agent.",
      draft: { name: a.name, description: a.description, instructions: a.instructions, context: a.context, rule: null, triggers: a.triggers, notify: a.notify, level: a.level, perms: a.perms, skills: a.skills },
    });
    setPage("agent:new");
  };
  useEffect(() => { if (page !== "agent:new") setBuilderSeed(null); }, [page]);
  const claimsRef = useRef(claims);
  claimsRef.current = claims;
  const pausedRef = useRef(new Set());
  const timer = useRef(null);
  const notify = (m) => { setMsg(typeof m === "string" ? m : "Not part of this demo"); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(""), 2800); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const [toolsTab, setToolsTab] = useState("templates");
  const [toolsKey, setToolsKey] = useState(0);
  const goTools = (tab) => { setToolsTab(tab); setToolsKey((k) => k + 1); setPage("skills"); }; /* open Tools on a given tab */
  const go = (it) => { if (it.page === "skills") goTools("templates"); else if (it.page) setPage(it.page); else notify(); };

  /* agents finish their work over time */
  useEffect(() => {
    const t = setInterval(() => {
      const r = advance(claimsRef.current, Date.now(), false, pausedRef.current);
      if (r.changed) { setClaims(r.claims); setActivity((a) => [...r.events, ...a]); }
    }, 600);
    return () => clearInterval(t);
  }, []);

  pausedRef.current = new Set(agents.filter((a) => a.paused).map((a) => a.id));
  const agentIds = agents.map((a) => a.id);
  const update = (id, patch) => setAgents((p) => p.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const assign = (ids, assigneeId, auto = false, reason) => {
    const r = doAssign(claims, ids, assigneeId, { auto, agentIds, now: Date.now(), reason, owner: ME });
    setClaims(r.claims); setActivity((a) => [...r.events, ...a]);
  };
  const setRule = (agent, rule) => {
    update(agent.id, { rule });
    if (rule.on) {
      const ids = claims.filter((c) => payerGroup(c.payer) === rule.payer && c.assignee !== agent.id).map((c) => c.id);
      if (ids.length) assign(ids, agent.id, true, `Assigned by the ${rule.payer} rule`);
      notify(ids.length ? `Assigned ${ids.length} ${rule.payer} ${ids.length === 1 ? "claim" : "claims"} to ${agent.name}` : `Auto-assign is on for ${rule.payer} claims`);
    } else notify("Auto-assign is off. Claims already assigned stay with " + agent.name);
  };
  const review = (ids, decision, opts = {}) => {
    const now = Date.now(); const evs = []; const who = opts.by || REVIEWER; const counted = {};
    const next = claims.map((c) => {
      if (!ids.includes(c.id) || !c.work || c.work.state !== "ready") return c;
      evs.push({ id: c.id + "-v-" + now, agentId: c.work.agentId, claimId: c.id, t: now, text: `${decision === "approved" ? "Approved" : "Rejected"} by ${who}.` });
      if (decision === "approved" && !opts.by && !c.work.edited) { const k = c.work.agentId + "|" + c.work.type; counted[k] = (counted[k] || 0) + 1; } /* only approvals you made without changes count toward a rule */
      return { ...c, work: { ...c.work, state: decision, reviewer: who, reviewedAt: now } };
    });
    if (!evs.length) return;
    setClaims(next); setActivity((a) => [...evs, ...a]);
    const crossed = Object.keys(counted).find((k) => (appr[k] || 0) < RULE_AFTER && (appr[k] || 0) + counted[k] >= RULE_AFTER && !autoRules.some((r) => r.agentId + "|" + r.type === k) && !ruleOff[k]);
    if (Object.keys(counted).length) setAppr((p) => { const n = { ...p }; Object.keys(counted).forEach((k) => (n[k] = (n[k] || 0) + counted[k])); return n; });
    if (opts.quiet) return;
    const n = evs.length;
    if (crossed) { const [aid, type] = crossed.split("|"), ag = agents.find((x) => x.id === aid); notify(`You approved ${RULE_AFTER} ${type.toLowerCase()} results from ${ag ? ag.name : "this agent"}. You can make it a rule in its Activity.`); return; }
    notify(`${decision === "approved" ? "Approved" : "Rejected"} ${n} ${n === 1 ? "result" : "results"}. Saved in Activity. Nothing was sent or posted.`);
  };
  useEffect(() => {
    if (!autoRules.length) return;
    const ids = claims.filter((c) => c.work && c.work.state === "ready" && autoRules.some((r) => r.agentId === c.work.agentId && r.type === c.work.type)).map((c) => c.id);
    if (ids.length) review(ids, "approved", { by: "a rule", quiet: true });
  }, [claims, autoRules]);
  const editProposal = (id, text) => {
    const c = claims.find((x) => x.id === id); if (!c || !c.work) return;
    setClaims((p) => p.map((x) => (x.id === id ? { ...x, work: { ...x.work, proposal: text, edited: true } } : x)));
    setActivity((a) => [{ id: id + "-e-" + Date.now(), agentId: c.work.agentId, claimId: id, t: Date.now(), text: `Proposal edited by ${REVIEWER}` }, ...a]);
  };
  const sendChat = (id, text) => {
    const add = (m) => setClaims((p) => p.map((c) => (c.id === id && c.work ? { ...c, work: { ...c.work, chat: [...c.work.chat, m] } } : c)));
    add({ from: "you", text, t: Date.now() });
    setTimeout(() => add({ from: "agent", text: "Got it. I will use that on my next pass and update the proposal.", t: Date.now() }), 900);
  };
  const create = (d) => {
    const a = { id: "ag" + Date.now(), name: d.name.trim(), init: initials(d.name), color: d.color || undefined, description: d.description, instructions: d.instructions, context: d.context, rule: d.rule ? { ...d.rule } : null, triggers: d.triggers, fromTemplate: d.fromTemplate, skills: d.skills || [], notify: d.notify, level: d.level, perms: d.perms, paused: false };
    setAgents((p) => [...p, a]); setPage("chat:cfg-" + a.id); /* after Create: the configuration thread, as a chat */
    setChats((p) => [setupThread(a), ...p]);
    if (d.rule && d.rule.on) {
      /* auto-assign was switched on while creating: hand over the matching claims that nobody is working and that are not yours */
      const ids = claims.filter((c) => payerGroup(c.payer) === d.rule.payer && c.assignee !== ME && !c.work).map((c) => c.id);
      if (ids.length) { const r = doAssign(claims, ids, a.id, { auto: true, agentIds: [...agentIds, a.id], now: Date.now(), reason: `Assigned by the ${d.rule.payer} rule` }); setClaims(r.claims); setActivity((x) => [...r.events, ...x]); }
      notify(ids.length ? `Created ${a.name}. It started on ${ids.length} ${d.rule.payer} ${ids.length === 1 ? "claim" : "claims"}` : `Created ${a.name}. Auto-assign is on for ${d.rule.payer} claims`);
    } else notify(`Created ${a.name}`);
  };
  const togglePause = (a) => { update(a.id, { paused: !a.paused }); notify(a.paused ? `Resumed ${a.name}` : `Paused ${a.name}. Its work waits until you resume.`); };
  const duplicateAgent = (a) => {
    const taken = agents.map((x) => x.name); let name = a.name + " copy", n = 2; while (taken.includes(name)) name = a.name + " copy " + n++;
    const s = withSetup({ ...a });
    setBuilderSeed({ id: Date.now(), copyOf: a.id, reply: "This is a copy of " + a.name + ". Change anything, then create the new agent.", draft: { name, description: s.description, instructions: s.instructions, context: [...(s.context || [])], rule: s.rule ? { ...s.rule, on: false } : null, triggers: s.triggers, notify: s.notify, level: s.level, perms: s.perms, skills: s.skills, color: a.color } });
    setPage("agent:new");
  };
  const saveEdit = (a, d) => {
    const name = (d.name || "").trim() || a.name;
    update(a.id, { name, init: initials(name), description: d.description, instructions: d.instructions, context: d.context, rule: d.rule, triggers: d.triggers, notify: d.notify, level: d.level, perms: d.perms, skills: d.skills, color: d.color || a.color });
    setPage("agent:" + a.id); notify("Saved changes to " + name + ".");
  };
  const removeAgent = (a) => {
    const n = claims.filter((c) => c.work && c.work.agentId === a.id || c.assignee === a.id).length;
    setClaims((p) => p.map((c) => (c.assignee === a.id || (c.work && c.work.agentId === a.id) ? { ...c, assignee: c.assignee === a.id ? null : c.assignee, auto: false, work: null } : c)));
    setAgents((p) => p.filter((x) => x.id !== a.id));
    setChats((p) => p.filter((c) => c.agentId !== a.id)); /* its threads go with it */
    if (page === "agent:" + a.id) setPage("agents");
    notify(`Deleted ${a.name}. ${n} ${n === 1 ? "claim is" : "claims are"} unassigned.`);
  };
  const goClaims = (assignee, claim) => { setIntent({ assignee, claim, n: Date.now() }); setPage("claims"); };
  const readyCounts = Object.fromEntries(agents.map((a) => [a.id, claims.filter((c) => c.assignee === a.id && c.work && c.work.state === "ready").length]));

  const dir = Object.fromEntries([...AGENTS, ...agents.map(toAssignee)].map((a) => [a.id, a]));
  const agent = page.startsWith("agent:") && page !== "agent:new" ? agents.find((a) => "agent:" + a.id === page) : null;
  const editAgent = page.startsWith("agent-edit:") ? agents.find((a) => "agent-edit:" + a.id === page) : null;
  const chatObj = page === "chat:new" ? { id: "new", name: "New chat", agentId: null, msgs: [] } : page.startsWith("chat:new:") ? { id: "new", name: "New thread", agentId: page.slice(9), msgs: [] } : page.startsWith("chat:") ? chats.find((c) => "chat:" + c.id === page) || null : null;
  const toHome = { l: "Agents", go: () => setPage("agents") }; /* "Agents" in the breadcrumb returns to the Hub */
  const crumb = editAgent ? [{ l: editAgent.name, go: () => setPage("agent:" + editAgent.id) }, "Edit"] : page === "onboarding" ? ["Agents"] : page === "prior-auth" ? ["Daily Operations", "Prior Authorizations"] : page === "home" ? ["Home"] : page === "agents" ? [toHome, "Hub"] : page === "skills" ? [toHome, "Tools"] : page === "documents" ? [toHome, "Documents"] : page === "chats" ? [toHome, "Threads"] : chatObj ? (chatObj.agentId && agents.find((a) => a.id === chatObj.agentId) ? [{ l: agents.find((a) => a.id === chatObj.agentId).name, go: () => backToCard(chatObj.agentId) }, chatObj.setup ? "Configuration" : chatObj.name] : [{ l: "Threads", go: () => setPage("chats") }, chatObj.name]) : page === "agent:new" ? [toHome, "New agent"] : agent ? [agentFrom === "claims" ? { l: "Claims", go: () => setPage("claims") } : agentFrom === "prior-auth" ? { l: "Prior Authorizations", go: () => setPage("prior-auth") } : toHome, agent.name] : ["Claims"];


  return (
    <div className="app">
      <style>{CSS}</style>
      <AgentGradient />
      <div className={"shell" + (navOff ? " navoff" : "")}>
        {navOff && <IconRail page={page} onGo={go} notify={notify} setup={obSetUp} convo={obMode && ob.status !== "done" && ob.q1 ? { label: "Set up your team", on: page === "onboarding" && ob.stage === "A", onOpen: () => { setOb((s) => ({ ...s, status: "new", stage: "A" })); setPage("onboarding"); } } : null} onExpand={() => setNavOff(false)} />}
      <SideNav convo={obMode && ob.status !== "done" && ob.q1 ? { label: "Set up your team", on: page === "onboarding" && ob.stage === "A", onOpen: () => { setOb((s) => ({ ...s, status: "new", stage: "A" })); setPage("onboarding"); } } : null} setup={obSetUp} demo={{ persona, onPersona: setPersona, onRestart: restartOb, hidden: hidePersona, setup: obSetUp, onSetup: (v) => { if (v) { setObMode(true); setOb((s) => ({ ...s, status: "done" })); setChats([...SEED_CHATS, ...SEED_AGENTS.map(setupThread)]); setPage("agents"); } else restartOb(); } }} page={page} onGo={go} notify={notify} agents={agents} readyCounts={readyCounts} chats={chats} onNewChat={() => setPage("chat:new")} />
        <div className="rightcol">
          <TopBar navOff={navOff} onToggleNav={() => setNavOff(!navOff)} crumb={crumb} notify={notify} dock={dockOpen} onAgents={() => { setDockOpen(!dockOpen); setDockView(null); }} agentsBadge={dockBadge} />
          <div className="rc-body">
          <main className="canvas">
            {page === "onboarding" && <Onboarding key={persona} role={persona} st={ob} set={setOb} onSkip={() => { setObMode(true); setOb((s) => ({ ...s, status: "skipped" })); setPage("home"); notify("Okay. You can set up your agents any time from Home."); }} onFinish={() => { setOb((s) => ({ ...s, status: "done" })); setChats([obThread(OB_PERSONAS[persona] || OB_PERSONAS.biller, ob)]); setPage("agents"); }} />}
            {page === "prior-auth" && <PriorAuthPage notify={notify} over={paOver} step={paStep} onAccept={paAccept} />}
            {page === "claims" && <ClaimsPage initialTab={claimsTab} onTabChange={setClaimsTab} onCreateAgent={() => { setBuilderSeed(null); setPage("agent:new"); }} agentViews={dockAgents} jump={claimsJump} activity={activity} notify={notify} claims={claims} agents={agents} assign={assign} review={review} editProposal={editProposal} sendChat={sendChat} myStep={myStep} onMyStep={(id, n) => setMyStep((p) => ({ ...p, [id]: n }))} myGone={myGone} onFullDenialsDone={onFullDenialsDone} onMyGone={(id) => setMyGone((p) => (p.includes(id) ? p : [...p, id]))} intent={intent} clearIntent={() => setIntent(null)} goAgent={(id) => setPage("agent:" + id)} />}
            {agent && <AgentPage key={agent.id} onEditAgent={() => setPage("agent-edit:" + agent.id)} onDuplicate={() => duplicateAgent(agent)} onDeleteAgent={() => removeAgent(agent)} onPause={() => togglePause(agent)} ruleTips={ruleTipsFor(agent.id)} rules={autoRules.filter((r) => r.agentId === agent.id)} onAddRule={(t) => addRule(agent.id, t)} onSkipRule={(t) => skipRule(agent.id, t)} onDropRule={(t) => dropRule(agent.id, t)} focus={focus} onFocused={() => setFocus(null)} pa={paPre} paStep={paStep} onPaAccept={paAccept} goPA={() => setPage("prior-auth")} gen={gen} onGen={genAct} agents={agents} cat={agentCat(agent, athelasTemplates())} threads={[...chats.filter((c) => c.agentId === agent.id && c.setup), ...chats.filter((c) => c.agentId === agent.id && !c.setup)]} onBack={() => setPage("agents")} onOpenThread={(id) => setPage("chat:" + id)} onNewThread={(a) => setPage("chat:new:" + a.id)} skills={skillsFor(agent)} pickSkills={availableSkills} onManageSkills={() => goTools("skills")} agent={agent} claims={claims} activity={activity} onUpdate={(patch) => update(agent.id, patch)} onRule={(r) => setRule(agent, r)} onApprove={(ids) => review(ids, "approved")} onReview={review} onEdit={editProposal} onChat={sendChat} dir={dir} goClaims={goClaims} notify={notify} />}
            {page === "home" && <AppHome role={persona} setUp={obSetUp} onStart={() => { setOb((s) => ({ ...s, status: "new" })); setPage("onboarding"); }} onHub={() => setPage("agents")} />}
            {page === "agents" && !obSetUp && <ObEmptyHome role={persona} onStart={() => { setOb((s) => ({ ...s, status: "new" })); setPage("onboarding"); }} />}
            {page === "agents" && obSetUp && <HubPage renderAgent={renderAgent} homeCard={homeCard} onHomeCardUsed={() => setHomeCard(null)} onOpenTask={(t) => { setFocus({ agentId: t.agent.id, taskId: t.id }); setPage("agent:" + t.agent.id); }} pa={paPre} gen={gen} onGen={genAct} persona={persona} myGone={myGone} onOpenClaims={() => setPage("claims")} onReview={review} onEdit={editProposal} notify={notify} agents={agents} claims={claims} activity={activity} onOpen={(a) => setPage("agent:" + a.id)} onNew={() => { setBuilderSeed(null); setPage("agent:new"); }} onShowAll={() => goTools("templates")} onPause={togglePause} onDelete={removeAgent} />}
            {page === "skills" && <SkillsPage key={"tools" + toolsKey} initialTab={toolsTab} onUseTemplate={addFromTemplate} onDescribe={() => setPage("agent:new")} agents={agents} notify={notify} mine={mySkills} added={addedExt} onAddSkill={addSkill} onAddExisting={(id) => setAddedExt((p) => (p.includes(id) ? p : [...p, id]))} />}
            {page === "documents" && <DocumentsPage agents={agents} notify={notify} />}
            {page === "chats" && <ChatsPage chats={chats} agents={agents} onOpen={(id) => setPage("chat:" + id)} onNew={() => setPage("chat:new")} />}
            {chatObj && <ChatPage key={chatObj.id} chat={chatObj} agents={agents} onSend={sendChatMsg} onBack={() => (chatObj.agentId ? backToCard(chatObj.agentId) : setPage("chats"))} onOpenAgent={() => backToCard(chatObj.agentId)} onAction={(a, c) => (a.id === "settings" ? backToCard(c.agentId) : threadAction(a, c))} />}
            {editAgent && (() => { const s = withSetup({ ...editAgent }); return <AgentBuilder key={"edit-" + editAgent.id} mode="edit" seed={{ id: "edit-" + editAgent.id, reply: "You are editing " + editAgent.name + ". Changes apply to new work, not to results already waiting for you.", draft: { name: editAgent.name, description: s.description, instructions: s.instructions, context: [...(s.context || [])], rule: s.rule, triggers: s.triggers, notify: s.notify, level: s.level, perms: s.perms, skills: s.skills, color: editAgent.color } }} agents={agents.filter((x) => x.id !== editAgent.id)} skills={availableSkills} onCreate={(d) => saveEdit(editAgent, d)} onCancel={() => setPage("agent:" + editAgent.id)} />; })()}
            {page === "agent:new" && <AgentBuilder key={builderSeed ? builderSeed.id : "blank"} seed={builderSeed} templates={athelasTemplates()} pickedId={builderSeed && builderSeed.template ? builderSeed.template.id : builderSeed ? null : "blank"} onPick={(t) => (t ? addFromTemplate(t) : setBuilderSeed(null))} agents={agents} skills={availableSkills} onBrowse={() => setAddOpen(true)} onCreate={create} onCancel={() => setPage("agents")} />}
          </main>
            {dockOpen && <AgentsDock offer={offer} offerProgress={offerProgress} onBuild={buildFromOffer} onOfferLater={laterOffer} onOfferView={() => { const id = offer.agentId; setOffer(null); closeDock(); setPage("agent:" + id); }} setUp={dockAgents.length > 0} agents={dockAgents} tasks={dockTasks} view={dockView} setView={setDockView} onClose={() => { setDockOpen(false); setDockView(null); }} onStart={() => { setOb((s) => ({ ...s, status: "new" })); setPage("onboarding"); }} onOpenHub={() => { closeDock(); setPage("agents"); }} onOpenAgent={(id) => { closeDock(); setPage("agent:" + id); }} onEditAgent={(id) => { closeDock(); setPage("agent-edit:" + id); }} onOpenTask={(t) => { closeDock(); setFocus({ agentId: t.agent.id, taskId: t.id }); setPage("agent:" + t.agent.id); }} />}
          </div>
        </div>
      </div>
      {addOpen && <AddAgentModal mode={addOpen} templates={athelasTemplates()} onAdd={(t) => { setAddOpen(false); addFromTemplate(t); }} onDescribe={() => { setAddOpen(false); setPage("agent:new"); }} onClose={() => setAddOpen(false)} />}
      {msg && !offer && <div className="toast" role="status">{msg}</div>}
    </div>
  );
}

/* ---------- Styles (all colors come from tokens in .app) ---------- */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap');
.app{
/* Design System 3.0 tokens (Theme collection), same set as the ATI demo */
--fg1:#1f1f1f;--fg2:#454545;--fg3:#737373;--fg-dis:rgba(0,0,0,.4);--fg-accent:#1132ee;--on-accent:#fff;
--bs:rgba(0,0,0,.1);--bst:rgba(0,0,0,.2);
--base:#fff;--solid2:#f5f5f5;--tonal:#f1f3fe;--d5:rgba(0,0,0,.05);--d10:rgba(0,0,0,.1);
--accent:#1132ee;--accent-h:#0d27c0;--accent-sub:rgba(17,50,238,.1);--accent-sub-h:rgba(17,50,238,.06);
--r-soft:8px;--r-semi:4px;--r-extra:12px;--r-card:16px;--r-full:100px;
/* Tokens added for this screen (sampled from the recording) */
--imp-bg:rgba(17,50,238,.2);--avatar-bg:#6068fd;--dot-peach:#ebddd3;--dot-blue:#b9c1f3;
--shadow-sticky:rgba(0,0,0,.12);--danger:#b52b2b;--danger-sub:rgba(181,43,43,.1);--info:#416bcf;--info-sub:rgba(65,107,207,.1);--info-bd:rgba(65,107,207,.4);--neutral-sub:rgba(89,89,89,.1);--success:#2a9953;--em-orange:#c27023;--em-blue:#405bf2;--em-green:#2a9953;--em-purple:#ae42b0;--orange:#c27023;--orange-sub:rgba(194,112,35,.1);--pop-shadow:rgba(0,0,0,.18);--scrim:rgba(0,0,0,.35);--success-fg:#228048;--bg1:#fafafa;--tonal:#f1f3fe;--ai-from:#f9fafe;--ai-to:#edf0ff;
--av-green:#5fb86b;--av-teal:#58c7b8;--av-orange:#f5a03a;--av-red:#e85d5f;--av-cyan:#55c7d6;--av-pink:#d16fd4;--av-purple:#7268d2;--av-blue:#5b8fe8;--av-lilac:#a99ad8;--av-indigo:#7f8bd0;--av-lime:#8fcb6a;--av-mint:#8fddd0;--toast-bg:#141414;--toast-fg:#e5e5e5;--skel:rgba(0,0,0,.07);
font-family:'Geist',system-ui,-apple-system,'Segoe UI',sans-serif;color:var(--fg1);font-size:13px;line-height:1.6;height:100vh;display:flex;flex-direction:column;background:var(--tonal);font-variant-numeric:tabular-nums;position:relative}
.app *{box-sizing:border-box}
:where(.app) button{font-family:inherit;font-size:inherit;color:inherit;cursor:pointer}
.app :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.grow{flex:1}.muted{color:var(--fg3)}

/* shell */
.shell{flex:1;display:grid;grid-template-columns:232px 1fr;min-height:0;background:var(--tonal)}
.shell.navoff{grid-template-columns:1fr}.shell.navoff .sidecol{display:none}
.sidecol{display:flex;flex-direction:column;gap:4px;padding:8px;min-height:0}
.logo{display:flex;align-items:center;height:48px;padding:0;color:var(--fg1);flex:none}
.sidescroll{flex:1;overflow:auto;min-height:0;scrollbar-width:none;-webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - 44px),transparent);mask-image:linear-gradient(to bottom,#000 calc(100% - 44px),transparent)}
.sidescroll::-webkit-scrollbar{display:none}
.sgroup{display:flex;flex-direction:column;margin-bottom:4px}
.shead{display:flex;align-items:center;gap:6px;height:30px;width:100%;padding:0 0 0 2px;border:0;background:transparent;text-align:left;font-weight:500;font-size:14px;color:var(--fg2)}
.shead:hover{color:var(--fg1)}.shead .flip{transform:rotate(180deg);margin-left:2px}
.sbody{display:flex}.sline{width:1px;background:var(--d10);margin:0 12px 6px 8px}
.slist{flex:1;display:flex;flex-direction:column;gap:2px;padding-bottom:6px;min-width:0}
.ni{display:flex;align-items:center;gap:6px;width:100%;text-align:left;background:transparent;border:0;color:var(--fg2);padding:0 8px;height:28px;border-radius:var(--r-soft);overflow:hidden;white-space:nowrap}
.ni span{overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}
.ni:hover{background:var(--d5)}.ni.on{background:var(--accent-sub);color:var(--fg-accent);font-weight:500}
.ndot{width:10px;height:10px;border-radius:50%;flex:none}.ndot.peach{background:var(--dot-peach)}.ndot.blue{background:var(--dot-blue)}
.imp{flex:none;background:var(--imp-bg);border-radius:var(--r-soft);padding:8px;display:flex;flex-direction:column;gap:2px;margin-top:4px}
.imp-t{display:flex;align-items:center;gap:8px;font-weight:500}
.imp-s{color:var(--fg2)}
.imp .link{align-self:flex-start;height:24px}
.sfoot{display:flex;align-items:center;height:36px;flex:none;gap:4px}
.avatar{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:500;background:var(--avatar-bg);color:var(--on-accent)}
.rightcol{display:flex;flex-direction:column;min-width:0;min-height:0;padding:0 8px 8px 0}
.navoff .rightcol{padding-left:0}

/* top bar */
.hdr{display:flex;align-items:center;justify-content:space-between;padding:4px 0;position:relative;height:36px;flex:none}
.hdr-l,.hdr-r{display:flex;align-items:center;gap:6px}
.hdr-l .hbtn{margin:0 0 0 -3px}
.bc{display:flex;align-items:center}.bc-cur{font-weight:500}.bc-link{color:var(--fg3)}.bc-sep{color:var(--bst);padding:0 12px}.bc-cur.pill{background:var(--d5);border-radius:var(--r-soft);padding:0 8px}
.hdr-c{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:4px;top:4px;color:var(--fg2)}
.gsearch{display:flex;align-items:center;gap:4px;justify-content:center;width:320px;background:var(--d5);border:0;border-radius:var(--r-soft);padding:3px 6px;color:var(--fg3);position:relative}
.kbd{position:absolute;right:10px;font-size:12px;color:var(--fg-dis)}
.aitab{display:flex;align-items:center;gap:6px;height:28px;padding:0 8px;border:0;background:transparent;border-radius:var(--r-soft);color:var(--fg-accent);font-weight:500}
.aitab:hover{background:var(--accent-sub-h)}
.icon{border:0;background:transparent;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:var(--fg2);padding:0}.icon:hover{background:var(--d5)}

/* canvas and claims container */
.canvas{flex:1;min-height:0;overflow:hidden;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);position:relative;display:flex;flex-direction:column}
.clpage{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}
.cl-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 12px;height:48px;flex:none}
.cl-tabs{display:flex;align-items:center;gap:8px}
.cl-tab{height:28px;padding:0 6px;border:0;border-radius:var(--r-soft);background:transparent;color:var(--fg2);white-space:nowrap}
.cl-tab:hover:not(.on){background:var(--d5)}.cl-tab.on{background:var(--accent-sub);color:var(--fg-accent)}
.cl-div{width:1px;height:28px;background:var(--bs);flex:none}
.cl-act{display:flex;align-items:center;gap:6px}
.tbtn{width:28px;height:28px;padding:4px;border:0;border-radius:var(--r-soft);background:transparent;color:var(--fg2);display:grid;place-items:center}
.tbtn:hover:not(.on){background:var(--d5)}.tbtn.on{background:var(--accent-sub);color:var(--fg-accent)}
.ibtn{width:28px;height:28px;padding:0;border:0;border-radius:var(--r-full);background:transparent;color:var(--fg2);display:grid;place-items:center}.ibtn:hover{background:var(--d5)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:28px;border:1px solid var(--bs);background:var(--base);border-radius:var(--r-full);padding:0 14px;font-weight:500;white-space:nowrap}
.btn svg{margin-right:-3px}.btn.primary{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.btn.primary:hover{background:var(--accent-h)}
.link{border:0;background:transparent;color:var(--fg-accent);font-weight:500;padding:0}.link:hover{text-decoration:underline;text-underline-offset:2px}
.link.hide{display:inline-flex;align-items:center;gap:4px;height:28px}
.cl-filter{display:flex;align-items:center;gap:8px;padding:0 12px;height:36px;margin-bottom:8px;flex:none}
.cl-err{padding:12px 12px 0;flex:none}
.banner{display:flex;align-items:center;gap:12px;min-height:40px;padding:6px 12px;background:var(--info-sub);border:1px solid var(--info);border-radius:var(--r-semi);color:var(--fg1)}
.banner svg{color:var(--info);flex:none}

/* table: Figma Data Table (header 28, rows 36, group rows 45) */
.clwrap{flex:1;min-height:0;overflow:auto;position:relative;margin:0 12px 12px;border:1px solid var(--bs);border-radius:var(--r-soft)}
.cltbl{border-collapse:separate;border-spacing:0;width:100%;min-width:max-content;font-size:13px}
.cltbl th{position:sticky;top:0;z-index:3;height:28px;padding:0 8px;background:var(--solid2);text-align:left;font-weight:400;color:var(--fg1);white-space:nowrap;border-bottom:1px solid var(--bs);border-right:1px solid var(--bs)}
.cltbl td{height:36px;padding:0 8px;border-bottom:1px solid var(--bs);background-color:var(--base);color:var(--fg2);white-space:nowrap}
.cltbl th.exp,.cltbl td.exp{width:36px;min-width:36px;padding:0 4px}
.cltbl th.sel,.cltbl td.sel{width:32px;min-width:32px;padding:0 8px}
.cltbl th.exp,.cltbl th.sel{border-right:1px solid var(--bs)}
.cltbl td.sel .cb,.cltbl th.sel .cb{margin:0 auto}
.cltbl td.exp,.cltbl td.sel{border-right:1px solid transparent}
.cltbl td.stripe{box-shadow:inset 6px 0 0 var(--d10)}
.cltbl .asg-h,.cltbl .asg-c{position:sticky;right:0;z-index:2;width:92px;min-width:92px;padding:0 8px;box-shadow:-6px 0 8px -6px var(--shadow-sticky);text-align:center}
.cltbl th.asg-h{z-index:4;border-right:0}
.cltbl td.asg-c .bar{margin:0 auto}
.clgrp td{height:44px;padding:0;background-color:var(--bg1)}
.clgrp td.asg-c{padding:0 8px}.clgrp td.exp .ibtn{margin:0 auto}
.clgin{position:sticky;left:76px;display:flex;align-items:center;gap:8px;height:44px;padding:0;width:max-content;max-width:calc(100vw - 460px)}
.clgin .ibtn svg{transition:transform .12s}.clgin .ibtn svg.rot{transform:rotate(-90deg)}
.clrow:hover td{background-image:linear-gradient(var(--d5),var(--d5))}
.clrow.picked td{background-image:linear-gradient(var(--accent-sub),var(--accent-sub))}
.clrow.skel:hover td{background-image:none}
.clempty td{height:auto;border-bottom:0}
.empty{display:flex;flex-direction:column;align-items:center;gap:4px;padding:56px 0;color:var(--fg3)}.empty b{color:var(--fg1);font-weight:500;margin-top:4px}
.bar{display:inline-block;height:14px;border-radius:7px;background:var(--skel);vertical-align:middle}

/* tags, chips, links */
.tag{--tone:var(--fg1);--ic:var(--fg2);--bg:var(--neutral-sub);display:inline-flex;align-items:center;gap:4px;line-height:16px;height:21px;padding:0 2px;border-radius:var(--r-soft);font-weight:500;color:var(--tone)}
.tag svg{color:var(--ic);flex:none}
.tag.danger{--tone:var(--danger);--ic:var(--danger);--bg:var(--danger-sub)}
.tag.info{--tone:var(--info);--ic:var(--info);--bg:var(--info-sub)}
.tag.orange{--tone:var(--orange);--ic:var(--orange);--bg:var(--orange-sub)}
.tag.filled{height:28px;padding:0 8px;background:var(--bg);color:var(--fg1)}
.chip{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border-radius:var(--r-soft);background:var(--d5);color:var(--fg1);font-weight:500;white-space:nowrap;max-width:620px;min-width:0}
.chip:not(.amt){overflow:hidden;text-overflow:ellipsis;display:inline-block;line-height:28px}
.chip.amt{background:var(--d5);flex:none;display:inline-block;position:relative;line-height:28px;white-space:pre}
.amt-n{font-weight:500;color:var(--fg1)}.amt-s,.amt-c{color:var(--fg2);font-weight:500}
.chip.amt:hover .amt-c{color:var(--fg1)}
.amt-x{display:inline-block;vertical-align:top;max-width:0;opacity:0;overflow:hidden;color:var(--fg2);font-weight:400;transition:max-width .28s ease,opacity .2s ease}
.chip.amt:hover .amt-x{max-width:96px;opacity:1}
@media (prefers-reduced-motion:reduce){.amt-x{transition:none}}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.gline{min-width:0;font-size:13px;color:var(--fg2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tag.filled,.chipset{flex:none}
.chipset{display:inline-flex}.chipset .chip+.chip{margin-left:-6px;box-shadow:0 0 0 2px var(--base)}
.plink{border:0;background:transparent;padding:0;color:var(--fg-accent);font-size:13px;cursor:pointer}.plink:hover{text-decoration:underline;text-underline-offset:2px}
.ins{display:inline-flex;align-items:center;gap:6px;line-height:16px;color:var(--fg2)}.ins svg{color:var(--success)}

/* avatars */
.av{display:inline-grid;place-items:center;border-radius:50%;border:.5px solid var(--bst);color:var(--on-accent);font-weight:500;font-size:13px;line-height:1;flex:none}
.av-green{background:var(--av-green)}.av-teal{background:var(--av-teal)}.av-orange{background:var(--av-orange)}.av-red{background:var(--av-red)}.av-cyan{background:var(--av-cyan)}.av-pink{background:var(--av-pink)}.av-purple{background:var(--av-purple)}.av-blue{background:var(--av-blue)}.av-lilac{background:var(--av-lilac)}.av-indigo{background:var(--av-indigo)}.av-lime{background:var(--av-lime)}.av-mint{background:var(--av-mint)}
.av-agent{background:var(--base);border:1px solid var(--bst);border-radius:var(--r-soft)}
.emblem{display:block;overflow:visible}
.emblem.live .petal{animation:em-glow 3.2s ease-in-out infinite;animation-delay:calc(var(--p) * -.8s)}
@keyframes em-glow{0%,100%{opacity:.4}35%{opacity:1}}
@media (prefers-reduced-motion:reduce){.emblem.live .petal{animation:none}}
.ag-id{display:flex;align-items:center;gap:16px}
.ag-emblem{width:56px;height:56px;border-radius:var(--r-extra);display:grid;place-items:center;background:var(--base);border:1px solid var(--bst)}
.stack{display:inline-flex;align-items:center}.stack .av+.av{margin-left:-20px}

/* My Claims: expandable claims, summary and a two-step suggested action path (Figma Claims, 10881:131379) */
.clwrap{container-type:inline-size}
.mytbl tr.clrow td.exp{padding:0 0 0 6px;text-align:left}.mytbl tr.clrow td.exp .ibtn{margin:0 -2px 0 4px}
.mytbl .exp .ibtn svg{transition:transform .12s}.mytbl .exp .ibtn svg.rot{transform:rotate(-90deg)}
.myctx td{padding:0;height:auto;background-color:var(--base);border-bottom:1px solid var(--bs);white-space:normal}
.mypanel{position:sticky;left:0;width:calc(100cqw - 2px);box-sizing:border-box;display:flex;gap:24px;padding:16px 16px 16px 22px;background:var(--bg1);box-shadow:inset 6px 0 0 #e5e5e5} /* the 6px stripe of the claim row continues down the expanded panel */
.mp-l{flex:1 1 0;min-width:0}.mp-r{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.mp-l h3{margin:0;font-size:13px;font-weight:500;color:var(--fg1);line-height:21px}
.mp-l p{margin:0;color:var(--fg2);line-height:21px;text-wrap:pretty}
.xlink{color:var(--fg-accent);cursor:pointer;text-decoration:underline;text-underline-offset:2px}.xlink svg{display:inline-block;margin-left:2px;vertical-align:-1px}.nw{white-space:nowrap}
.b-strong{font-weight:500;color:var(--fg1)}
.st{position:relative;display:grid;grid-template-columns:20px minmax(0,1fr);gap:8px;padding-bottom:16px}
.st:last-child{padding-bottom:0}
.st:not(:last-child)::before{content:"";position:absolute;left:9.5px;top:26px;bottom:0;width:1px;background:var(--bs)}
.st-emb{display:grid;place-items:start center;padding-top:2px}
.st-t{font-weight:500;color:var(--fg1);line-height:21px;margin-bottom:2px}
.st-card{background:var(--tonal);border:1px solid var(--bs);border-radius:8px;padding:8px 12px 12px;box-shadow:0 2px 4px rgba(0,0,0,.08)}
.st-card p{margin:0;color:#1a1a1a;line-height:21px}
.st-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-top:8px;flex-wrap:wrap}
.st-chg{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0;font-size:11px;font-weight:500;color:#1a1a1a;padding-bottom:4px}
.st-chip{display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:8px;background:rgba(89,89,89,.1);color:var(--fg1);font-size:11px;font-weight:400;border:0;line-height:18px}.st-chip s{color:var(--fg2);margin:0 4px}
button.st-more{cursor:pointer}button.st-more:hover{background:var(--d10)}
.st-acts{display:flex;align-items:center;gap:8px;flex:none}
.vbtn{width:28px;height:28px;border:0;border-radius:var(--r-soft);background:transparent;color:var(--fg2);display:grid;place-items:center;padding:0}.vbtn:hover{background:var(--d5)}.vbtn.on{background:var(--accent-sub);color:var(--fg-accent)}.vbtn.note{color:var(--fg-accent)}
.st-sep{width:1px;height:28px;background:#e6e6e6;margin:0}
.st-card.slim{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:8px 12px}
.st-slim{display:inline-flex;align-items:center;gap:6px;color:var(--fg1)}
.st-card.slim.done .st-slim svg{color:var(--success)}.st-ok{color:var(--success);font-weight:500}
.btn.off{background:var(--d10);border-color:transparent;color:var(--fg-dis);cursor:default}
.st-waiting .st-emb svg{opacity:.55}
@media (max-width:1100px){.mypanel{flex-direction:column}}


/* Inline Alert Notification, Intent=Success (Figma Claims, 10881:131379) */
.offer{position:fixed;right:30px;bottom:32px;z-index:70;width:400px;box-sizing:border-box;display:flex;align-items:flex-start;gap:12px;padding:6px 12px;background:linear-gradient(rgba(42,153,83,.1),rgba(42,153,83,.1)),#fff;border-left:4px solid var(--success);border-radius:4px;box-shadow:0 6px 16px rgba(0,0,0,.08);color:#1f1f1f;animation:offer-in .22s ease-out}
.offer-i{flex:none;margin-top:9px;display:grid;place-items:center}
.offer-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px;padding-right:12px}
.offer-c{display:flex;flex-direction:column;gap:4px;padding:6px 0}
.offer h3{margin:0;font-size:15px;font-weight:500;line-height:24px;color:#1f1f1f}
.offer p{margin:0;font-size:13px;line-height:21px;color:#1f1f1f}
.offer-ck{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;font-size:13px;line-height:21px;color:#1f1f1f}
.offer-ck li{display:flex;align-items:center;gap:8px}.offer-ck svg{color:var(--success);flex:none}
.offer-pg{height:4px;border-radius:2px;background:rgba(42,153,83,.2);overflow:hidden}
.offer-pg i{display:block;height:100%;background:var(--success);border-radius:2px;transition:width .5s ease}
.offer-st{margin-top:-4px;font-size:12px;line-height:18px;color:#1f1f1f}
.offer-b{display:flex;align-items:center;gap:12px;padding-bottom:4px}
.offer-go{height:28px;padding:0 12px;border:0;border-radius:100px;background:var(--success);color:#fff;font-size:13px;font-weight:500;cursor:pointer}.offer-go:hover{background:var(--success-fg)}
.offer-no{height:28px;padding:0;border:0;background:transparent;color:var(--success-fg);font-size:13px;font-weight:500;cursor:pointer}.offer-no:hover{text-decoration:underline;text-underline-offset:2px}
.offer-x{margin-top:7px;color:#1f1f1f}
@keyframes offer-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.offer{animation:none}}


/* My Claims is clear */
.clearwrap{display:grid;place-items:center;background:radial-gradient(46% 42% at 50% 30%,rgba(42,153,83,.09),transparent 72%),radial-gradient(60% 55% at 50% 26%,rgba(64,91,242,.06),transparent 72%)}
.clear{display:flex;flex-direction:column;align-items:center;text-align:center;padding:40px 24px;width:min(640px,100%)}
.clr-art{position:relative;width:96px;height:96px;display:grid;place-items:center;margin-bottom:20px}
.clr-badge{position:relative;z-index:2;width:72px;height:72px;border-radius:50%;background:var(--success);color:#fff;display:grid;place-items:center;box-shadow:0 0 0 8px rgba(42,153,83,.14),0 8px 24px rgba(42,153,83,.28);animation:clr-pop .5s cubic-bezier(.2,1.4,.4,1) both}
.cf{position:absolute;left:50%;top:50%;margin:-6px 0 0 -3px;border-radius:2px;opacity:0;animation:clr-burst 1.7s cubic-bezier(.15,.7,.3,1) var(--d) both}
.cf.rd{border-radius:50%}.cf0{background:var(--em-green)}.cf1{background:var(--em-blue)}.cf2{background:var(--em-purple)}.cf3{background:var(--em-orange)}
@keyframes clr-burst{0%{opacity:0;transform:translate(0,0) rotate(0) scale(.4)}10%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translate(var(--x),calc(var(--y) + 36px)) rotate(var(--r)) scale(1)}}
@keyframes clr-pop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.cf{display:none}.clr-badge{animation:none}}
.clear h2,.clr-sub,.clr-stats,.clr-chips,.clear>.btn{position:relative;z-index:3}
.clear h2{margin:0;font-size:24px;line-height:32px;font-weight:600;letter-spacing:-.01em;color:var(--fg1)}
.clr-sub{margin:8px 0 24px;max-width:420px;color:var(--fg2);line-height:21px}
.clr-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%}
.clr-stat{border:1px solid var(--bs);border-radius:var(--r-card);background:var(--base);padding:14px 16px;text-align:left}
.clr-stat span{color:var(--fg3)}.clr-stat b{display:block;margin-top:2px;font-size:22px;line-height:30px;font-weight:600;color:var(--fg1)}.clr-stat small{display:block;margin-top:2px;color:var(--fg3);font-size:12px}
.clr-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:16px 0 24px}
.clr-chip{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:var(--r-full);background:var(--d5);color:var(--fg2);font-size:12px}.clr-chip b{font-weight:600;color:var(--fg1)}


/* UI pass: group header hierarchy, group boundaries, panel spacing, action focus, quiet controls, error state, keyboard */
.gline{margin-left:4px}.gline b{font-weight:500;color:var(--fg1)}
.mytbl tr.clgrp td{position:sticky;top:28px;z-index:2}
.mytbl tr.clgrp td.asg-c{z-index:3}
.mytbl .grpgap td{height:10px;padding:0;background:var(--base);border-bottom:0}
.mytbl td.stripe{box-shadow:inset 4px 0 0 #b9c4fb}
.mytbl .exp .ibtn{scroll-margin-top:84px}
.mp-l{max-width:75ch}.mp-r{max-width:760px}
.mp-l h3{margin:0;color:#454545}.mp-l h3 + p{margin-top:2px}.mp-l p + h3{margin-top:16px}
.mp-l p{color:#5c5c5c}
.mypanel{box-shadow:inset 4px 0 0 #b9c4fb}
.mypanel:focus-visible{outline-offset:-3px}
.st-t{font-size:14px;font-weight:600}
.st-active .st-card{border-color:rgba(17,50,238,.35);box-shadow:0 2px 8px rgba(17,50,238,.14)}
.st-card.slim{box-shadow:none}
.st-active .btn.primary{height:32px;padding:0 20px;font-size:14px}
.st-active .vbtn{opacity:.5;transition:opacity .12s}
.st-active .st-card:hover .vbtn,.st-active .st-card:focus-within .vbtn,.st-active .vbtn.on{opacity:1}
.vbtn.note{color:var(--fg2)}.vbtn.note:hover{color:var(--fg-accent)}
.st-chg{font-size:12px}.st-chip{font-size:12px;min-height:22px;line-height:20px}
.st-chip.st-more{background:transparent;box-shadow:inset 0 0 0 1px var(--bst);gap:2px;padding:0 6px 0 8px}.st-chip.st-more svg{transition:transform .12s}.st-chip.st-more svg.up{transform:rotate(180deg)}
/* My Claims expanded claim: the open row and its panel share one light blue (#f6f8ff); the columns are unchanged and the action cards are white */
.mytbl tr.clrow.open td{background-color:#f6f8ff;border-bottom:1px solid #c4c4c4}
.mytbl tr.myctx td{background-color:#f6f8ff}
.mytbl .mypanel{background:#f6f8ff}
.mytbl .st-card,.mytbl .st-card.slim{background:#fff}
.mytbl .st:not(:last-child)::before{background:rgba(17,50,238,.2)}
/* agent-worked claim in My Claims */
.awp .aw-log{list-style:none;margin:2px 0 0;padding:0}
.awp .aw-log li{display:flex;gap:8px;align-items:baseline;line-height:21px;color:#5c5c5c}
.awp .aw-log li::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:#b9c4fb;transform:translateY(-1px)}
.awp .aw-log small{color:var(--fg2);font-size:12px;margin-left:auto;white-space:nowrap;padding-left:8px}
.awp .aw-find{margin-top:8px}
.awp .aw-log + h3,.awp .aw-find + h3,.awp p + h3{margin-top:16px}
.awp .aw-open{margin-top:12px}
.awp .aw-act + .aw-act{margin-top:12px;padding-top:12px;border-top:1px solid var(--bs)}
.awp .aw-act p{margin:0}.awp .aw-act .st-chg{margin-top:6px;padding-bottom:0}
.awp .st-card .cp-src{margin-top:12px}
.empty.err{color:var(--fg2)}.empty.err .err-ic{width:40px;height:40px;border-radius:50%;background:var(--danger-sub);color:var(--danger);display:grid;place-items:center}
.skip{position:absolute;left:12px;top:-48px;z-index:30;height:32px;display:inline-flex;align-items:center;padding:0 12px;border-radius:var(--r-soft);background:var(--base);color:var(--fg-accent);box-shadow:0 0 0 2px var(--accent),0 4px 12px rgba(0,0,0,.12);text-decoration:none}
.skip:focus{top:8px}

.asgb{width:28px;height:28px;padding:0;border:0;border-radius:50%;background:transparent;display:inline-grid;place-items:center;color:var(--fg2)}
.asgb.empty{border:1px solid var(--bst);background:var(--base)}.asgb:hover{box-shadow:0 0 0 2px var(--accent-sub)}.asgb.empty:hover{background:var(--d5)}

/* checkbox (Figma: 16px, 1px border, 4px radius) */
.cb{appearance:none;-webkit-appearance:none;display:block;width:16px;height:16px;margin:0;border:1px solid var(--fg3);border-radius:var(--r-semi);background:var(--base);position:relative;vertical-align:middle;cursor:pointer;flex:none}
.cb:disabled{opacity:.4;cursor:default}
.cb:checked,.cb:indeterminate{background:var(--accent);border-color:var(--accent)}
.cb:checked::after{content:"";position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid var(--on-accent);border-width:0 2px 2px 0;transform:rotate(45deg)}
.cb:indeterminate::after{content:"";position:absolute;left:3px;top:6px;width:8px;height:2px;border-radius:1px;background:var(--on-accent)}

/* bulk actions bar (Figma: dark, 12px radius, 42px) */
.bulk{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);z-index:12;display:flex;align-items:center;gap:8px;height:42px;padding:4px 8px 4px 16px;background:var(--toast-bg);color:var(--toast-fg);border:1px solid var(--info-bd);border-radius:12px;box-shadow:0 6px 24px var(--pop-shadow)}
.bulk-tab{position:absolute;left:50%;top:-22px;transform:translateX(-50%);background:var(--toast-bg);color:var(--toast-fg);border-radius:var(--r-soft) var(--r-soft) 0 0;padding:0 12px;font-size:12px;line-height:22px;white-space:nowrap}
.bulk-n{font-weight:500;white-space:nowrap}
.bulk-sep{width:1px;height:20px;background:var(--bst)}
.bulk-btn{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border:0;border-radius:var(--r-soft);background:rgba(255,255,255,.1);color:var(--toast-fg);font-weight:500;white-space:nowrap}
.bulk-btn:hover{background:rgba(255,255,255,.18)}
.bulk-x{width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:var(--toast-fg);display:grid;place-items:center;padding:0}.bulk-x:hover{background:rgba(255,255,255,.12)}

/* assign popover */
.apo{position:fixed;z-index:60;width:280px;max-height:360px;display:flex;flex-direction:column;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);box-shadow:0 8px 24px var(--pop-shadow);overflow:hidden}
.apo-s{display:flex;align-items:center;gap:6px;margin:8px;padding:0 8px;height:28px;border-radius:var(--r-soft);background:var(--d5);color:var(--fg3)}
.apo-s:focus-within{outline:2px solid var(--accent)}.apo-s input{border:0;outline:none !important;flex:1;font:inherit;background:transparent;color:var(--fg1);min-width:0}
.apo-l{overflow:auto;padding:0 0 4px}
.apo-row{display:flex;align-items:center;gap:10px;height:40px;padding:0 12px;cursor:pointer}.apo-row:hover{background:var(--d5)}
.apo-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--fg1)}
.apo-div{height:1px;background:var(--bs);margin:4px 0}
.apo-none{padding:16px;color:var(--fg3);text-align:center}

/* demo state switch (not part of the product) */
.demo{position:fixed;left:248px;bottom:16px;z-index:15;display:flex;align-items:center;gap:8px;background:var(--toast-bg);color:var(--toast-fg);border-radius:var(--r-full);padding:4px 6px 4px 12px;font-size:12px}
.demo select{height:24px;border:0;border-radius:var(--r-full);background:rgba(255,255,255,.12);color:var(--toast-fg);padding:0 8px;font:inherit}

/* agent pages */
.canvas:has(> .ag){overflow:auto}
.ag{width:100%;max-width:1240px;margin:0 auto;padding:40px 40px 64px}
.ag-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:32px}
.ag-title{font-size:28px;font-weight:600;line-height:1.2;letter-spacing:-.015em;margin:0 0 6px}
.ag-meta{display:flex;align-items:center;color:var(--fg3)}.dot-sep{width:3px;height:3px;border-radius:50%;background:var(--fg3);margin:0 8px}
.ag-right{display:flex;align-items:center;gap:6px;color:var(--fg2);height:28px}
.ag-grid{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:32px;align-items:start}
.ag-comp{border:1px solid var(--bst);border-radius:var(--r-card);padding:12px 12px 8px 16px;background:var(--base)}
.ag-comp:focus-within{border-color:var(--accent)}
.ag-comp textarea{width:100%;border:0;outline:0;resize:none;font:inherit;font-size:15px;color:var(--fg1);background:transparent;padding:4px 0}
.ag-comp textarea::placeholder{color:var(--fg3)}
.ag-comp-b{display:flex;align-items:center;margin-top:4px}
.send{width:32px;height:32px;border:0;border-radius:var(--r-soft);background:var(--accent);color:var(--on-accent);display:grid;place-items:center;padding:0}.send:hover:not(:disabled){background:var(--accent-h)}.send:disabled{background:var(--d10);color:var(--fg-dis);cursor:default}
.ag-tabs{display:flex;gap:8px;margin:0 0 12px}
.ag-list{list-style:none;margin:0;padding:0}
.ag-list li{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid var(--bs);color:var(--fg1)}
.ag-empty{display:flex;flex-direction:column;gap:4px;padding:40px 0;color:var(--fg3)}.ag-empty b{color:var(--fg1);font-weight:500}
.ag-side{border:1px solid var(--bs);border-radius:var(--r-card);background:var(--base)}
.ag-sec{padding:16px 20px;border-top:1px solid var(--bs)}.ag-sec:first-child{border-top:0}
.ag-h{display:flex;align-items:center;justify-content:space-between;min-height:28px}
.ag-h h2{font-size:14px;font-weight:500;margin:0;color:var(--fg1)}
.ag-muted{color:var(--fg3);margin:4px 0 0}
.ag-clamp{margin:6px 0 0;color:var(--fg2);white-space:pre-line;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.ag-ta{width:100%;margin-top:8px;border:1px solid var(--bst);border-radius:var(--r-soft);padding:8px;font:inherit;color:var(--fg1);resize:vertical}.ag-ta:focus{outline:2px solid var(--accent);border-color:transparent}
.ag-btns{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}.ag-btns.left{justify-content:flex-start;margin-top:20px}
.ag-rule{margin:6px 0 0;color:var(--fg2)}
.ag-rule select{font:inherit;color:var(--fg-accent);font-weight:500;border:1px solid var(--bs);border-radius:var(--r-soft);background:var(--base);height:24px;padding:0 4px}
.ag-docs{list-style:none;margin:8px 0 0;padding:0}
.ag-docs li{display:flex;align-items:center;gap:8px;min-height:32px;color:var(--fg2)}.ag-docs li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ag-docs .rm{opacity:0}.ag-docs li:hover .rm,.ag-docs .rm:focus-visible{opacity:1}
.ag-drop{margin-top:8px;background:var(--solid2);border-radius:var(--r-extra);padding:28px 16px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:var(--fg3)}
.ag-add{display:flex;gap:8px;margin-top:8px}.ag-add input{flex:1;min-width:0;height:28px;border:1px solid var(--bst);border-radius:var(--r-soft);padding:0 8px;font:inherit}.ag-add input:focus{outline:2px solid var(--accent);border-color:transparent}
.sw{width:34px;height:20px;border-radius:10px;border:0;background:var(--bst);position:relative;padding:0;flex:none}
.sw span{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--base);transition:left .15s}
.sw.on{background:var(--accent)}.sw.on span{left:16px}
.ag-new{max-width:560px;padding-top:56px}
.ag-f{display:flex;flex-direction:column;gap:6px;margin-top:20px;font-weight:500}
.ag-f input,.ag-f textarea{font:inherit;font-weight:400;color:var(--fg1);border:1px solid var(--bst);border-radius:var(--r-soft);padding:8px 10px}
.ag-f input:focus,.ag-f textarea:focus{outline:2px solid var(--accent);border-color:transparent}
@media (max-width:1100px){.ag-grid{grid-template-columns:1fr}}

/* claim ids, work labels, filter on toggle */
.idlink{border:0;background:transparent;padding:0;color:var(--fg2);font:inherit;cursor:pointer}.idlink:hover{color:var(--fg-accent);text-decoration:underline;text-underline-offset:2px}
.stcell{display:inline-flex;align-items:center;gap:8px}
.wlink{border:0;background:transparent;padding:0;display:inline-flex;cursor:pointer;margin-left:8px}
.wtag{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 6px;border-radius:var(--r-semi);font-size:12px;font-weight:500;white-space:nowrap}
.wtag.working{background:var(--neutral-sub);color:var(--fg2)}.wtag.ready{background:var(--info-sub);color:var(--info)}
.tbtn{position:relative}.tdot{position:absolute;top:3px;right:3px;width:7px;height:7px;border-radius:50%;background:var(--accent)}
.nbadge{margin-left:auto;background:var(--accent);color:var(--on-accent);border-radius:10px;padding:0 6px;font-size:12px;line-height:18px;font-weight:500}

/* assignee filter */
.fwrap{position:relative;display:inline-flex}
.fpop{position:absolute;top:32px;left:0;z-index:30;min-width:200px;max-height:320px;overflow:auto;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);box-shadow:0 8px 24px var(--pop-shadow);padding:4px 0}
.fpop.fvals{width:280px}
.fpop-i{display:block;width:100%;text-align:left;border:0;background:transparent;padding:0 12px;height:32px}.fpop-i:hover:not(:disabled){background:var(--d5)}.fpop-i:disabled{color:var(--fg-dis);cursor:default}
.fpop-h{padding:4px 12px;color:var(--fg3)}
.fchip{display:inline-flex;align-items:center;height:28px;border-radius:var(--r-soft);background:var(--d5);padding:0 4px 0 8px;gap:6px}
.fchip-k{font-weight:500}
.fchip-b{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:var(--fg-accent);height:28px;padding:0}
.fchip-x{display:grid;place-items:center;width:20px;height:20px;border:0;border-radius:50%;background:transparent;padding:0;color:var(--fg2)}.fchip-x:hover{background:var(--d10)}

/* agent card popover */
.acard{width:280px;padding:12px;gap:10px;max-height:none}
.acard-h{display:flex;align-items:center;gap:10px}.acard-h b{display:block;color:var(--fg1)}.acard-h .muted{display:block}
.acard-b{display:flex;gap:8px;flex-wrap:wrap}

/* claim panel (Claims experience only) */
/* agents hub */
.hub{width:100%;box-sizing:border-box;max-width:1240px;margin:0 auto;padding:32px 40px 56px}
.hub-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}.hub-top h1{font-size:20px;font-weight:600;margin:0}
.hub-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:24px}
.hub-stat{border:1px solid var(--bs);border-radius:var(--r-card);padding:16px 20px;display:flex;flex-direction:column}
.hub-ic{width:36px;height:36px;border-radius:50%;border:1px solid var(--bs);display:grid;place-items:center;margin-bottom:16px;color:var(--fg1);background:var(--base)}
.hub-sl{color:var(--fg3)}.hub-stat b{font-size:24px;font-weight:600;line-height:1.3;letter-spacing:-.01em}.hub-note{color:var(--fg3);font-size:12px;margin-top:2px}

/* hub: the selected card and the agent page under it */
.hc{cursor:pointer}.hc.hc-new{cursor:pointer}
.hc.sel{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.hc:not(.hc-new):hover{border-color:var(--bst)}.hc.sel:hover{border-color:var(--accent)}
.hub-hint{margin:24px 0 0;text-align:center;color:var(--fg3)}
.hub-detail{margin-top:48px}
.hub-detail .ag{max-width:none;padding:0 0 24px}

.hub-tabs{display:inline-flex;gap:4px;padding:4px;border:1px solid var(--bs);border-radius:var(--r-soft);background:var(--solid2);margin-bottom:16px}
.hub-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.hc{border:1px solid var(--bs);border-radius:var(--r-card);background:var(--base);overflow:hidden;display:flex;flex-direction:column;text-align:left}
.hc-h{display:flex;align-items:center;gap:12px;padding:16px 16px 12px}
.hc-ic{width:40px;height:40px;border-radius:50%;border:1px solid var(--bs);display:grid;place-items:center;flex:none}
.hc-t{flex:1;min-width:0;display:flex;flex-direction:column}.hc-t b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hc-t span{color:var(--fg3);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hc-st{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--fg2);white-space:nowrap}.hc-st i{width:8px;height:8px;border-radius:50%;background:var(--bst)}
.hc-st.running i{background:var(--accent)}.hc-st.draft i{background:transparent;border:1.5px solid var(--fg3)}
.hc-b{margin:0 4px 4px;background:var(--solid2);border-radius:var(--r-extra);padding:12px;display:flex;flex-direction:column;gap:10px}
.hc-r{display:flex;justify-content:space-between;color:var(--fg2)}.hc-r b{font-weight:500;color:var(--fg1)}.hc-r b.acc{color:var(--fg-accent)}
.hc-f{display:flex;align-items:center;gap:8px;margin-top:4px}
.hc-new{border:1px dashed var(--bst);background:transparent;align-items:center;justify-content:center;gap:4px;min-height:236px;cursor:pointer;color:var(--fg1)}.hc-new:hover{background:var(--d5)}.hc-new .hub-ic{margin-bottom:8px}.hc-new b{font-weight:500}
.ag-pill.paused{background:var(--neutral-sub);color:var(--fg2)}
@media (max-width:1200px){.hub-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.hub-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}


/* hub (Figma reference): six stats, status tabs, Yours and Discover, expandable agent rows */
.hub-stats{grid-template-columns:repeat(3,minmax(0,1fr))}
.hub-top h1{font-size:24px;font-weight:600}
.hub-h2{margin:32px 0 12px;font-size:16px;font-weight:600}
.hub-bar{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:8px}
.hub-ftabs{display:flex;align-items:center;gap:4px}
.seg{display:inline-flex;padding:2px;border-radius:8px;background:var(--solid2);border:1px solid var(--bs)}
.seg button{height:28px;padding:0 14px;border:0;border-radius:6px;background:transparent;color:var(--fg2)}
.seg button.on{background:var(--base);color:var(--fg-accent);box-shadow:0 0 0 1px var(--bs)}
.hx-list{display:flex;flex-direction:column}
.hx-item{border-bottom:1px solid var(--bs)}.hx-item:last-child{border-bottom:0}
.hx-row{display:flex;align-items:center;gap:16px;padding:16px 0}
.hx-main{flex:1;min-width:0;display:flex;align-items:center;gap:16px;border:0;background:transparent;text-align:left;padding:0;border-radius:var(--r-soft);cursor:pointer}
.hx-main.static{cursor:default}
.hx-main:not(.static):hover .hx-txt b{color:var(--fg-accent)}
.hx-tile{width:44px;height:44px;border-radius:var(--r-soft);border:1px solid var(--bs);background:var(--bg1);display:grid;place-items:center;flex:none}
.hx-txt{min-width:0;display:flex;flex-direction:column;gap:2px}.hx-txt b{font-weight:500;color:var(--fg1)}.hx-txt span{color:var(--fg2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hc-st.waiting i{background:var(--success)}

/* hub rows: tile, badge and dot, metrics (your screenshot) */
/* agent rows in Home: the whole row is the hover and click target */
.hx-row.hx-int{margin:0 -12px;padding:16px 12px;border-radius:12px;cursor:pointer;transition:background .12s}
.hx-row.hx-int:hover{background:var(--d5)}
.hx-row.hx-int .hx-main:hover .hx-txt b{color:var(--fg1)}
.hx-row.hx-int .hx-main:focus-visible{outline:none}
.hx-row.hx-int:has(.hx-main:focus-visible){background:var(--bg1);box-shadow:0 0 0 2px var(--accent)}
.hx-item.open .hx-row.hx-int{background:var(--bg1)}
.hx-tile{position:relative;width:48px;height:48px;border-radius:12px;color:var(--fg1)}
.hx-name{font-size:15px;font-weight:500;color:var(--fg1)}
.hx-txt .hx-m{display:flex;flex-wrap:wrap;column-gap:24px;row-gap:0;white-space:normal;overflow:visible}
.hx-m i{font-style:normal;color:var(--fg3)}.hx-m b{font-weight:500;color:var(--fg1)}
.hx-desc{color:var(--fg2)}


/* Agents menu: Home, Skills, Documents, Chats (Claude style recent chats) */
.canvas:has(> .hub){overflow:auto}
.pg-sub{margin:-8px 0 20px;color:var(--fg2)}
.pg-by{color:var(--fg3);white-space:nowrap;max-width:320px;overflow:hidden;text-overflow:ellipsis}
.chats-row{padding:0}.chats-row .chats-main{flex:1;min-width:0;display:flex;align-items:center;gap:6px;height:100%;padding:0 0 0 8px;border:0;background:transparent;color:inherit;font:inherit;font-weight:inherit;text-align:left}
.chats-row .chats-main span{overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}
.chats-btn{width:24px;height:24px;flex:none;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--fg2);padding:0}
.chats-btn:hover{background:var(--d10);color:var(--fg1)}.chats-btn.plus{opacity:0}.chats-row:hover .chats-btn.plus,.chats-row:focus-within .chats-btn.plus{opacity:1}
.chats-btn svg{transition:transform .12s}.chats-btn svg.rot{transform:rotate(-90deg)}
.chats-list{display:flex;flex-direction:column;gap:1px;margin:2px 0 4px 15px;padding-left:8px;border-left:1px solid var(--d10)}
.chat-i{display:block;width:100%;height:28px;padding:0 8px;border:0;border-radius:var(--r-soft);background:transparent;color:var(--fg2);text-align:left;font:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chat-i:hover{background:var(--d5);color:var(--fg1)}.chat-i.on{background:var(--accent-sub);color:var(--fg-accent);font-weight:500}
.chatpg{flex:1;min-height:0;width:100%;max-width:760px;margin:0 auto;padding:24px 24px 16px;box-sizing:border-box;display:flex;flex-direction:column}
.chat-h{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--bs)}
.chat-h h1{margin:0;font-size:18px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chat-who{flex:none;padding:2px 10px;border-radius:var(--r-full);background:var(--d5);color:var(--fg2);font-size:12px}
.cmsgs{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:16px 0}
.cmsg{display:flex;gap:8px;max-width:85%}.cmsg p{margin:0;padding:8px 12px;border-radius:12px;line-height:21px}
.cmsg.you{align-self:flex-end}.cmsg.you p{background:var(--accent-sub);color:var(--fg1)}
.cmsg.agent p{background:var(--bg1);border:1px solid var(--bs);color:var(--fg1)}
.cmsg-av{flex:none;width:28px;height:28px;border-radius:50%;border:1px solid var(--bs);display:grid;place-items:center;margin-top:2px}
.cmp{display:flex;align-items:flex-end;gap:8px;padding:8px;border:1px solid var(--bst);border-radius:12px;background:var(--base)}
.cmp textarea{flex:1;min-width:0;border:0;outline:0;resize:none;font:inherit;color:var(--fg1);padding:6px 4px;max-height:140px;background:transparent}


/* Skills page: Design System 3.0 worklist template (Solid Tab Menu, Icon Button, Button, Search Field, Data Table, Pagination) */
.xm{position:relative}
.xm-pop{position:absolute;top:calc(100% + 4px);z-index:40;min-width:200px;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);box-shadow:0 8px 24px var(--pop-shadow);padding:4px 0}
.xm-pop.right{right:0}.xm-pop.left{left:0}
.xm-sec{display:flex;flex-direction:column}.xm-sec>b{padding:4px 12px;font-weight:400;color:var(--fg3);font-size:12px}
.xm-it{display:flex;align-items:center;gap:8px;height:32px;padding:0 12px;border:0;background:transparent;color:var(--fg1);text-align:left;white-space:nowrap}.xm-it:hover{background:var(--d5)}.xm-it.on{font-weight:500}
.xm-ck{display:flex;align-items:center;gap:8px;height:32px;padding:0 12px;color:var(--fg1);cursor:pointer}.xm-ck:hover{background:var(--d5)}
.xm-sec .link{align-self:flex-start;margin:4px 12px}
.ds-search{display:inline-flex;align-items:center;gap:8px;width:180px;height:28px;padding:0 8px;border-radius:6px;background:var(--d5);color:var(--fg1)}
.ds-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:var(--fg1);padding:0}.ds-search input::placeholder{color:var(--fg3)}
.ds-search svg{flex:none;color:var(--fg1)}.ds-search:focus-within{box-shadow:0 0 0 2px var(--accent)}
.ds-select{position:relative;display:inline-flex;width:80px;height:28px}.ds-select.wide{width:100%}
.ds-select select{appearance:none;-webkit-appearance:none;width:100%;height:28px;padding:0 28px 0 8px;border:0;border-radius:6px;background:var(--d5);font:inherit;color:var(--fg1)}
.ds-select svg{position:absolute;right:8px;top:6px;pointer-events:none;color:var(--fg2)}
.ds-pg{display:flex;align-items:center;justify-content:space-between;gap:24px;height:44px;padding:8px 16px;flex:none;color:var(--fg3)}
.ds-pg-l{display:flex;align-items:center;gap:12px}.ds-pg-r{display:flex;align-items:center;gap:20px}
.ds-pgs{display:flex;align-items:center;gap:6px}.ds-pgs .ibtn:disabled{opacity:.4;cursor:default}
.ds-pgb{width:28px;height:28px;padding:0;border:0;border-radius:var(--r-full);background:transparent;color:var(--fg-accent)}.ds-pgb.on{background:var(--accent-sub)}.ds-pgb:hover:not(.on){background:var(--d5)}
.ext-tbl td.ext-n{color:var(--fg1)}
.ext-tbl td.ext-d{max-width:380px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ext-tbl td.ext-act,.ext-tbl th.ext-act-h{position:sticky;right:0;z-index:2;width:76px;min-width:76px;padding:0 8px;text-align:center;box-shadow:-6px 0 8px -6px var(--shadow-sticky)}
.ext-tbl th.ext-act-h{z-index:4;border-right:0}
.ext-tbl tr.clgrp td{padding:0 8px}.ext-tbl .clgin{left:8px;gap:10px}.ext-tbl .clgin b{font-weight:500;color:var(--fg1)}
.ext-st{display:inline-flex;align-items:center;gap:6px}.ext-st i{width:8px;height:8px;border-radius:50%;background:var(--success)}
.dlg.form{width:480px}.dlg.form h2{margin:0 0 12px}
.fld{display:flex;flex-direction:column;gap:4px;margin-bottom:12px}.fld label{font-weight:500;color:var(--fg1)}.fld i{font-style:normal;color:var(--fg3);font-size:12px}.fld i.bad{color:var(--danger)}
.fld .ag-ta{margin-top:0}
.sk-all{display:flex;align-items:center;gap:8px;margin:0;color:var(--fg2)}.sk-all svg{color:var(--fg-accent)}

/* agent builder: one centered column (hello, a large text box, the instructions below it) */
.bx{flex:1;min-height:0;overflow:auto;display:flex;padding:40px 24px;position:relative;background:var(--base)}
.bx-back{position:absolute;left:16px;top:16px}
.bx-in{width:min(720px,100%);margin:auto;display:flex;flex-direction:column;gap:16px}
.bx-hero{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;margin-bottom:8px}
.bx-hero h1{margin:0;font-size:32px;line-height:40px;font-weight:600;letter-spacing:-.01em;color:var(--fg1)}
.bx-hero p{margin:0;font-size:16px;color:var(--fg2)}
.bx-tile{display:grid;place-items:center;width:72px;height:72px;border-radius:50%;background:var(--base);border:1px solid var(--bs);box-shadow:0 4px 16px rgba(17,50,238,.08)}
.bx-in.started .bx-tile{width:48px;height:48px}.bx-in.started .bx-hero{gap:8px;margin-bottom:0}.bx-in.started .bx-hero h1{font-size:24px;line-height:32px}
.bx-comp{border:1px solid var(--bst);border-radius:16px;background:var(--base);box-shadow:0 2px 12px rgba(0,0,0,.06);padding:14px 16px 10px}
.bx-comp:focus-within{border-color:var(--accent);box-shadow:0 2px 12px rgba(17,50,238,.12)}
.bx-comp textarea{display:block;width:100%;border:0;outline:0;resize:none;background:transparent;font:inherit;font-size:16px;line-height:24px;color:var(--fg1);padding:0;max-height:160px}
.bx-comp textarea::placeholder{color:var(--fg3)}
.bx-comp textarea:focus-visible{outline:none}
.bx-tools{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px}
.bx-hint{color:var(--fg3);font-size:12px}
.bx-tools .send{width:32px;height:32px;border-radius:50%;border:0;background:var(--accent);color:#fff;display:grid;place-items:center;padding:0}.bx-tools .send:disabled{background:var(--d10);color:var(--fg-dis)}
.bx-starters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.bx-st{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 14px;border:1px solid var(--bs);border-radius:12px;background:var(--base);color:var(--fg1);text-align:left}.bx-st:hover{background:var(--bg1);border-color:var(--bst)}
.bx-sti{width:28px;height:28px;flex:none;border-radius:8px;background:var(--d5);display:grid;place-items:center;color:var(--fg2)}
.bx-thread{display:flex;flex-direction:column;gap:8px}
.bx-m{display:flex;align-items:flex-start;gap:8px;line-height:21px}
.bx-m.you{align-self:flex-end;max-width:85%;padding:6px 12px;border-radius:12px;background:var(--accent-sub);color:var(--fg1)}
.bx-m.bot{color:var(--fg1)}.bx-m.bot svg{flex:none;margin-top:1px}
.bx-chips{display:flex;flex-wrap:wrap;gap:8px}
.bx-chip{height:28px;padding:0 12px;border:1px solid var(--bs);border-radius:var(--r-full);background:var(--base);color:var(--fg1)}.bx-chip:hover{background:var(--d5)}
.bx-card{border:1px solid var(--bs);border-radius:16px;background:var(--base);box-shadow:0 1px 3px rgba(0,0,0,.04);animation:bx-in .25s ease-out}
.bx-sec{padding:16px 20px;border-bottom:1px solid var(--bs)}.bx-sec:last-child{border-bottom:0}
.bx-sh{display:flex;align-items:center;gap:10px;margin-bottom:10px}.bx-sh h2{margin:0;font-size:14px;font-weight:500;color:var(--fg1)}
.bx-pill{padding:2px 10px;border-radius:var(--r-soft);background:var(--d5);color:var(--fg2);font-size:12px}
.bx-skel{display:flex;flex-direction:column;gap:10px}.bx-skel i{display:block;height:12px;border-radius:6px;background:var(--d5);animation:bx-pulse 1.2s ease-in-out infinite}

/* agent setup cards (icon tile, title, description), expand to edit */
.bx-cards{display:flex;flex-direction:column;gap:12px}
.bx-c{border:1px solid var(--bs);border-radius:16px;background:var(--base)}
.bx-ch{display:flex;align-items:center;gap:16px;width:100%;padding:16px 20px;border:0;background:transparent;text-align:left;border-radius:16px;cursor:pointer}
.bx-ch:hover .bx-ct b{color:var(--fg-accent)}
.bx-ci{width:36px;height:36px;flex:none;border-radius:10px;background:var(--d5);display:grid;place-items:center;color:var(--fg1)}
.bx-ct{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.bx-ct b{font-size:15px;font-weight:500;color:var(--fg1)}.bx-ct span{color:var(--fg2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bx-cv{flex:none;color:var(--fg3);transition:transform .12s}.bx-cv.up{transform:rotate(180deg)}
.bx-cb{padding:0 20px 18px 72px}
.bx-empty{margin:0;color:var(--fg3)}
.bx-form{display:flex;flex-direction:column;gap:12px}
.bx-form select{height:36px;max-width:320px;padding:0 10px;border:1px solid var(--bst);border-radius:var(--r-soft);background:var(--base);font:inherit;color:var(--fg1)}
.bx-ck{display:flex;align-items:center;gap:8px;color:var(--fg1)}
.bx-row{display:flex;gap:20px;flex-wrap:wrap}
.bx-opts{display:flex;flex-direction:column;gap:8px}.bx-opt{display:flex;align-items:center;gap:8px;color:var(--fg1)}
.bx-lv{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:1px solid var(--bs);border-radius:12px;cursor:pointer}.bx-lv.on{border-color:var(--accent);background:var(--accent-sub)}
.bx-lv span{display:flex;flex-direction:column;gap:2px}.bx-lv b{font-weight:500;color:var(--fg1)}.bx-lv i{font-style:normal;color:var(--fg2)}.bx-lv input{margin-top:3px}
.bx-perms{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.bx-perms li{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--bs)}.bx-perms li:last-child{border-bottom:0}
.bx-perms li>span:first-child{flex:1;color:var(--fg1)}.bx-pn{color:var(--fg3);font-size:12px}
.bx-starters{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.bx-st{min-height:36px;padding:4px 14px 4px 6px;border-radius:var(--r-full)}
.bx-sti{width:26px;height:26px;border-radius:50%}


/* agent builder, version 2: a calm start, then a title, Instructions, a settings grid and a pinned footer */
.bx{background:var(--bg1)}
.bx-in{gap:16px}
.bx-title{display:flex;align-items:center;gap:12px;margin-bottom:4px}
.bx-tile.sm{width:44px;height:44px;flex:none;box-shadow:none}
.bx-name{flex:1;min-width:0;height:44px;padding:0 4px;border:0;border-bottom:2px solid transparent;border-radius:0;outline:0;background:transparent;font:inherit;font-size:24px;font-weight:600;letter-spacing:-.01em;color:var(--fg1)}
.bx-name:hover{border-bottom-color:var(--bs)}.bx-name:focus{border-bottom-color:var(--accent)}.bx-name::placeholder{color:var(--fg3);font-weight:400}
.bx-skel.one{flex:1}.bx-skel.one i{height:20px;width:46%}
.bx-ins{background:var(--base);border:1px solid var(--bs);border-radius:16px;padding:16px 20px 20px;box-shadow:0 1px 3px rgba(0,0,0,.04);animation:bx-in .25s ease-out}
.bx-sh{display:flex;align-items:center;gap:12px;margin-bottom:12px}.bx-sh h2{margin:0;font-size:15px;font-weight:500;color:var(--fg1)}.bx-sh p{margin:0;color:var(--fg2)}
.bx-ins .ag-ta{width:100%;box-sizing:border-box}
.bx-h2{margin:8px 0 10px;font-size:15px;font-weight:500;color:var(--fg1)}
.bx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.bx-tl{display:flex;align-items:center;gap:12px;min-height:64px;padding:10px 14px;border:1px solid var(--bs);border-radius:14px;background:var(--base);text-align:left;cursor:pointer}
.bx-tl:hover:not(:disabled){border-color:var(--bst)}.bx-tl.on{border-color:var(--accent);background:var(--accent-sub)}.bx-tl:disabled{cursor:default}
.bx-ci{width:36px;height:36px;flex:none;border-radius:10px;background:var(--d5);display:grid;place-items:center;color:var(--fg1)}.bx-tl.on .bx-ci{background:var(--base);color:var(--fg-accent)}
.bx-ct{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.bx-ct b{font-weight:500;color:var(--fg1)}.bx-ct span{color:var(--fg2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bx-ct .bx-skel{gap:0}.bx-ct .bx-skel i{height:10px;width:70%}
.bx-cv{flex:none;color:var(--fg3);transition:transform .12s}.bx-cv.up{transform:rotate(180deg)}
.bx-ed{margin-top:10px;background:var(--base);border:1px solid var(--bs);border-radius:16px;padding:16px 20px 20px;box-shadow:0 1px 3px rgba(0,0,0,.04);animation:bx-in .2s ease-out}
.bx-eh{display:flex;align-items:center;gap:12px;margin-bottom:14px}.bx-eh b{flex:1;font-size:15px;font-weight:500;color:var(--fg1)}
.bx-foot{position:sticky;bottom:0;display:flex;align-items:center;gap:8px;padding:12px 16px;margin-top:4px;border:1px solid var(--bs);border-radius:16px;background:var(--base);box-shadow:0 -4px 16px rgba(0,0,0,.06),0 2px 8px rgba(0,0,0,.04);z-index:5}

/* builder: the empty state is the same layout as the draft */
.bx-in .bx-starters{justify-content:flex-start;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.bx-in .bx-starters::-webkit-scrollbar{display:none}
.bx-in .bx-st{flex:none;white-space:nowrap;gap:8px;min-height:34px;padding:3px 12px 3px 4px}
.bx-in .bx-sti{width:24px;height:24px}
.bx-in .bx-starters{gap:6px}
.bx-foot .btn.primary:disabled{background:var(--d10);border-color:transparent;color:var(--fg-dis);cursor:default;opacity:1}
.bx-name:placeholder-shown{border-bottom-color:var(--bs)}
.bx-ins .ag-ta::placeholder{color:var(--fg3)}


/* builder: a header bar with Create agent, a Name box like Instructions */
.bx{padding:0;flex-direction:column}
.bx-bar{position:sticky;top:0;z-index:6;flex:none;display:flex;align-items:center;gap:10px;height:56px;padding:0 16px;background:var(--base);border-bottom:1px solid var(--bs)}
.bx-bar .bx-tile{width:32px;height:32px;box-shadow:none}
.bx-bt{margin:0;font-size:16px;font-weight:600;color:var(--fg1)}
.bx-bar .bx-fmsg{flex:none;margin-right:4px}
.bx-body{flex:1;display:flex;padding:32px 24px 56px}
.bx-body .bx-in{margin:0 auto}
.bx-ins .bld-f{width:100%;box-sizing:border-box}
@media (max-width:900px){.bx-bar .bx-fmsg{display:none}}


/* builder: one Instructions box with the AI draft and the templates inside */
.bx-sh .bx-draft{margin-left:auto;flex:none;display:inline-flex;align-items:center;gap:6px;align-self:flex-start}
.bx-nt{display:flex;align-items:flex-start;gap:8px;margin-top:12px;padding:10px 12px;border-radius:12px;background:var(--bg1);color:var(--fg1);line-height:21px}.bx-nt svg{flex:none;margin-top:1px}.bx-nt span{flex:1}
.bx-tpl{display:flex;flex-direction:column;gap:8px;margin-top:14px}
.bx-tl-l{font-size:12px;color:var(--fg3)}
.bx-ins .bx-starters{gap:4px}
.bx-ins .bx-st{padding:3px 10px 3px 4px;gap:6px;min-height:34px}.bx-ins .bx-sti{width:22px;height:22px}
.bx-ins .bx-st:disabled,.bx-ins .bx-chip:disabled{opacity:.5;cursor:default}


/* builder: the name is inferred and lives in the header as an editable title */
.bx-nm{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 8px;border-radius:8px;cursor:text;color:var(--fg3);max-width:420px;min-width:0}
.bx-nm:hover{background:var(--d5)}.bx-nm:focus-within{background:var(--base);box-shadow:0 0 0 2px var(--accent)}
.bx-nm input{min-width:90px;max-width:340px;border:0;outline:0;background:transparent;font:inherit;font-size:16px;font-weight:600;color:var(--fg1);text-overflow:ellipsis}
.bx-nm input::placeholder{color:var(--fg3);font-weight:400}
.bx-nm.flash{animation:bx-flash 1.4s ease-out}
@keyframes bx-flash{from{background:var(--accent-sub)}to{background:transparent}}
@media (prefers-reduced-motion:reduce){.bx-nm.flash{animation:none}}


/* builder: settings as one column, the editor opens inside the card, right below its header */
.bx-list{display:flex;flex-direction:column;gap:10px}
.bx-sc{border:1px solid var(--bs);border-radius:14px;background:var(--base)}
.bx-sc.on{border-color:var(--accent)}
.bx-sc .bx-tl{width:100%;border:0;border-radius:14px;background:transparent;min-height:64px}
.bx-sc .bx-tl:hover{background:var(--bg1)}
.bx-sc.on .bx-ci{background:var(--accent-sub);color:var(--fg-accent)}
.bx-sc .bx-ed{margin:0;padding:2px 18px 18px 64px;border:0;border-radius:0;box-shadow:none;background:transparent;animation:bx-in .2s ease-out}


/* triggers (Claude style rows: icon, frequency pill, "at", time pill, trash) */
.tg{display:flex;flex-direction:column;gap:8px}
.tg-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-height:52px;padding:8px 12px;border:1px solid var(--bs);border-radius:16px;background:var(--base)}
.tg-ic{width:20px;display:grid;place-items:center;color:var(--fg1);flex:none}
.tg-w{color:var(--fg3)}
.pm{position:relative}
.tg-pill{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border:1px solid var(--bs);border-radius:10px;background:var(--base);font:inherit;color:var(--fg1);cursor:pointer}
.tg-pill:hover,.tg-pill.on{background:var(--d5)}
.pm-pop{position:absolute;top:calc(100% + 6px);left:0;z-index:30;min-width:200px;max-height:280px;overflow:auto;margin:0;padding:8px;list-style:none;border:1px solid var(--bs);border-radius:16px;background:var(--base);box-shadow:0 8px 24px var(--pop-shadow)}
.pm-pop button{display:block;width:100%;height:40px;padding:0 12px;border:0;border-radius:10px;background:transparent;text-align:left;font:inherit;font-size:15px;color:var(--fg1);white-space:nowrap}
.pm-pop button:hover{background:var(--d5)}.pm-pop button.on{font-weight:500}
.tp-pop{position:absolute;top:calc(100% + 6px);left:0;z-index:30;display:flex;align-items:center;gap:8px;padding:10px;border:1px solid var(--bs);border-radius:16px;background:var(--base);box-shadow:0 8px 24px var(--pop-shadow)}
.tp-in{width:56px;height:40px;text-align:center;border:1px solid transparent;border-radius:10px;background:var(--d5);font:inherit;font-size:18px;font-weight:500;color:var(--fg1)}
.tp-in:focus{outline:0;border-color:var(--accent);background:var(--base)}
.tg-side .tg-row{position:relative;padding:8px 44px 8px 10px;gap:6px}.tg-side .tg-row .grow{display:none}.tg-side .tg-row>.ibtn{position:absolute;top:10px;right:8px}.tg-side .pm-pop,.tg-side .tp-pop{left:auto;right:0}

/* templates, slash picker */
.tpl-meta{color:var(--fg3);font-size:12px}
.sl-wrap{position:relative}.sl-wrap .ag-ta{width:100%;box-sizing:border-box}
.sl-pop{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:40;margin:0;padding:6px;list-style:none;max-height:280px;overflow:auto;border:1px solid var(--bs);border-radius:14px;background:var(--base);box-shadow:0 8px 24px var(--pop-shadow)}
.sl-pop button{display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;padding:8px 10px;border:0;border-radius:10px;background:transparent;text-align:left;font:inherit;color:var(--fg1)}
.sl-pop button.on{background:var(--accent-sub)}.sl-pop b{font-weight:500}.sl-pop span{color:var(--fg2);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.sl-hint{margin-top:6px;color:var(--fg3);font-size:12px;display:flex;flex-wrap:wrap;align-items:center;gap:6px}.sl-hint kbd{padding:0 6px;border:1px solid var(--bst);border-radius:6px;background:var(--bg1);font:inherit;font-size:11px;color:var(--fg2)}
.sl-used{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px}.sl-used .ext-chip{height:20px;line-height:20px;font-size:11px}
.bx-browse{font-size:13px}


/* Add an agent modal */
.dlg.am{width:720px;max-width:calc(100vw - 32px);max-height:min(86vh,820px);padding:0;display:flex;flex-direction:column;overflow:hidden;outline:0}
.am-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:20px 20px 12px}.am-h h2{margin:0 0 4px;font-size:18px}.am-h p{margin:0;color:var(--fg2)}
.am-b{flex:1;min-height:0;overflow:auto;padding:0 20px}.am-b .hx-item:last-child{border-bottom:0}
.am-f{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px;border-top:1px solid var(--bs);color:var(--fg2)}


/* catalog: chips, details, grouped templates */
.ext-sub{display:flex;align-items:center;gap:8px;margin:18px 0 2px;font-size:12px;font-weight:500;color:var(--fg3);text-transform:uppercase;letter-spacing:.04em}.ext-sub span{font-weight:400;letter-spacing:0}.ext-sec .hx-list .ext-sub:first-child{margin-top:4px}

/* skills structure: title, category chips, collapsible groups, legend */
.ext-title{margin:0 0 4px;font-size:24px;font-weight:600;letter-spacing:-.01em;color:var(--fg1)}
.ext-lead{margin:0 0 20px;color:var(--fg2)}
.ext-top{margin-bottom:16px}
.ext-top .seg{height:28px;padding:2px;border:0;background:rgba(0,0,0,.05);border-radius:8px;box-sizing:border-box}
.ext-top .seg button{height:24px;padding:0 12px;font-size:13px;border-radius:6px}.ext-top .seg button.on{box-shadow:0 1px 2px rgba(0,0,0,.1)}
.ext-top .ds-search{width:240px}
.ext-cats{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin:0 0 20px}
.ext-chips{display:flex;flex-wrap:wrap;gap:6px;min-width:0}
.ext-cat{height:30px;padding:0 12px;border:1px solid var(--bs);border-radius:var(--r-full);background:var(--base);color:var(--fg1);font:inherit;display:inline-flex;align-items:center;gap:6px;cursor:pointer}
.ext-cat span{color:var(--fg3);font-size:12px}.ext-cat:hover{background:var(--d5)}
.ext-cat.on{background:var(--accent-sub);border-color:transparent;color:var(--fg-accent);font-weight:500}.ext-cat.on span{color:var(--fg-accent)}
.ext-tools{display:flex;gap:16px;flex:none;padding-top:5px}
.ext-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin:-6px 0 20px;padding:14px 16px;border:1px solid var(--bs);border-radius:14px;background:var(--bg1)}
.ext-legend b{font-weight:500;color:var(--fg1)}.ext-legend p{margin:4px 0 0;color:var(--fg2);font-size:12px;line-height:18px}.ext-legend i{font-style:normal;font-weight:500;color:var(--fg1);margin-right:4px}
.ext-gh{display:flex;align-items:center;gap:8px;width:100%;margin:12px 0 0;padding:8px 0;border:0;border-bottom:1px solid var(--bs);background:transparent;color:var(--fg2);font:inherit;font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:.04em;text-align:left;cursor:pointer}
.ext-gh:hover{color:var(--fg1)}.ext-gh svg{color:var(--fg3);transition:transform .12s}.ext-gh.shut svg{transform:rotate(-90deg)}
.ext-gh .n{color:var(--fg3);text-transform:none;letter-spacing:0;font-weight:400}
.ext-sec .hx-list .ext-gh:first-child{margin-top:4px}
@media (max-width:900px){.ext-cats{flex-direction:column}.ext-legend{grid-template-columns:1fr}}



/* the agent's thread */
.cmsg-card{max-width:620px;padding:14px 16px;border:1px solid var(--bs);border-radius:14px;background:var(--base)}
.cmsg-t{margin:0 0 10px!important;padding:0!important;border:0!important;background:transparent!important;font-weight:500;color:var(--fg1)}
.cmsg-rows{margin:0;display:flex;flex-direction:column}.cmsg-rows div{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;padding:7px 0;border-top:1px solid var(--bs)}.cmsg-rows dt{color:var(--fg3)}.cmsg-rows dd{margin:0;color:var(--fg1)}
.cmsg-x{margin:10px 0 0!important;padding:0!important;border:0!important;background:transparent!important;color:var(--fg2)}
.cmsg-acts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.cmsg.agent .cmsg-card p{border:0}
.ag-thread{display:flex;flex-direction:column;gap:12px}.ag-thread .cmsgs{overflow:visible;padding:4px 0;flex:none}.ag-thread .cmp{position:sticky;bottom:12px;box-shadow:0 4px 16px rgba(0,0,0,.06)}

.dlg.sd{width:560px}
.sd-l{margin:0;padding:0 20px 20px;overflow:auto}.sd-l div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:12px;padding:8px 0;border-top:1px solid var(--bs)}.sd-l dt{color:var(--fg3)}.sd-l dd{margin:0;color:var(--fg1)}
.am-b .ext-sec{margin-bottom:20px}.am-b .ext-sec h2{font-size:15px;margin-top:8px}

.tp-date{height:40px;padding:0 10px;border:1px solid var(--bst);border-radius:10px;font:inherit;color:var(--fg1)}
.tp-ap{display:inline-flex;padding:3px;border-radius:12px;background:var(--d5)}
.tp-ap button{height:34px;padding:0 14px;border:0;border-radius:9px;background:transparent;font:inherit;font-size:16px;color:var(--fg2)}
.tp-ap button.on{background:var(--base);color:var(--fg1);font-weight:500;box-shadow:0 1px 3px rgba(0,0,0,.12)}

.bx-fmsg{flex:1;min-width:0;color:var(--fg2)}
@media (max-width:760px){.bx-grid{grid-template-columns:1fr}}

.bx-note{margin:0;text-align:center;color:var(--fg3);font-size:12px}
@keyframes bx-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes bx-pulse{0%,100%{opacity:.5}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.bx-card{animation:none}.bx-skel i{animation:none}}
@media (max-width:760px){.bx-starters{grid-template-columns:1fr}}


.ag-skills li{display:flex;align-items:center;gap:8px}.ag-skills li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sk-tag{flex:none;font-style:normal;padding:0 8px;height:20px;line-height:20px;border-radius:var(--r-full);background:var(--accent-sub);color:var(--fg-accent);font-size:11px}


/* Skills, connectors and plugins: list of sections and rows */
.ext{padding-top:20px}
.ext-top{padding:0;height:auto;min-height:28px;margin-bottom:24px;flex-wrap:wrap}
.ext-sec{margin-bottom:32px}.ext-sec h2{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:16px;font-weight:500}
.cnt{min-width:24px;height:24px;padding:0 8px;border-radius:12px;background:var(--d5);color:var(--fg2);font-size:12px;font-weight:400;display:inline-grid;place-items:center}
.ext-nm{display:flex;align-items:center;gap:8px;overflow:visible}
.ext-chip{flex:none;padding:0 10px;height:22px;line-height:22px;border-radius:var(--r-full);background:var(--d5);color:var(--fg2);font-size:12px}
.ext-when,.ext-used{flex:none;color:var(--fg3);white-space:nowrap}.ext-when{min-width:56px;text-align:right}
.ext .hx-list .hx-item:first-child .hx-row{padding-top:8px}

.hx-panels{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;padding:0 0 20px 60px}
.hx-pn{background:var(--bg1);border-radius:var(--r-card);padding:16px;min-height:140px}
.hx-pn h3{margin:0 0 8px;font-size:13px;font-weight:500;color:var(--fg1)}
.hx-pn p{margin:0 0 8px;color:var(--fg2);line-height:21px}
.hx-ev,.hx-why{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:8px}
.hx-ev li{display:flex;flex-direction:column;color:var(--fg1)}.hx-ev em{font-style:normal;color:var(--fg3);font-size:12px}
.hx-why li{display:flex;align-items:baseline;gap:8px;color:var(--fg2)}.hx-why b{min-width:24px;font-weight:600;color:var(--fg1)}
.hx-ft{grid-column:1 / -1;display:flex;gap:8px;justify-content:flex-end}
@media (max-width:900px){.hub-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.hx-panels{grid-template-columns:1fr;padding-left:0}}

/* agent builder */
.canvas:has(> .bld){overflow:hidden}
.bld{display:grid;grid-template-columns:minmax(0,1fr) 380px;height:100%;min-height:0}
.bld-main{display:flex;flex-direction:column;min-width:0;min-height:0}
.bld-scroll{flex:1;overflow:auto;padding:56px 40px 16px}
.bld-hero{max-width:820px;margin:0 auto;text-align:center;display:flex;flex-direction:column;align-items:center}
.bld-tile{width:88px;height:88px;border-radius:20px;border:1px solid var(--bst);display:grid;place-items:center;margin-bottom:20px;background:var(--base)}
.bld-hello{color:var(--fg3)}.bld-h{font-size:30px;font-weight:600;letter-spacing:-.015em;margin:4px 0 32px}
.bld-starters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;width:100%}
.bld-st{border:1px solid var(--bs);border-radius:var(--r-extra);background:var(--base);padding:16px;text-align:left;display:flex;flex-direction:column;gap:20px;min-height:128px;color:var(--fg1);font-weight:500}.bld-st:hover{background:var(--d5)}
.bld-sti{width:36px;height:36px;border-radius:var(--r-soft);display:grid;place-items:center;background:var(--solid2);color:var(--fg2)}
.bld-thread{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.bld-m{max-width:82%;padding:10px 14px;border-radius:var(--r-extra);display:flex;gap:10px;align-items:flex-start;line-height:1.5}.bld-m.you{align-self:flex-end;background:var(--accent-sub)}.bld-m.bot{align-self:flex-start;background:var(--solid2)}.bld-m.bot svg{margin-top:3px;flex:none}
.bld-foot{padding:8px 40px 20px;max-width:840px;width:100%;margin:0 auto}
.bld-chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.bld-chip{height:28px;padding:0 12px;border:1px solid var(--bs);border-radius:var(--r-full);background:var(--base);color:var(--fg1)}.bld-chip:hover{background:var(--d5)}
.bld-in{display:flex;align-items:center;gap:8px;border:1px solid var(--bst);border-radius:var(--r-card);padding:8px 8px 8px 16px;background:var(--base)}.bld-in:focus-within{border-color:var(--accent)}
.bld-in input{flex:1;border:0;outline:0;font:inherit;font-size:15px;background:transparent;color:var(--fg1);min-width:0}
.bld-note{color:var(--fg3);font-size:12px;margin:8px 0 0}
.bld-side{border-left:1px solid var(--bs);display:flex;flex-direction:column;min-height:0;background:var(--base)}
.bld-sh{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--bs)}.bld-sh b{font-weight:500}
.bld-sc{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:12px}
.bld-sf{display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid var(--bs)}
.tcard{border:1px solid var(--bs);border-radius:var(--r-extra);padding:14px}
.tcard-h{display:flex;gap:12px;align-items:flex-start}.tcard-i{width:36px;height:36px;border-radius:var(--r-soft);background:var(--solid2);display:grid;place-items:center;flex:none;color:var(--fg2)}
.tcard h3{margin:0;font-size:14px;font-weight:500}.tcard p{margin:2px 0 0;color:var(--fg3);font-size:12px}
.tcard-b{margin-top:12px}
.bld-f{width:100%;height:32px;border:1px solid var(--bst);border-radius:var(--r-soft);padding:0 10px;font:inherit}.bld-f:focus{outline:2px solid var(--accent);border-color:transparent}
.bld-rule{display:flex;align-items:center;justify-content:space-between;gap:12px}
.bld-rule select{flex:1;height:32px;border:1px solid var(--bst);border-radius:var(--r-soft);background:var(--base);font:inherit;padding:0 8px}
.sw:disabled{opacity:.4;cursor:default}
@media (max-width:1200px){.bld{grid-template-columns:1fr}.bld-side{display:none}.bld-starters{grid-template-columns:repeat(2,minmax(0,1fr))}}

.cpanel.fx{position:fixed;top:44px;right:8px;bottom:8px;width:440px;border:1px solid var(--bs);border-radius:var(--r-soft)}
.cp-done{display:flex;gap:8px;align-items:flex-start;margin:8px 0;color:var(--fg1)}.cp-done svg{color:var(--success);flex:none;margin-top:3px}
.tkrow{cursor:pointer}.tkrow.open td{background-image:linear-gradient(var(--accent-sub-h),var(--accent-sub-h))}
.cpanel{position:absolute;top:0;right:0;bottom:0;width:440px;max-width:100%;z-index:20;background:var(--base);border-left:1px solid var(--bs);box-shadow:-8px 0 24px var(--pop-shadow);display:flex;flex-direction:column}
.cp-h{display:flex;justify-content:space-between;align-items:flex-start;padding:16px 16px 12px 20px;border-bottom:1px solid var(--bs);flex:none}
.cp-h h2{margin:0 0 4px;font-size:16px;font-weight:600}.cp-sub{display:flex;align-items:center;gap:8px}
.cp-body{flex:1;min-height:0;overflow:auto;padding:16px 20px}
.cp-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px}
.cp-f span{display:block;color:var(--fg3);font-size:12px}.cp-f b{display:block;font-weight:400;color:var(--fg1)}.cp-own{display:flex !important;align-items:center;gap:6px}
.cp-sec{margin-top:20px;padding-top:16px;border-top:1px solid var(--bs);display:flex;flex-direction:column;gap:12px}
.cp-sech{display:flex;align-items:center;justify-content:space-between;gap:8px}.cp-sech h3{margin:0;font-size:14px;font-weight:600}
.outcome{font-weight:500;color:var(--fg2)}
.cp-find{margin:0;color:var(--fg1)}
.cp-prop{background:var(--solid2);border-radius:var(--r-soft);padding:10px 12px}.cp-prop p{margin:4px 0 0;color:var(--fg1)}.cp-proph span{font-size:12px;color:var(--fg3);font-weight:500}
.cp-src{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.cp-act{display:flex;gap:8px}
.cp-chat{flex:none;border-top:1px solid var(--bs);padding:12px 20px 16px;display:flex;flex-direction:column;gap:8px}
.cp-thread{max-height:150px;overflow:auto;display:flex;flex-direction:column;gap:6px}
.cp-m{max-width:85%;padding:6px 10px;border-radius:var(--r-extra);background:var(--d5)}.cp-m.you{align-self:flex-end;background:var(--accent-sub);color:var(--fg1)}
.cp-in{display:flex;gap:8px;align-items:center}.cp-in input{flex:1;min-width:0;height:32px;border:1px solid var(--bst);border-radius:var(--r-soft);padding:0 10px;font:inherit}.cp-in input:focus{outline:2px solid var(--accent);border-color:transparent}

/* dialog */
.dlg-back{position:fixed;inset:0;z-index:80;background:var(--scrim);display:grid;place-items:center}
.dlg{width:420px;max-width:calc(100vw - 32px);background:var(--base);border-radius:var(--r-card);padding:20px;box-shadow:0 16px 48px var(--pop-shadow)}
.dlg h2{margin:0 0 8px;font-size:16px;font-weight:600}.dlg-b p{margin:0 0 8px;color:var(--fg2)}.dlg-b ul{margin:0 0 8px;padding-left:18px;color:var(--fg1)}

/* agent page additions */
.ag-actions{display:flex;align-items:center;gap:12px}
.ag-pill{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:var(--r-full);background:var(--info-sub);color:var(--info);font-weight:500}
.ag-note{display:flex;align-items:center;gap:6px;margin:4px 0 12px;color:var(--fg2)}
.ag-act{list-style:none;margin:0;padding:0}
.ag-act li{display:grid;grid-template-columns:96px 1fr;gap:12px;padding:12px 0;border-bottom:1px solid var(--bs);color:var(--fg1)}
.ag-t{color:var(--fg3)}.ag-sep:before{content:"";display:inline-block;width:3px;height:3px;border-radius:50%;background:var(--fg3);margin:0 8px;vertical-align:middle}
.tk{border:1px solid var(--bs);border-radius:var(--r-soft);overflow-x:auto}
.tk .cltbl th{position:static}
.bulk-btn.primary{background:var(--accent);color:var(--on-accent)}.bulk-btn.primary:hover{background:var(--accent-h)}
.canvas:has(> .ag) .bulk{position:fixed;bottom:32px;left:calc(50% + 116px)}

.toast{position:fixed;bottom:76px;left:50%;transform:translateX(-50%);background:var(--toast-bg);color:var(--toast-fg);padding:8px 16px;border-radius:var(--r-soft);z-index:50;box-shadow:0 6px 8px var(--shadow-sticky);max-width:80vw}
@media (max-width:1000px){.shell{grid-template-columns:1fr}.sidecol{display:none}.hdr-c{display:none}}

/* Home: one line of compact metric tiles, a Templates section */
.hub-stats{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:8px}
.hub-stat{padding:12px 14px;border-radius:14px;display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;row-gap:2px;align-items:center}
.hub-ic{width:auto;height:auto;margin:0;border:0;background:transparent;border-radius:0}
.hub-sl{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hub-stat b{grid-column:1 / -1;font-size:22px;line-height:28px}
.hub-note{display:none}
@media (max-width:1100px){.hub-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:700px){.hub-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
.hm-tpl{margin:0 0 32px}
.hm-th{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.hm-th .hub-h2{margin:0 0 2px}
.hm-ts{margin:0 0 16px;color:var(--fg2)}
.hm-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.hm-card{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:164px;padding:18px;border:0;border-radius:20px;text-align:left;cursor:pointer;background:linear-gradient(145deg,var(--hm-a),var(--hm-b));transition:transform .16s ease,box-shadow .16s ease}
.hm-card:hover{transform:translateY(-3px);box-shadow:0 12px 24px rgba(20,30,80,.12)}
.hm-card:focus-visible{outline:2px solid var(--hm-fg);outline-offset:3px}
.hm-ci{width:46px;height:46px;border-radius:15px;background:rgba(255,255,255,.85);box-shadow:0 1px 3px rgba(0,0,0,.08);display:grid;place-items:center;color:var(--hm-fg);margin-bottom:14px}
.hm-card b{font-size:15px;font-weight:600;color:var(--fg1)}
.hm-d{color:var(--fg2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hm-go{position:absolute;top:18px;right:18px;color:var(--hm-fg);opacity:0;transform:translateX(-6px);transition:opacity .16s,transform .16s}
.hm-card:hover .hm-go,.hm-card:focus-visible .hm-go{opacity:1;transform:none}
@media (max-width:1100px){.hm-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (prefers-reduced-motion:reduce){.hm-card,.hm-go{transition:none}.hm-card:hover{transform:none}}

/* Home templates: icon on the left, wrapping the name and the description; metrics first */
.hm-tpl{margin:24px 0 8px}
.hm-th{align-items:center;margin-bottom:12px}.hm-th .hub-h2{margin:0}
.hm-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.hm-card{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto;column-gap:14px;row-gap:2px;align-items:center;min-height:0;padding:16px 20px;border-radius:18px}
.hm-ci{grid-row:1 / 3;margin:0}
.hm-card b{grid-column:2;align-self:end}
.hm-d{grid-column:2;align-self:start}
.hm-go{top:50%;right:18px;margin-top:-9px}
@media (max-width:760px){.hm-grid{grid-template-columns:1fr}}
/* Home templates, built from the same parts as the metric tiles and the agent rows: white card, 1px border, 14px corners, tinted icon tile, small lift and arrow on hover */
.hm-card{background:var(--base);border:1px solid var(--bs);border-radius:14px;padding:14px 16px;box-shadow:none;min-height:0}
.hm-card:hover{transform:translateY(-2px);border-color:var(--bst);box-shadow:0 6px 16px rgba(0,0,0,.06)}
.hm-card:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.hm-ci{width:44px;height:44px;border-radius:12px;background:linear-gradient(145deg,var(--hm-a),var(--hm-b));box-shadow:none;color:var(--hm-fg)}
.hm-card b{font-size:15px;font-weight:500;color:var(--fg1)}
.hm-d{color:var(--fg2)}
.hm-go{color:var(--fg3)}
.hm-card:hover .hm-go{color:var(--hm-fg)}

/* the agent picker (modal, Tools > Agents, Discover): compact rows, the whole row is the button */
.hx-row.tpr{padding:10px 12px;gap:12px}
.tpr .hx-tile{width:40px;height:40px;border-radius:10px}
.tpr .hx-txt{gap:0}
.tpr .tpr-use{flex:none;pointer-events:none}
.am-h{padding:20px 20px 12px;align-items:center}.am-h h2{margin:0}
.am-s{gap:8px}.am-s>svg{flex:none;color:var(--fg3)}
.am-x{width:22px;height:22px;flex:none;border:0;border-radius:50%;background:var(--d10);color:var(--fg2);display:grid;place-items:center;padding:0;cursor:pointer}.am-x:hover{background:var(--bst)}
.am-n{margin:0 20px 4px;color:var(--fg3);font-size:12px}
.am-s input:focus,.am-s input:focus-visible{outline:none;box-shadow:none}
.dlg.am{width:900px}
.am-body{flex:1;min-height:0;display:flex;border-top:1px solid var(--bs)}
.am-rail{flex:none;width:210px;padding:10px;border-right:1px solid var(--bs);overflow:auto;display:flex;flex-direction:column;gap:2px}
.am-c{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:7px 10px;border:0;border-radius:8px;background:transparent;color:var(--fg1);font:inherit;text-align:left;cursor:pointer}
.am-c:hover{background:var(--d5)}.am-c.on{background:var(--accent-sub);color:var(--fg-accent);font-weight:500}
.am-c i{font-style:normal;font-size:12px;color:var(--fg3)}.am-c.on i{color:var(--fg-accent)}
.am-main{flex:1;min-width:0;display:flex;flex-direction:column;padding-top:10px}
.am-main .am-s{margin:0 20px 8px}
@media (max-width:760px){.am-body{flex-direction:column}.am-rail{width:auto;flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid var(--bs)}.am-c{width:auto;white-space:nowrap}}
/* pick, then continue */
.am-blank{display:flex;align-items:center;gap:12px;margin:0 20px 10px;padding:12px 14px;border:1px dashed var(--bst);border-radius:14px;background:var(--base);text-align:left;font:inherit;cursor:pointer;transition:background .12s,border-color .12s}
.am-blank:hover{background:var(--d5)}
.am-blank.sel{border:1px solid var(--accent);background:var(--accent-sub)}
.am-bi{width:40px;height:40px;flex:none;border-radius:10px;background:var(--d5);display:grid;place-items:center;color:var(--fg1)}.am-blank.sel .am-bi{background:var(--base);color:var(--fg-accent)}
.am-bt{flex:1;min-width:0;display:flex;flex-direction:column}.am-bt b{font-weight:500;color:var(--fg1)}.am-bt span{color:var(--fg2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rd{width:20px;height:20px;flex:none;border-radius:50%;border:1.5px solid var(--bst);display:grid;place-items:center;color:#fff}.rd.on{background:var(--accent);border-color:var(--accent)}
.hx-row.tpr.sel,.hx-row.tpr.sel:hover{background:var(--accent-sub)}
.am-sel{color:var(--fg2);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.am-fb{display:flex;gap:8px;flex:none}
/* flow strip, badge, rail headings */
.tb{flex:none;height:20px;line-height:20px;padding:0 8px;border-radius:var(--r-full);background:var(--d5);color:var(--fg2);font-size:11px;font-weight:400;letter-spacing:0}
.tb.ro{background:#e4f6ec;color:#0f7a4f}
.hm-card{grid-template-rows:auto auto auto}
.hm-ci{grid-row:1 / 3;align-self:start}
.hm-nm{grid-column:2;align-self:end;display:flex;align-items:center;gap:8px}
.hm-go{top:16px;margin-top:0}
.flow{grid-column:1 / -1;display:flex;align-items:center;margin-top:10px;padding-top:10px;border-top:1px solid rgba(0,0,0,.07);width:100%;box-sizing:border-box}
.flow i{width:18px;border-top:1.5px dashed var(--bst);flex:none}
.fl-n{width:26px;height:26px;flex:none;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 0 0 1px rgba(0,0,0,.06);display:grid;place-items:center;color:var(--fg2)}
.fl-n.big{width:34px;height:34px;color:var(--hm-fg)}
.fl-cap{margin-left:12px;color:var(--fg2);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.am-rh{margin:12px 10px 4px;font-size:11px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:var(--fg3)}.am-rh:first-child{margin-top:2px}
.am-cn{display:inline-flex;align-items:center;gap:8px;min-width:0}.am-cn svg{flex:none;color:var(--fg3)}.am-c.on .am-cn svg{color:var(--fg-accent)}
.am-rail{width:220px}
/* agent rows borrow from the Home cards: tinted icon tile and the flow strip */
.fl-row{display:flex;align-items:center;flex:none}
.flow.mini{flex-direction:column;align-items:flex-start;gap:3px;margin:0;padding:0;border:0;width:auto;flex:none}
.flow.mini .fl-n{width:22px;height:22px}.flow.mini .fl-n.big{width:28px;height:28px}
.flow.mini i{width:12px}
.flow.mini .fl-cap{margin:0;max-width:150px;font-size:11px;color:var(--fg3)}
.tpr .hx-tile{background:linear-gradient(145deg,var(--hm-a),var(--hm-b));border-color:transparent;color:var(--hm-fg)}
.tpr .fl-n{background:var(--base)}
.am-b .flow.mini .fl-cap{display:none}
@media (max-width:760px){.tpr .flow{display:none}}
/* demo control and the billing manager's Home */
.persona{position:fixed;left:248px;bottom:16px;z-index:15;display:flex;align-items:center;gap:4px;background:var(--toast-bg);color:var(--toast-fg);border-radius:var(--r-full);padding:4px 5px 4px 12px;font-size:12px}
.persona span{margin-right:4px;opacity:.7}
.persona button{height:24px;padding:0 10px;border:0;border-radius:var(--r-full);background:transparent;color:inherit;font:inherit;opacity:.7;cursor:pointer}
.persona button.on{background:rgba(255,255,255,.2);opacity:1;font-weight:500}
.demo{left:520px}
.mg-sec{margin:28px 0 0}.mg-sec .hub-h2{margin:0 0 10px}
.mg-att{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.mg-att li{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--bs);border-radius:14px;background:var(--base)}
.mg-ic{width:36px;height:36px;flex:none;border-radius:10px;display:grid;place-items:center}
.mg-ic.amber{background:#fdf1d3;color:#b17508}.mg-ic.blue{background:#e4e9ff;color:#3b4fd8}.mg-ic.gray{background:var(--d5);color:var(--fg2)}
.mg-tx{flex:1;min-width:0;display:flex;flex-direction:column}.mg-tx b{font-weight:500;color:var(--fg1)}.mg-tx span{color:var(--fg2)}
.mg-tbl{width:100%;border-collapse:collapse;border:1px solid var(--bs);border-radius:14px;overflow:hidden}
.mg-tbl th{text-align:left;font-weight:400;font-size:12px;color:var(--fg3);padding:10px 14px;background:var(--bg1);border-bottom:1px solid var(--bs)}
.mg-tbl td{padding:10px 14px;border-bottom:1px solid var(--bs)}.mg-tbl tr:last-child td{border-bottom:0}
.mg-tbl td:nth-child(2){width:46%}.mg-tbl td:nth-child(3){width:18%}
.mg-who{display:inline-flex;align-items:center;gap:10px}.mg-who em{font-style:normal;font-size:11px;color:var(--fg-accent);background:var(--accent-sub);border-radius:var(--r-full);padding:0 8px;line-height:18px}
.mg-av{width:28px;height:28px;border-radius:50%;background:var(--d10);display:grid;place-items:center;font-size:11px;font-weight:500;color:var(--fg2)}
.mg-bar{display:inline-block;vertical-align:middle;width:calc(100% - 52px);height:8px;border-radius:4px;background:var(--d5);margin-right:10px;overflow:hidden}.mg-bar i{display:block;height:100%;background:var(--accent);border-radius:4px}
.mg-tbl td b{font-weight:500;color:var(--fg1)}
/* the bottom strip is gone: back to the icon centered beside the name and the description */
.hm-ci{align-self:center}
.hm-go{top:50%;margin-top:-9px}
/* Fleet Home */
.fm-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}
.fm{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;border:1px solid var(--bs);border-radius:14px;background:var(--base);min-width:0}
.fm-l{display:block;font-size:12px;color:var(--fg2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fm b{display:block;margin-top:4px;font-size:24px;line-height:30px;font-weight:600;color:var(--fg1)}
.fl-spark{width:112px;height:44px;flex:none}
.fleet{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:16px;align-items:start}
.fleet-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.fc{display:flex;flex-direction:column;gap:12px;min-height:178px;padding:14px;border:1px solid var(--bs);border-radius:14px;background:var(--base);cursor:pointer;transition:transform .14s,box-shadow .14s,border-color .14s}
.fc:hover{transform:translateY(-2px);border-color:var(--bst);box-shadow:0 6px 16px rgba(0,0,0,.06)}
.fc:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.fc.wait{background:var(--accent-sub);border:1px dashed var(--accent)}
.fc-h{display:flex;align-items:center;gap:10px}
.fc-ic{width:34px;height:34px;flex:none;border-radius:10px;background:var(--d5);display:grid;place-items:center;color:var(--fg1)}.fc.wait .fc-ic{background:var(--base)}
.fc-t{flex:1;min-width:0;display:flex;flex-direction:column}.fc-t b{font-weight:500;color:var(--fg1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fc-t span{font-size:12px;color:var(--fg2)}
.fc-dot{width:10px;height:10px;flex:none;border-radius:50%;background:var(--bst)}
.fc-dot.run{background:var(--accent)}.fc-dot.ring{background:transparent;border:2px solid var(--accent);box-sizing:border-box}
.fc-m{margin:0;display:flex;flex-direction:column;gap:4px}.fc-m div{display:flex;justify-content:space-between;gap:8px}.fc-m dt{color:var(--fg2)}.fc-m dd{margin:0;font-weight:500;color:var(--fg1)}
.fc-f{margin-top:auto;display:flex;flex-direction:column;align-items:flex-end;gap:8px}
.fc-go{height:28px;padding:0 14px;font-size:13px}
.fc-bar{width:100%;height:6px;border-radius:3px;background:var(--d10);overflow:hidden}.fc-bar i{display:block;height:100%;background:var(--accent);border-radius:3px;transition:width .4s}
.fleet-side{display:flex;flex-direction:column;gap:16px}
.fl-log{border:1px solid var(--bs);border-radius:14px;background:var(--base);padding:14px 16px}
.fl-log h2,.fl-appr h2{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:14px;font-weight:500;color:var(--fg1)}
.fl-live{width:8px;height:8px;border-radius:50%;background:#1aa05f;box-shadow:0 0 0 3px rgba(26,160,95,.18)}
.fl-log ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.fl-log li{display:grid;grid-template-columns:8px 64px minmax(0,1fr) auto;gap:8px;align-items:baseline;padding:8px 0;border-top:1px solid var(--bs);font-size:12px}.fl-log li:first-child{border-top:0}
.fl-log li i{width:8px;height:8px;border-radius:50%;background:var(--bst);align-self:center}.fl-log li i.on{background:var(--accent)}
.fl-who{color:var(--fg3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fl-tx{color:var(--fg1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fl-tx em{font-style:normal;color:var(--fg3)}
.fl-log time{color:var(--fg3);white-space:nowrap}
.fl-appr{border:1px solid #b9d6fb;border-radius:14px;background:#e8f2ff;padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.fl-appr h2{margin:0}.fl-n{margin-left:auto;min-width:22px;height:22px;padding:0 7px;border-radius:11px;background:var(--accent);color:#fff;font-size:12px;line-height:22px;text-align:center}
.fl-ai{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:var(--base);border:1px solid rgba(0,0,0,.06)}
.fl-ai b{font-weight:500;color:var(--fg1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fl-ai span{color:var(--fg2);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fl-bt{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}.fl-bt .btn{height:28px;padding:0 14px;font-size:13px}
.fl-appr .link{align-self:flex-start}
@media (max-width:1200px){.fleet{grid-template-columns:1fr}.fm-row{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* dashboard: fit the window, widgets scroll inside themselves */
.hub.fleet-home{flex:1 1 0;min-height:0;max-width:1680px;display:flex;flex-direction:column;padding:24px 28px;overflow:hidden}
.fleet-home .hub-top{flex:none;margin-bottom:16px}
.fleet-home .hub-stats{flex:none;margin:0 0 16px}
.fleet{flex:1;min-height:0;align-items:stretch;grid-template-columns:minmax(0,1fr) 340px;grid-template-rows:minmax(0,1fr)}
.fleet-cards{min-height:0;overflow:auto;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(var(--rows,2),minmax(150px,1fr));align-content:stretch}
.fc{min-height:0;height:100%;box-sizing:border-box}
.fc .fc-bar{margin-top:auto}
.fc.ghost{align-items:center;justify-content:center;gap:8px;border:1px dashed var(--bst);background:transparent;color:var(--fg2);font:inherit}
/* agent cards keep a normal height; the cards area scrolls when there are many */
.fleet-cards{grid-template-rows:none;grid-auto-rows:minmax(170px,auto);align-content:start}
.fc{height:auto;min-height:170px}
.fc.ghost:hover{background:var(--d5);color:var(--fg1)}
.fleet-side{min-height:0;display:grid;grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:16px}
.fl-w{min-height:0;display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--bs);border-radius:14px;background:var(--base);padding:14px 16px}
.fl-w h2{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:14px;font-weight:500;color:var(--fg1);flex:none}
.fl-w .fl-body{flex:1;min-height:0;overflow:auto}
.fl-w.fl-log{padding:14px 16px}.fl-w.fl-appr{background:#e8f2ff;border-color:#b9d6fb}
.fl-appr .fl-body{display:flex;flex-direction:column;gap:10px}
.mg-att{gap:8px}.fl-w .mg-att li{padding:10px 12px}
.mg-mini{list-style:none;margin:0;padding:0}
.mg-mini li{display:grid;grid-template-columns:28px minmax(0,1fr) 72px 30px;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--bs)}.mg-mini li:first-child{border-top:0}
.mg-nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--fg1)}.mg-nm em{font-style:normal;margin-left:6px;font-size:11px;color:var(--fg-accent);background:var(--accent-sub);border-radius:var(--r-full);padding:0 7px;line-height:18px}
.mg-mini .mg-bar{width:72px;margin:0;display:block}.mg-mini b{text-align:right;font-weight:500;color:var(--fg1)}
@media (max-width:1200px){.hub.fleet-home{overflow:auto}.fleet{display:block;flex:none;grid-template-rows:none}.fleet-cards{overflow:visible;margin-bottom:16px}.fleet-side{grid-template-rows:auto auto}.fl-w{max-height:380px}}
.fc-cr{margin-top:auto;display:flex;flex-direction:column;gap:6px}
.fc-crt{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;color:var(--fg2)}.fc-crt b{font-weight:500;color:var(--fg1)}
.fc .fc-cr .fc-bar{margin-top:0}
/* layout from the reference: the right column runs the full height beside the title, the tiles and the cards */
.fleet.fleet-ref{display:grid;flex:1;min-height:0;grid-template-columns:minmax(0,1fr) 340px;grid-template-rows:minmax(0,1fr);gap:16px;align-items:stretch}
.fleet-left{min-height:0;display:flex;flex-direction:column}
.fleet-left .hub-top{flex:none;margin-bottom:16px}
.fleet-left .hub-stats{flex:none;margin:0 0 16px}
.fleet-left .fleet-cards{flex:0 1 auto;min-height:0}
@media (max-width:1200px){.fleet.fleet-ref{display:block;flex:none;grid-template-rows:none}.fleet-left .fleet-cards{overflow:visible;margin-bottom:16px}.fleet-left .hub-stats{margin-bottom:16px}}
/* a quieter "waiting on you" card, live activity as a table, the approval queue as one right column */
.fc.wait{background:var(--base);border:1px solid var(--bs)}
.fc.wait:hover{border-color:var(--bst)}
.fc.wait .fc-ic{background:var(--d5)}
.fc.wait .fc-t span{color:var(--fg-accent)}
.fleet-side{grid-template-rows:none;grid-auto-rows:minmax(0,1fr)}
.fl-act{margin-top:16px;flex:1 1 150px;min-height:150px}
.fl-act .fl-body{margin:0 -16px;padding:0 16px}
.la-t{width:100%;border-collapse:collapse;table-layout:fixed}
.la-t th{position:sticky;top:0;z-index:1;background:var(--base);text-align:left;font-size:12px;font-weight:400;color:var(--fg3);padding:6px 8px;border-bottom:1px solid var(--bs)}
.la-t td{padding:9px 8px;border-bottom:1px solid var(--bs);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--fg1)}.la-t td:nth-child(3),.la-t td:nth-child(4){color:var(--fg2)}
.la-t tbody tr{cursor:pointer}.la-t tbody tr:hover{background:var(--bg1)}.la-t tbody tr:last-child td{border-bottom:0}
@media (max-width:1200px){.fl-act{flex:none;max-height:360px;margin-top:0;margin-bottom:16px}}
/* design system data table for Live activity */
.dt{margin-top:16px;flex:1 1 220px;min-height:220px;display:flex;flex-direction:column;gap:8px}
.dt-head{flex:none;display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.dt-title h2{margin:0;font-size:18px;font-weight:600;line-height:normal;color:var(--fg1)}.dt-title p{margin:0;font-size:13px;line-height:1.6;color:var(--fg2)}
.dt .ds-search{width:240px}.dt .ds-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:var(--fg1)}
.dt-box{flex:1;min-height:0;display:flex;flex-direction:column;border:1px solid var(--bs);border-radius:8px;overflow:hidden;background:var(--base)}
.dt-scroll{flex:1;min-height:0;overflow:auto}
.dt-t{min-width:0;table-layout:fixed}
.dt-t th:last-child{border-right:0}
.dt-t td.dt-ev{overflow:hidden;text-overflow:ellipsis}.dt-t td{overflow:hidden;text-overflow:ellipsis}
.dt-t tbody tr{cursor:pointer}.dt-t tbody tr:hover td{background:var(--bg1)}.dt-t tbody tr:last-child td{border-bottom:0}
.dt-box .ds-pg{border-top:1px solid var(--bs);background:var(--base)}
@media (max-width:1200px){.dt{flex:none;min-height:0;margin-top:0;margin-bottom:16px}.dt-box{max-height:420px}}
/* biller right column: Needs your attention, then the live activity table */
.fleet.fleet-ref{grid-template-columns:minmax(0,1fr) 380px}
.fleet-side.biller{grid-template-rows:minmax(0,auto) minmax(230px,1fr);grid-auto-rows:auto}
.fleet-side .dt{margin-top:0;min-height:0}
.dt.compact .dt-head{align-items:flex-start}
.dt.compact .ds-pg{justify-content:flex-end}
.dt.compact .dt-t td,.dt.compact .dt-t th{padding-left:8px;padding-right:8px}
/* lists, not cards inside cards: the right column widgets are flat, with list rows like the Tools lists */
.fl-w.flat{border:1px solid var(--bs);background:var(--base);border-radius:14px;padding:16px;gap:8px}
.fleet-side{gap:20px}
.fl-w.flat .hx-list .hx-item:last-child{border-bottom:0}
.hx-row.hx-int.ar{margin:0;padding:10px 8px;border-radius:10px;gap:12px}
.ar .hx-tile{width:40px;height:40px;border-radius:10px;border-color:transparent;background:var(--d5);color:var(--fg2)}
.ar .hx-tile.blue{background:#e4e9ff;color:#3b4fd8}.ar .hx-tile.amber{background:#fdf1d3;color:#b17508}.ar .hx-tile.gray{background:var(--d5);color:var(--fg2)}
.ar .hx-txt{gap:0}
.fl-w.flat .mg-mini li{padding:9px 8px}
/* biller: the live activity table is back under the agents, the right column is just Needs your attention */
.fleet-side.biller{grid-template-rows:minmax(0,1fr);align-content:stretch}
/* the widgets have their container again; the list rows sit inside it, lined up with the heading */
.fl-w.flat .fl-body{margin:0 -8px}
.fl-w.flat .fl-body>.ag-muted{padding:0 8px;margin:0}
/* pipeline groups, in the table component: a group row like the Claims groups */
.dt-t.pl-t tr.clgrp{cursor:pointer}
.dt-t.pl-t tr.clgrp td{height:40px;padding:0 8px;background:var(--bg1);border-bottom:1px solid var(--bs);border-right:0}
.dt-t.pl-t .clgin{position:static;left:auto;width:auto;max-width:none;height:40px;gap:10px}
.pl-pill{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 10px;border-radius:var(--r-full);font-size:12px;white-space:nowrap}.pl-pill i{width:6px;height:6px;border-radius:50%;background:currentColor}
.pl-pill.amber{background:#fdf1d3;color:#9a6407}.pl-pill.blue{background:#e4e9ff;color:#3b4fd8}.pl-pill.green{background:#e4f6ec;color:#0f7a4f}
.pl-count{font-size:12px;color:var(--fg2)}.pl-count b{font-weight:500;color:var(--fg1)}
.dt-t td.dt-ev em{font-style:normal;color:var(--fg3)}
.dt-t.pl-t tbody tr:not(.clgrp){cursor:pointer}.dt-t.pl-t tr.clgrp:hover td{background:var(--d5)}
/* status summary pills and the meaning of each group */
.dt-head{flex-wrap:wrap}
.pl-sum{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
.pl-sp{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border:0;border-radius:var(--r-full);font:inherit;font-size:12px;cursor:pointer}.pl-sp i{width:6px;height:6px;border-radius:50%;background:currentColor}.pl-sp b{font-weight:600}
.pl-sp.amber,.pl-pill.amber{background:#fdf1d3;color:#9a6407}.pl-sp.blue,.pl-pill.blue{background:#e4e9ff;color:#3b4fd8}.pl-sp.green,.pl-pill.green{background:#e4f6ec;color:#0f7a4f}.pl-sp.purple,.pl-pill.purple{background:#ece7ff;color:#6a45d0}.pl-sp.grey,.pl-pill.grey{background:var(--d5);color:var(--fg2)}
.pl-sp:hover{filter:brightness(.96)}.pl-sp:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.pl-desc{color:var(--fg3);font-size:12px;white-space:nowrap}
/* agent card: the Top Agents reference, with a color for each agent instead of the accent everywhere */
.fc{gap:12px;min-height:170px;padding:14px 16px}
.fc-h{align-items:flex-start}
.fc-ic{background:var(--d5);background:color-mix(in srgb,var(--ac) 14%,#fff);color:var(--ac)}
.fc-t span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;white-space:normal;overflow:hidden;font-size:12px;line-height:16px;color:var(--fg2)}
.fc-dot{margin-top:6px;background:var(--bst)}.fc-dot.run{background:#18a06a}.fc-dot.wait{background:transparent;border:2px solid var(--accent);box-sizing:border-box}
.fc-m{flex-direction:row;gap:0;border-top:1px solid var(--bs);padding-top:10px}
.fc-m div{flex:1;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:2px}
.fc-m dt{font-size:12px;color:var(--fg3)}.fc-m dd{font-size:16px;line-height:22px;font-weight:600;color:var(--fg1)}
.fc .fc-bar i{background:var(--ac)}
/* two agent cards per row; the dashed "Add an agent" card only completes an odd last row */
.fleet-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
/* needs your attention as a task list */
.ar-more{display:block;margin:8px 8px 4px}
.ar .hx-tile{transition:none}
/* no right column for a biller: the page is one column */
.fleet.fleet-ref.solo{grid-template-columns:minmax(0,1fr)}
/* agent card: header with a status and an actions menu, a bottom row that sits side by side when the card is wide */
.fc{container-type:inline-size;gap:12px;min-height:0;padding:16px 18px;cursor:pointer}
.fleet-cards{grid-auto-rows:auto}
.fc.off .fc-ic,.fc.off .fc-t b{opacity:.6}
.fc-h{display:flex;align-items:flex-start;gap:10px}
.fc-main{flex:1;min-width:0;display:flex;align-items:flex-start;gap:12px;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.fc-main:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:8px}
.fc-st{display:inline-flex;align-items:center;gap:6px;height:28px;flex:none;font-size:12px;color:var(--fg2);white-space:nowrap}
.fc-st .fc-dot{margin-top:0}
.fc-h .pm{flex:none}.fc-h .ibtn{width:28px;height:28px}
.fc-menu{right:0;left:auto;min-width:150px}.fc-menu .danger{color:#c2342f}
.fc-b{display:flex;flex-direction:column;gap:12px;border-top:1px solid var(--bs);padding-top:12px;margin-top:auto}
.fc-m{border-top:0;padding-top:0}
.fc-m dd.rv{color:var(--ac)}
/* completion at the top of the card, one line; the stats on a tinted background instead of a divider */
.fc-cr{margin-top:0;display:flex;flex-direction:row;align-items:center;gap:10px}
.fc-cr>span{flex:none;font-size:12px;color:var(--fg3)}
.fc-cr .fc-bar{flex:1;width:auto;margin-top:0}
.fc-cr b{flex:none;min-width:34px;text-align:right;font-size:12px;font-weight:600;color:var(--fg1)}
.fc-m{margin-top:auto;border-top:0;padding:10px 14px;border-radius:10px;background:var(--bg1);background:color-mix(in srgb,var(--ac) 7%,#fff)}
.fc-m div{flex:1}
/* the tiles sit on one soft background panel under the title, completion at the top of it, no divider */
.fc-b{flex-direction:column;align-items:stretch;gap:10px;padding:10px 14px 12px;border-top:0;border-radius:12px;background:var(--d5);background:color-mix(in srgb,var(--ac) 7%,#fff);margin-top:auto}
@container (min-width:460px){.fc-b{flex-direction:column;align-items:stretch;gap:10px}.fc-m{flex:none}.fc-cr{width:auto;flex:none}}
.fc-b .fc-m{margin:0;padding:0;border-radius:0;background:transparent}
.fc-b .fc-bar{background:color-mix(in srgb,var(--ac) 18%,#fff)}
/* a little tighter, so the table keeps its room */
.fc{padding:14px 16px;gap:10px}
.fc-b{padding:8px 12px 10px;gap:8px}
.fc-m dd{line-height:20px}
/* agent detail: the Home layout inside one agent, with a Claude style header and a thread composer */
.agd-backrow{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.ag-back{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px 0 6px;border:0;border-radius:8px;background:transparent;color:var(--fg2);font:inherit;cursor:pointer}.ag-back:hover{background:var(--d5);color:var(--fg1)}
.agd-head{margin-bottom:16px}
.agd-title{margin:0;font-size:30px;line-height:36px;font-weight:600;letter-spacing:-.01em;color:var(--fg1)}
.agd-meta{display:flex;align-items:center;flex-wrap:wrap;gap:0;margin-top:6px;color:var(--fg2)}
.agd-cat{display:inline-flex;align-items:center;gap:6px}.agd-cat i{width:8px;height:8px;border-radius:50%}
.agd-desc{margin:10px 0 0;color:var(--fg2)}
.agd-comp{border:1px solid var(--bs);border-radius:20px;background:var(--base);box-shadow:0 2px 8px rgba(0,0,0,.05);padding:14px 16px 10px;margin-bottom:16px}
.agd-comp textarea{width:100%;border:0;outline:0;resize:none;background:transparent;font:inherit;color:var(--fg1)}.agd-comp textarea::placeholder{color:var(--fg3)}
.agd-cf{display:flex;align-items:center;gap:8px}
.agd-send{width:30px;height:30px;border:0;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;cursor:pointer}.agd-send:disabled{opacity:.35;cursor:default}
.agd-stats{margin:0 0 16px}
.agd-tabrow{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
.agd-priv{display:inline-flex;align-items:center;gap:6px;color:var(--fg3);font-size:13px;white-space:nowrap}
.agd-tag{flex:none;font-size:12px;color:var(--fg2);background:var(--d5);border-radius:var(--r-full);padding:0 10px;line-height:22px;white-space:nowrap}
.agd-threads .hx-item:last-child{border-bottom:0}
.agd .ag-tabs{margin-bottom:0}
/* thread screen */
.th-bar .th-nm{font-weight:500;color:var(--fg1)}
.th-bar .th-sub{color:var(--fg2);max-width:360px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chat-h .ibtn{margin-right:8px}
/* the thread screen of an agent: the configuration screen's full width header, the conversation in a centered column */
.chatpg.agt{max-width:none;padding:0}
.chatpg.agt .th-bar{width:100%}
.chatpg.agt .cmsgs,.chatpg.agt .cmp{width:100%;max-width:760px;margin-left:auto;margin-right:auto;box-sizing:border-box}
.chatpg.agt .cmsgs{padding:16px 24px}
.chatpg.agt .cmp{margin-bottom:16px;width:calc(100% - 48px)}
/* a New thread button above the threads list */
.agd-tools{display:flex;justify-content:flex-end;margin:0 0 8px}
/* an agent keeps its icon and its category color on its detail and its thread screens */
.agd-head{display:flex;align-items:flex-start;gap:16px}
.agd-ic{width:52px;height:52px;flex:none;border-radius:14px;display:grid;place-items:center;background:var(--d5);background:color-mix(in srgb,var(--ac) 14%,#fff);color:var(--ac)}
.agd-hd{min-width:0}
.agd .agd-stats .hub-ic{color:var(--ac)}
.th-ic{width:32px;height:32px;flex:none;border-radius:10px;display:grid;place-items:center;background:var(--d5);background:color-mix(in srgb,var(--ac) 14%,#fff);color:var(--ac)}
/* Design System 3.0: Solid Tab Menu and Table Header on the agent page; the configuration panel is hidden */
.ag-grid.solo{grid-template-columns:minmax(0,1fr)}
.dst{display:flex;align-items:center;gap:8px}
.dst-i{height:28px;padding:0 6px;border:0;border-radius:8px;background:transparent;color:var(--fg2);font:inherit;font-size:13px;line-height:1.6;white-space:nowrap;cursor:pointer}
.dst-i:hover{background:rgba(17,50,238,.05)}
.dst-i.on{background:rgba(17,50,238,.1);color:var(--fg-accent)}
.dst-i:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.dth{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin-bottom:8px}
.dth-l{min-width:0;display:flex;flex-direction:column;gap:4px}
.dth-r{display:flex;align-items:center;gap:6px;flex:none}
.dth-r .btn.primary{height:28px;padding:0 14px;font-size:13px;font-weight:500;border-radius:var(--r-full)}
.dth-r .ds-search{width:240px}.dth-r .ds-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:var(--fg1)}
.agd .dt-box{flex:none;margin-bottom:16px}
.agd .dt-scroll{overflow-x:auto;overflow-y:visible}
.agd-t tbody tr{cursor:pointer}.agd-t tbody tr:hover td{background:var(--bg1)}.agd-t tbody tr:last-child td{border-bottom:0}
.agd-tn{display:inline-flex;align-items:center;gap:8px;min-width:0}.agd-tn svg{flex:none;color:var(--fg3)}
/* one grouped table for an agent's tasks and activity */
.agd .agd-box>.dt-box{margin-bottom:16px}
.dt-t.pl-t tbody tr.ex{cursor:default}.dt-t.pl-t tbody tr.ex:hover td{background:var(--base)}
.pl-t tbody tr.picked td{background:var(--accent-sub)}
.pl-t td.sel,.pl-t th.sel{padding-left:12px;padding-right:0}
/* breadcrumb links, secondary table action, the open task row */
.bc-btn{border:0;background:transparent;font:inherit;cursor:pointer;padding:2px 6px;margin:-2px -6px;border-radius:6px}.bc-btn:hover{background:var(--d5);color:var(--fg1)}.bc-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.dth-r .btn:not(.primary){height:28px;padding:0 14px;font-size:13px;font-weight:500;border-radius:var(--r-full)}
.pl-t tbody tr.open td{background:var(--d5)}
.agd .agd-stats{margin-top:0}
/* agent page margins like Claims: 12px all around, a 48px toolbar row, the table 12px from the edges */
.ag.agd{max-width:none;margin:0;padding:0}
.agd .agd-stats{margin:12px 12px 0}
.agd .dth{height:48px;padding:0 12px;margin:0;align-items:center}
.agd .dt-box{margin:0 12px 12px}
.agd .agd-box>.dt-box{margin:0 12px 12px}
/* an expanded task: the chevron column and the panel under the row, as in My Claims */
.agd .dt-box{container-type:inline-size}
.dt-t .myctx td{padding:0;height:auto;white-space:normal;overflow:visible;border-bottom:1px solid var(--bs)}
.dt-t.pl-t tbody tr.myctx{cursor:default}.dt-t.pl-t tbody tr.myctx:hover td{background:var(--base)}
.pl-t td.exp.stripe{box-shadow:inset 4px 0 0 #b9c4fb}
.pl-t th.exp,.pl-t td.exp{padding:0 4px;text-align:center}.pl-t td.exp .ibtn{margin:0 auto}
.mypanel .cp-sech h3{margin:0;font-size:13px;font-weight:500;color:var(--fg1)}
.mp-r .cp-find{margin:8px 0 0}.mp-r .cp-prop{margin-top:8px}.mp-r .cp-src{margin-top:8px}.mp-r .cp-act{margin-top:12px}.mp-r .cp-done{margin:12px 0 0}.mp-r>.ag-muted{margin:8px 0 0}
/* tasks expand in Home's Live activity too */
.fleet-left .dt-box{container-type:inline-size}
.td-agent{margin-top:12px;align-self:flex-start}
.dt-t td .idlink{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Worked, Queue and Review on one row: label and value side by side */
.fc-b .fc-m div{flex-direction:row;align-items:baseline;justify-content:flex-start;gap:6px;white-space:nowrap}
.fc-b .fc-m dd{font-size:15px;line-height:20px}
/* Tools: the same grouped Data Table as the activity tables, margins like Claims, no title block */
.hub.ext.tlpg{max-width:none;margin:0;padding:0}
.tlpg .dth{height:48px;padding:0 12px;margin:0;align-items:center}
.tlpg>.dt-box{margin:0 12px 12px}
.tlpg>.empty{margin:24px 12px}
.tl-t td{vertical-align:middle}
.tl-nm{display:inline-flex;align-items:center;gap:10px;min-width:0;max-width:100%}
.tl-nm b{font-weight:500;color:var(--fg1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tl-ic{width:28px;height:28px;flex:none;border-radius:8px;display:grid;place-items:center}
.dt-t.pl-t.tl-t tbody tr:not(.clgrp):not(.tl-click){cursor:default}
.dt-t.pl-t.tl-t tbody tr:not(.clgrp):not(.tl-click):hover td{background:var(--base)}
.tl-t td .btn{height:26px;padding:0 12px;font-size:13px}
.tl-t td .ext-st{display:inline-flex;align-items:center;gap:6px}
.tlpg .dth-r{flex-wrap:nowrap}
/* card rows never shrink below their content: the cards area scrolls instead */
.fleet-cards{grid-auto-rows:max-content}
/* Tools: row actions anchored to the right, an inline skill detail under its row */
.tlpg .dt-box{container-type:inline-size}
.tl-t th.tl-act,.tl-t td.tl-act{text-align:right;padding-right:12px;position:sticky;right:0;background:var(--base)}
.tl-t th.tl-act{background:var(--solid2)}
.tl-t tr.tl-click:hover td.tl-act{background:var(--bg1)}
.tl-t tr.open td.tl-act{background:var(--d5)}
.tl-t td.tl-act .btn,.tl-t td.tl-act .ibtn{margin-left:auto}
.tl-t tr.open td{background:var(--d5)}
.tl-t td.exp .ibtn{margin:0 auto}
.mypanel .mp-l+.mp-l{max-width:75ch}
.tl-t tr.open td,.tl-t tr.open td.tl-act{background:#f3f3f3}
.dt-t.pl-t.tl-t tr.open td,.dt-t.pl-t.tl-t tr.open td.tl-act,.pl-t tbody tr.open td{background:#f3f3f3}
/* Home, two columns: Top agents on the left, Live activity on the right */
.h2c-cols{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);gap:20px}
.h2c-col{min-height:0;display:flex;flex-direction:column}
.h2c-agents{gap:10px}
.h2c-cards{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:12px}
.h2c-cards .fc{flex:none}
.h2c .dt{margin-top:0;flex:1 1 0;min-height:0}
.h2c .dt-box{container-type:inline-size}
.h2c-team{flex:0 0 40%;min-height:0;display:flex;flex-direction:column;margin-top:16px}
.h2c-team .fl-w{flex:1}
@media (max-width:1200px){.h2c-cols{grid-template-columns:1fr}.h2c-cards{overflow:visible}.h2c .dt{flex:none;min-height:0}.h2c-team{flex:none}}
/* Home 2: a narrower Live activity, two cards across the Top agents column */
.h2c-cols{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}
.h2c-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;gap:12px}
.h2c-cards .empty{grid-column:1 / -1}
/* a narrow card keeps the status as a dot, with the word on hover */
@container (max-width:400px){.fc-st{font-size:0;gap:0}.fc-h{gap:8px}}
/* a narrow Live activity drops the Agent column (the task already names its agent) and stacks the open task */
@container (max-width:600px){
  .h2c .mypanel{flex-direction:column;gap:16px}
}
@media (max-width:1200px){.h2c-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.h2c-cards{grid-template-columns:1fr}}
/* agent card, redesigned: status on the icon, a full-width title, Review as the number that matters, a longer completion bar */
.fc2{padding:16px;gap:14px;border-radius:14px;transition:border-color .15s,box-shadow .15s}
.fc2:hover{border-color:var(--ac);border-color:color-mix(in srgb,var(--ac) 45%,#fff);box-shadow:0 2px 10px rgba(0,0,0,.05)}
.fc2 .fc-h{gap:8px;align-items:flex-start}
.fc2 .fc-main{gap:12px;align-items:center}
.fc-ic.big{position:relative;width:40px;height:40px;border-radius:12px;overflow:visible;flex:none}
.fc-badge{position:absolute;right:-4px;bottom:-4px;width:13px;height:13px;border-radius:50%;box-sizing:border-box;background:var(--bst);box-shadow:0 0 0 2px var(--base)}
.fc-badge.run{background:#18a06a}
.fc-badge.wait{background:var(--base);border:2px solid var(--accent)}
.fc2 .fc-t{gap:2px}
.fc-tl{display:flex;align-items:center;gap:8px;min-width:0}
.fc-tl b{font-size:15px;font-weight:600;color:var(--fg1);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fc-tag{flex:none;font-style:normal;font-size:11px;font-weight:500;line-height:18px;padding:0 8px;border-radius:var(--r-full)}
.fc-tag.amber{background:#fdf1d3;color:#9a6407}.fc-tag.grey{background:var(--d5);color:var(--fg2)}
.fc2 .fc-def{display:block;font-size:13px;line-height:18px;color:var(--fg2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;-webkit-line-clamp:unset}
.fc2 .fc-h .ibtn{margin-top:-2px}
.fc2 .fc-b{padding:12px 14px 14px;gap:12px;border-radius:12px}
.fc2 .fc-m dt{font-size:12px}
.fc2 .fc-m dd{font-size:15px}
.fc2 .fc-m dd.rv{font-size:16px;font-weight:700;color:var(--ac);color:color-mix(in srgb,var(--ac) 78%,#000)}
.fc2 .fc-b .fc-cr{display:grid;grid-template-columns:1fr auto;row-gap:6px;align-items:baseline}
.fc2 .fc-b .fc-cr>span{grid-column:1;grid-row:1;font-size:12px;color:var(--fg2)}
.fc2 .fc-b .fc-cr>b{grid-column:2;grid-row:1;min-width:0;font-size:13px;font-weight:600;color:var(--fg1)}
.fc2 .fc-b .fc-bar{grid-column:1 / -1;grid-row:2;height:8px;border-radius:4px}
.fc2 .fc-bar i{border-radius:4px}
.fc2.off .fc-b{opacity:.7}
.fc2 .fc-t .fc-tl{display:flex;align-items:center;gap:8px;min-width:0;overflow:visible;white-space:normal;font-size:inherit;line-height:normal;-webkit-line-clamp:unset}
.fc2 .fc-t .fc-def{display:block;-webkit-line-clamp:unset}
.fc2 .fc-t .vh{display:block;overflow:hidden;-webkit-line-clamp:unset}
.fc2 .fc-t{min-width:0}
.fc2 .fc-tl b{font-size:14px}
.fc2 .fc-main{gap:10px}
/* the panel: neutral instead of tinted, three metrics with hairlines between them, completion that says what it counts */
.fc2 .fc-b{background:#f6f7f9;gap:12px}
.fc2 .fc-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0}
.fc2 .fc-m>div{flex:none;min-width:0;padding:0 10px;justify-content:flex-start}
.fc2 .fc-m>div:first-child{padding-left:0}
.fc2 .fc-m>div+div{border-left:1px solid var(--bs)}
.fc2 .fc-b .fc-bar{background:var(--d10)}
.fc2 .fc-b .fc-cr>b em{font-style:normal;font-weight:400;font-size:12px;color:var(--fg3);margin-right:8px}
.fc2.off .fc-b .fc-bar i{background:var(--fg3)}
/* Live activity, generic: an Item column with an icon for the kind, the lower groups anchored to the bottom, a type filter */
.it{display:inline-flex;align-items:center;gap:8px;min-width:0;max-width:100%}
.it-ic{width:22px;height:22px;flex:none;border-radius:6px;display:grid;place-items:center;background:var(--d5);color:var(--fg2)}
.it-tx{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pl-t.stk-on tr.clgrp.stk td{position:sticky;bottom:var(--sb,0px);z-index:3;background:#fafafa;box-shadow:inset 0 1px 0 var(--bs)}
.pl-t.stk-on tr.clgrp.stk:hover td{background:#efefef}
.fil-dot{position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:50%;background:var(--accent)}
.xm .ibtn{position:relative}
.xm-n{margin-left:auto;color:var(--fg3);font-size:12px}
.mp-r .cp-prop .pre{white-space:pre-line}
.h2c .dt-head,.h2c-agents>.dt-title{height:28px;display:flex;align-items:center}
.h2c .dt-head .dt-title{min-height:0}
.pl-t tbody tr{scroll-margin-top:30px}
/* an agent is its emblem, in one color, on white */
.fc2 .fc-ic.big{background:#fff;color:inherit}
.fc2 .fc-ic.big .emblem{display:block}
.th-ic{background:#fff;border-radius:0;width:32px;height:32px}
/* only the emblem has color: the rest of the card is the same neutral on every card */
.fc2:hover{border-color:var(--bst)}
.fc2 .fc-m dd.rv{color:var(--fg1)}
.fc2 .fc-b .fc-bar i{background:var(--fg2)}
/* the numbers on a card are regular weight, the same for all three */
.fc2 .fc-m dd,.fc2 .fc-m dd.rv{font-size:15px;font-weight:500}
.fc2 .fc-b .fc-cr>b{font-weight:500}
/* Prior Authorizations: status tiles that filter, the table of authorizations */
.pa-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:12px 12px 0;max-width:1100px}
.pa-tile{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:14px 18px;border:1px solid var(--bs);border-radius:14px;background:var(--base);font:inherit;text-align:left;cursor:pointer}
.pa-tile:hover{border-color:var(--bst)}
.pa-tile.on{border-color:var(--accent);background:rgba(17,50,238,.06)}
.pa-tile:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.pa-tl{font-size:13px;color:var(--fg2)}
.pa-tile b{font-size:28px;line-height:34px;font-weight:500;color:var(--fg1)}
.pa-ts{font-size:13px;color:var(--fg3)}
.papg .dth{margin-top:8px}
.pa-t{min-width:1760px}
.pa-t td{white-space:nowrap}
.pa-mono{color:var(--fg2);letter-spacing:.02em}
.pa-ag{display:flex;align-items:center;gap:10px;min-width:0}
.pa-note{min-width:0;overflow:hidden;text-overflow:ellipsis;color:var(--fg2)}
.pa-pill{flex:none;display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border:0;border-radius:6px;font:inherit;font-size:13px}
.pa-pill i{width:6px;height:6px;border-radius:50%;background:currentColor}
.pa-pill.draft{background:var(--accent);color:#fff;cursor:pointer}.pa-pill.draft:hover{filter:brightness(.94)}
.pa-pill.red{background:#fbe7e5;color:#b3261e}.pa-pill.blue{background:#e4e9ff;color:#3b4fd8}.pa-pill.amber{background:#fdf1d3;color:#9a6407}.pa-pill.green{background:#e4f6ec;color:#0f7a4f}
.pa-chips{display:flex;gap:6px}.pa-code{padding:0 8px;line-height:24px;border-radius:6px;background:#e9edff;color:#3b4fd8;font-size:13px}
.pa-util{display:flex;flex-direction:column;gap:6px;min-width:0}
.pa-bar{display:flex;gap:2px;height:7px;border-radius:4px;overflow:hidden;background:var(--d10)}.pa-bar i{display:block;min-width:3px}.pa-bar.none{background:transparent;box-shadow:inset 0 0 0 1px var(--bst)}
.pa-lg{display:grid;grid-template-columns:auto auto;gap:2px 16px;font-size:12px;color:var(--fg2)}.pa-lg span{display:inline-flex;align-items:center;gap:6px}
.pa-lg b{width:7px;height:7px;border-radius:50%;flex:none}.pa-lg b.tri{width:0;height:0;border-radius:0;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:7px solid #d64545}
.pa-st{display:inline-flex;flex-direction:column;gap:0;padding:4px 10px;border-radius:6px;line-height:1.35}
.pa-st b{font-weight:400;font-size:13px}.pa-st em{font-style:normal;font-size:12px;opacity:.75}
.pa-st.red{background:#fbe7e5;color:#b3261e}.pa-st.blue{background:#e4e9ff;color:#3b4fd8}.pa-st.green{background:#e4f6ec;color:#0f7a4f}
.pa-ss{display:inline-flex;align-items:center;gap:8px}.pa-ss i{width:8px;height:8px;border-radius:50%;background:var(--fg3)}.pa-ss i.amber{background:#f2a33a}.pa-ss i.green{background:#18a06a}
.pa-av{width:26px;height:26px;border-radius:50%;display:inline-grid;place-items:center;background:#e4e9ff;color:#3b4fd8;font-size:12px}
.pa-t th.pa-who,.pa-t td.pa-who{position:sticky;right:0;z-index:2;background:var(--base);box-shadow:-6px 0 8px -6px rgba(0,0,0,.14)}.pa-t th.pa-who{background:var(--solid2)}
.pa-t tbody tr:not(.clgrp):not(.myctx){cursor:pointer}.pa-t tbody tr:not(.clgrp):not(.myctx):hover td{background:var(--bg1)}
.pa-t tr.open td,.pa-t tr.open td.pa-who{background:#f3f3f3}
.pa-t tr.picked td{background:var(--accent-sub)}
.pa-t .myctx td{white-space:normal}
/* the table fits, the stage of an authorization */
.pa-t{min-width:1160px;width:100%}
.pa-t th.pa-who,.pa-t td.pa-who{position:static;box-shadow:none;background:transparent;text-align:center;padding-left:6px;padding-right:6px}
.pa-t th.pa-who{background:var(--solid2)}
.pa-t td{padding-left:8px;padding-right:8px}
.pa-lg{gap:2px 10px}
.pa-st{max-width:100%}.pa-st b,.pa-st em{white-space:nowrap}
.pa-au{display:flex;flex-direction:column;line-height:1.35}.pa-au b{font-weight:400}.pa-au em{font-style:normal;font-size:12px;color:var(--fg3)}
.mp-l .pa-files{margin-top:12px}
.pa-ag{flex-direction:column;align-items:flex-start;gap:4px}
.pa-ag .pa-note{max-width:100%;white-space:nowrap}
/* the agent's page: orders and use in one clear cell */
.pa-or{display:flex;flex-direction:column;gap:3px;min-width:0}
.pa-or b{font-weight:400;color:var(--fg1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pa-cd{font-size:12px;color:var(--fg3);letter-spacing:.02em}
.pa-us{display:flex;align-items:center;gap:8px;min-width:0;font-size:12px;color:var(--fg3)}
.pa-us em{font-style:normal;white-space:nowrap}
.pa-m{display:flex;gap:2px;flex:none;width:56px;height:6px;border-radius:3px;overflow:hidden;background:var(--d10)}
.pa-m.none{background:transparent;box-shadow:inset 0 0 0 1px var(--bst)}
.pa-m i{display:block}.pa-m .d{background:var(--fg2)}.pa-m .s{background:var(--bst)}.pa-m .x{background:#d64545}
.pa-us .over{flex:none;font-weight:500;color:#b3261e}
.pa-t.pa-lean{min-width:980px}
/* Home 3: one agent per row, collapsed; the agent's page inside the open card; a column from a tile */
.hub.fleet-home.h3{overflow:auto}
.h3 .hub-top,.h3 .hub-stats{flex:none}
.h3 .hub-stats.five{grid-template-columns:repeat(5,minmax(0,1fr))}
.hub-stat.hst-btn{cursor:pointer}
.hub-stat.hst-btn:hover{border-color:var(--bst)}
.hub-stat.hst-btn.on{border-color:var(--accent);background:rgba(17,50,238,.06)}
.hub-stat.hst-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.h3-body{flex:none;display:grid;grid-template-columns:minmax(0,1fr);gap:20px;align-items:start}
.h3-body.with-col{grid-template-columns:minmax(0,1fr) 360px}
.h3-agents{display:flex;flex-direction:column;gap:12px;min-width:0}
.h3-agents>.dt-title{height:28px;display:flex;align-items:center}
.fc3{padding:0;gap:0;cursor:default}
.fc3-h{display:grid;grid-template-columns:40px minmax(0,1fr) minmax(300px,440px) 18px 28px;align-items:center;gap:16px;padding:14px 16px;cursor:pointer;border-radius:14px}
.fc3-h:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.fc3 .fc-b{margin-top:0}
.fc3-chev{color:var(--fg2);transition:transform .15s}.fc3-chev.up{transform:rotate(180deg)}
.fc3.open{border-color:var(--bst)}
.fc3-b{border-top:1px solid var(--bs);padding-top:4px;border-radius:0 0 14px 14px;overflow:visible}
.fc3-b .ag.agd.emb{width:100%}
.h3-col{position:sticky;top:0;max-height:calc(100vh - 150px);display:flex;flex-direction:column;border:1px solid var(--bs);border-radius:14px;background:var(--base);padding:16px;min-height:0}
.h3-colh{flex:none;display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px}
.h3-colb{min-height:0;overflow:auto;margin:0 -8px;padding:0 8px}
.h3-g{padding:8px 0;border-top:1px solid var(--bs)}.h3-g:first-child{border-top:0}
.h3-gh{display:flex;align-items:center;gap:8px;margin:2px 0 6px}.h3-gh b{font-weight:500;color:var(--fg1)}.h3-gh .cr-ct{margin-left:auto}
.h3-it{width:100%;display:flex;align-items:center;gap:10px;padding:7px 8px;border:0;border-radius:8px;background:transparent;font:inherit;text-align:left;cursor:pointer}
.h3-it:hover{background:var(--d5)}.h3-it.on{background:rgba(17,50,238,.06)}
.h3-itx{min-width:0;display:flex;flex-direction:column}.h3-itx b{font-weight:400;color:var(--fg1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.h3-itx em{font-style:normal;font-size:12px;color:var(--fg3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.h3-x{position:absolute;top:12px;right:12px;z-index:2}
.h3-col[aria-label="Team"]{position:sticky}
/* Home 3 card: the metrics below the title, completion as a metric, no bar */
.fc3-h{grid-template-columns:40px minmax(0,1fr) 18px 28px;align-items:center}
.fc3-main{min-width:0;display:flex;flex-direction:column;gap:8px}
.fc3-m{align-self:flex-start;display:flex;flex-wrap:wrap;align-items:baseline;margin:0;padding:5px 2px;border-radius:10px;background:#f6f7f9}
.fc3-m>div{display:flex;align-items:baseline;gap:6px;padding:0 12px}
.fc3-m>div+div{border-left:1px solid var(--bs)}
.fc3-m dt{font-size:12px;color:var(--fg3)}
.fc3-m dd{margin:0;font-size:14px;font-weight:500;color:var(--fg1)}
@media (max-width:1200px){.fc3-h{grid-template-columns:40px minmax(0,1fr) 18px 28px}}
/* a tile that opens a side column shows a dock icon in its corner */
.hub-stat.hst-btn{position:relative}
.hst-dock{position:absolute;top:10px;right:10px;width:28px;height:28px;display:grid;place-items:center;border-radius:8px;color:var(--fg3);transition:background .12s,color .12s}
.hub-stat.hst-btn:hover .hst-dock{background:var(--d5);color:var(--fg1)}
.hub-stat.hst-btn.on .hst-dock{color:var(--fg-accent);background:rgba(17,50,238,.08)}
/* Home 3: a smaller emblem on the agent rows */
.fc3-h{grid-template-columns:28px minmax(0,1fr) 18px 28px;gap:14px}
.fc3 .fc-ic.big{width:28px;height:28px;align-self:start;margin-top:2px}
.fc3 .fc-badge{width:10px;height:10px;right:-3px;bottom:-3px}
@media (max-width:1200px){.fc3-h{grid-template-columns:28px minmax(0,1fr) 18px 28px}}
/* Home 3: no page title; Add Agent sits on the right of the Top agents header */
.h3-agh{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:32px}
.h3-agh .dt-title{min-height:0}
.h3 .hub-stats{margin-top:0}
/* tertiary button: text only, accent color, a soft fill on hover */
.btn-ter{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--fg-accent);font:inherit;font-size:13px;font-weight:500;cursor:pointer}
.btn-ter:hover{background:rgba(17,50,238,.06)}
.btn-ter:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.hst-open{position:absolute;top:10px;right:10px}
.hub-stat.hst-btn.on .hst-open{background:rgba(17,50,238,.08)}
/* neutral button: grey fill, dark text, no border */
.btn.neutral{background:var(--d5);color:var(--fg1);border-color:transparent;box-shadow:none}
.btn.neutral:hover{background:var(--d10)}
.btn.neutral:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
/* Home 3 card: "Name: definition" as the title, the metrics as a subtitle */
.fc3-main{gap:4px}
.fc3-title{display:flex;align-items:baseline;gap:6px;min-width:0;font-size:14px;line-height:20px}
.fc3-title b{flex:none;font-weight:600;color:var(--fg1)}
.fc3-desc{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--fg2)}
.fc3-title .fc-tag{flex:none}
.fc3-sub{display:flex;flex-wrap:wrap;gap:2px 16px;font-size:13px;line-height:18px;color:var(--fg3)}
.fc3-sub b{font-weight:500;color:var(--fg1)}
.fc3 .fc-ic.big{align-self:center;margin-top:0}
/* a rule suggested after 5 approvals of the same kind, and the rules that are on */
.rl-box{display:flex;flex-direction:column;gap:8px;margin:0 12px 10px}
.rl-tip{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid #c9d2fb;border-radius:12px;background:#f3f5ff}
.rl-ic{flex:none;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:#e4e9ff;color:var(--fg-accent)}
.rl-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.rl-tx b{font-weight:600;color:var(--fg1)}.rl-tx span{color:var(--fg2)}
.rl-act{flex:none;display:flex;align-items:center;gap:6px}
.rl-act .btn.primary{height:28px;padding:0 14px;font-size:13px;border-radius:var(--r-full)}
.rl-on{display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:10px;background:var(--d5);color:var(--fg2);font-size:13px}
.rl-on svg{color:var(--fg-accent)}.rl-on span{flex:1;min-width:0}
/* Team in billing management: total, measure, slice and segment, a stacked bar chart and its table */
.h3-body.with-col.team{grid-template-columns:minmax(0,1fr) 560px}
.h3-body.full,.h3-body.with-col.team.full{grid-template-columns:minmax(0,1fr)}
.h3-body.full .h3-agents{display:none}
.h3-body.full .h3-col{max-height:none;position:static}
.h3-team{padding:16px 0 0;overflow:hidden}
.ti{display:flex;flex-direction:column;min-height:0;height:100%}
.ti-h{display:flex;align-items:flex-start;justify-content:space-between;padding:0 16px}
.ti-n{display:flex;align-items:baseline;gap:6px}.ti-n b{font-size:24px;line-height:30px;font-weight:500;color:var(--fg1)}.ti-n span{color:var(--fg2)}
.ti-ic{display:flex;gap:2px}
.ti-fs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:10px 16px 6px}
.ti-f{display:flex;flex-direction:column;gap:4px;min-width:0}.ti-f>span{font-size:12px;color:var(--fg2)}
.ti-f select{height:32px;min-width:0;padding:0 10px;border:1px solid var(--bs);border-radius:8px;background:var(--base);font:inherit;font-size:13px;color:var(--fg1)}
.ti-chart{flex:none;padding:10px 16px 4px}
.ti-plot{position:relative;height:170px;margin-right:34px}
.ti-grid{position:absolute;left:0;right:0;border-top:1px dashed var(--bs)}.ti-grid span{position:absolute;right:-34px;top:-8px;width:30px;font-size:11px;color:var(--fg3);text-align:right}
.ti-bars{position:absolute;inset:0;display:flex;align-items:flex-end;gap:6px}
.ti-col{flex:1;min-width:0;display:flex;justify-content:center}
.ti-bar{width:min(18px,70%);display:flex;flex-direction:column-reverse;gap:1px}.ti-bar i{display:block;min-height:2px}.ti-bar i:last-child{border-radius:2px 2px 0 0}
.ti-x{display:flex;gap:6px;margin:8px 34px 0 0}
.ti-av{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:10px;font-weight:500;flex:none}.ti-av.sm{width:22px;height:22px}
.ti-tw{min-height:0;flex:1;overflow:auto;border-top:1px solid var(--bs);margin-top:8px}
.ti-t{border-collapse:separate;border-spacing:0;width:max-content;min-width:100%;font-size:13px}
.ti-t th,.ti-t td{padding:0 14px;height:38px;text-align:left;white-space:nowrap;border-bottom:1px solid var(--bs)}
.ti-t th{position:sticky;top:0;z-index:1;background:var(--solid2);font-weight:400;color:var(--fg2);height:34px}
.ti-t th:first-child,.ti-t td:first-child{position:sticky;left:0;z-index:1;background:var(--base);border-right:1px solid var(--bs);min-width:170px;max-width:200px}
.ti-t th:first-child{z-index:2;background:var(--solid2)}
.ti-t td.zero{color:var(--fg3)}
.ti-all td{color:var(--fg2)}
.ti-seg{display:inline-flex;align-items:center;gap:6px}.ti-seg i{width:8px;height:8px;border-radius:50%}
.ti-who{display:flex;align-items:center;gap:8px;min-width:0}.ti-nm{min-width:0;overflow:hidden;text-overflow:ellipsis}.ti-who em{font-style:normal;font-size:11px;color:var(--fg3)}
.ti-bars .ti-col{height:100%;align-items:flex-end}
.ti-bar i{flex-shrink:0}
.ti-av.ti-agm{background:transparent}
/* Home 3 layout: the side panel keeps a max width; as the screen narrows both columns shrink, then they stack */
.h3-body,.h3-body.with-col,.h3-body.with-col.team{display:flex;flex-wrap:wrap;align-items:flex-start;gap:20px;container-type:inline-size}
.h3-agents{flex:1 1 520px;min-width:0}
.h3-col{flex:1 1 280px;max-width:360px;min-width:0}
.h3-body.team .h3-col{flex-basis:400px;max-width:560px}
.h3-body.full .h3-col{flex:1 1 100%;max-width:none}
@container (max-width:819px){.h3-col,.h3-body.team .h3-col{flex-basis:100%;max-width:none;position:static;max-height:none}}
@container (max-width:939px){.h3-body.team .h3-col{flex-basis:100%;max-width:none;position:static;max-height:none}}
.persona-sep{width:1px;height:16px;background:rgba(255,255,255,.25);margin:0 4px}
/* ---------- first-run onboarding, built from the app's components ---------- */
.persona-sep{width:1px;height:16px;background:rgba(255,255,255,.25);margin:0 4px}
.onb{max-width:1080px}
.onb h1:focus,.onb-c h1:focus{outline:none}
.onb-hd{margin-bottom:24px}
.onb-hd h1{margin:0 0 6px;font-size:24px;font-weight:600;color:var(--fg1)}
.onb-hd p{margin:0;max-width:680px;font-size:14px;line-height:1.55;color:var(--fg2)}
.onb-crew{display:flex;margin-bottom:14px}.onb-crew>span{width:40px;height:40px;display:grid;place-items:center;border-radius:50%;background:var(--base);border:1px solid var(--bs);margin-left:-8px}.onb-crew>span:first-child{margin-left:0}
.onb-sec{margin-bottom:24px}
.onb-sh{display:flex;align-items:baseline;gap:10px;margin-bottom:10px}.onb-sh h2{margin:0;font-size:16px;font-weight:600;color:var(--fg1)}.onb-sh span{color:var(--fg3)}
.onb-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
.onb-tiles.four{grid-template-columns:repeat(4,minmax(0,1fr))}
.onb-tile{gap:6px;min-height:84px}
.onb-tile-h{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;width:100%}
.onb-tile-l{font-size:14px;font-weight:500;color:var(--fg1)}
.onb-ck{flex:none;width:18px;height:18px;border-radius:50%;border:1.5px solid var(--bst);display:grid;place-items:center;color:#fff}
.onb-ck.on{background:var(--accent);border-color:var(--accent)}
.onb-foot{display:flex;align-items:center;gap:12px;margin-top:8px}
.onb-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;align-items:start}
.onb-card{cursor:default}.onb-card.excl{opacity:.55}
.onb-card-h{display:flex;align-items:flex-start;gap:10px}
.onb-card-t{min-width:0;display:flex;flex-direction:column;gap:2px}.onb-card-t b{font-size:14px;font-weight:600;color:var(--fg1)}.onb-card-t span{color:var(--fg2);line-height:1.45}
.onb-dl{margin:0;display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:10px;background:#f6f7f9}
.onb-dl dt{font-size:12px;color:var(--fg3)}.onb-dl dd{margin:2px 0 0;color:var(--fg1);line-height:1.4}
.onb-more{border-top:1px solid var(--bs);padding-top:10px}
.onb-more h3{margin:8px 0 4px;font-size:13px;font-weight:600;color:var(--fg1)}.onb-more h3:first-child{margin-top:0}
.onb-more ol{margin:0;padding-left:18px;line-height:1.5;color:var(--fg2)}.onb-more p{margin:0;line-height:1.5;color:var(--fg2)}
.onb-card-f{display:flex;align-items:center;justify-content:space-between;gap:8px}
.onb-ghost{margin:12px 0 20px;border:1px dashed var(--bst);border-radius:14px;background:var(--base)}
.onb-ghost-h{display:flex;align-items:center;gap:8px;width:100%;padding:14px 16px;border:0;background:none;font:inherit;font-weight:500;color:var(--fg1);cursor:pointer;border-radius:14px}
.onb-ghost-h:hover{background:var(--d5)}
.onb-addl{list-style:none;margin:0;padding:0 12px 12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
.onb-addl li{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--bs);border-radius:12px}
.onb-al-t{flex:1;min-width:0;display:flex;flex-direction:column}.onb-al-t b{font-weight:500;color:var(--fg1)}.onb-al-t span{color:var(--fg2)}
.onb-none{color:var(--fg3)}
.onb-c .dth{margin-bottom:0}
.onb-c .onb-lv{height:24px}
.onb-hint{margin:0 12px 10px;color:var(--fg3)}
.onb-def{margin:0 12px 10px}
.onb-panes{margin:0 12px 12px;display:grid;grid-template-columns:minmax(300px,380px) minmax(0,1fr);border:1px solid var(--bs);border-radius:12px;overflow:hidden;background:var(--base);min-height:540px}
.onb-panes.one{display:block}
.onb-roster{border-right:1px solid var(--bs);overflow:auto}
.onb-sum{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border-bottom:1px solid var(--bs)}.onb-sum b{font-weight:600;color:var(--fg1)}.onb-sum span{font-size:12px;color:var(--fg3)}
.onb-gh{display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;background:var(--bg1,#fafafa);border-bottom:1px solid var(--bs)}
.onb-row{position:relative;display:flex;gap:10px;width:100%;padding:10px 14px;border:0;border-bottom:1px solid var(--bs);background:var(--base);font:inherit;text-align:left;color:inherit;cursor:pointer}
.onb-row:hover{background:var(--bg1,#fafafa)}
.onb-row.on{background:#f3f3f3;box-shadow:inset 4px 0 0 #b9c4fb}
.onb-row-b{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.onb-row-t{display:flex;align-items:center;gap:8px;min-width:0}.onb-row-t b{flex:1;min-width:0;font-weight:500;color:var(--fg1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.onb-row-t .pl-pill{flex:none}
.onb-row-j{color:var(--fg2);line-height:1.4}.onb-row-s{font-size:12px;color:var(--fg3)}
.onb-addrow{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--bs)}
.onb-empty{padding:14px;color:var(--fg3)}
.onb-detail{min-width:0;padding:16px 20px 18px;overflow:auto}
.onb-dh{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.onb-dh-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.onb-dh-t h2{margin:0;font-size:16px;font-weight:600;color:var(--fg1)}.onb-dh-t span{color:var(--fg2)}
.onb-ban{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;margin-bottom:16px}
.onb-ban.amber{background:#fdf1d3;color:#7a5006}.onb-ban.green{background:#e4f6ec;color:#0c5f3e}
.onb-ban>span:first-of-type{flex:1;min-width:0}
.onb-ban.top{align-items:flex-start}.onb-stuck{display:flex;flex-direction:column;gap:2px}
.onb-swl{font-weight:500}
.onb-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
.onb-cols h3{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:13px;font-weight:600;color:var(--fg1)}
.onb-n{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--accent-sub);color:var(--fg-accent);font-size:12px}
.onb-brief{margin:0 0 12px;line-height:1.9;color:var(--fg1)}
.onb-pick{appearance:none;-webkit-appearance:none;border:0;border-bottom:1px dashed var(--fg-accent);border-radius:0;background:transparent;padding:0 2px;font:inherit;color:var(--fg-accent);cursor:pointer;max-width:100%}
.onb-pick:hover{background:var(--accent-sub-h)}
.onb-field{display:flex;flex-direction:column;gap:6px}.onb-field span{font-weight:500;color:var(--fg1)}
.onb-q{margin:0 0 8px;color:var(--fg1)}
.onb-seg{margin-bottom:12px}
.onb-do{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.onb-do>div{padding:10px 12px;border-radius:10px;background:#f6f7f9}
.onb-do h4{margin:0 0 4px;font-size:12px;font-weight:500;color:var(--fg3)}.onb-do ul{margin:0;padding-left:16px;line-height:1.5;color:var(--fg1)}
.onb-ask{display:flex;align-items:center;flex-wrap:wrap;gap:6px}.onb-ask>span{color:var(--fg2);margin-right:2px}
.onb-chip{border:0;cursor:pointer;font:inherit;font-weight:500;gap:6px;padding:0 10px}.onb-chip.on{background:var(--accent-sub);color:var(--fg-accent)}
.onb-ctx{margin-top:18px;padding-top:14px;border-top:1px solid var(--bs)}
.onb-ch{margin:0 0 10px;font-size:13px;font-weight:600;color:var(--fg1)}
.onb-ctx h4{margin:0 0 8px;font-size:12px;font-weight:500;color:var(--fg3)}
.onb-conn{display:flex;align-items:center;gap:10px;padding:8px 10px;margin-bottom:6px;border:1px solid var(--bs);border-radius:10px}
.onb-ci{flex:none;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:var(--d5);color:var(--fg2)}
.onb-cn{flex:1;min-width:0;display:flex;flex-direction:column}.onb-cn b{font-weight:500;color:var(--fg1)}.onb-cn span{font-size:12px;color:var(--fg3)}
.onb-small{margin:8px 0 0;font-size:12px;color:var(--fg3)}
.onb-log{list-style:none;margin:0 0 6px;padding:0}
.onb-log li{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--bs)}
.onb-log li>i{flex:none;width:6px;height:6px;margin-top:7px;border-radius:50%;background:var(--fg-accent)}
.onb-lg-b{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;color:var(--fg2)}.onb-lg-b b{font-weight:500;color:var(--fg1)}
.onb-lg-b .clamp{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.onb-log li>em{flex:none;font-style:normal;font-size:12px;color:var(--fg3)}
.onb-df{display:flex;align-items:center;justify-content:space-between;margin-top:16px;padding-top:12px;border-top:1px solid var(--bs)}
.onb-acts{display:flex;align-items:center;gap:8px;margin-top:8px}
.onb-p{margin:0 0 8px;line-height:1.5;color:var(--fg2)}
.onb-chips{display:flex;flex-wrap:wrap;gap:6px}
.onb-nudge{margin:10px 12px}.onb-rule{margin:8px 0}
.onb-nudge .rl-act,.onb-rule .rl-act{flex-direction:column;align-items:stretch}
.onb-eh{margin-bottom:20px}
.onb-ehcard{margin-top:12px}.onb-ehcard .empty{padding:40px 0}.onb-ehcard .empty span{max-width:520px;text-align:center;line-height:1.5}
.onb-corner{position:fixed;right:16px;bottom:14px;z-index:20;font-size:12px;color:var(--fg3);background:var(--base);border:1px solid var(--bs);border-radius:100px;padding:4px 10px}
@media (max-width:1180px){.onb-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.onb-cols{grid-template-columns:1fr}.onb-panes{grid-template-columns:1fr}.onb-roster{border-right:0;border-bottom:1px solid var(--bs)}.onb-tiles.four{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (prefers-reduced-motion:reduce){.onb *,.onb-c *{transition:none !important;animation:none !important}}
.persona .persona-ic{width:28px;padding:0;display:inline-grid;place-items:center}
.onb-team{display:grid;place-items:center;width:52px;height:52px;margin-bottom:14px;border-radius:14px;background:var(--base);border:1px solid var(--bs)}
.onb-sum{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center}.onb-sum-ic{grid-row:span 2;width:32px;height:32px;display:grid;place-items:center;border-radius:9px;background:var(--d5)}
.onb-rl-em{background:var(--base)}
/* ---------- onboarding landing: gradient, noise, the emblem, micro animations ---------- */
.onl{position:relative;flex:1;min-height:100%;overflow:hidden;display:grid;place-items:center;background:linear-gradient(124deg,#f1f3fe 12%,#cfd6fc 100%);isolation:isolate}
.onl-bg{position:absolute;inset:0;z-index:-1;pointer-events:none}
.onl-blob{position:absolute;width:46vmax;height:46vmax;border-radius:50%;filter:blur(70px);opacity:.42;animation:onl-drift 26s ease-in-out infinite alternate}
.onl-blob.b1{left:-12%;top:-18%;background:radial-gradient(circle,#c9d2ff 0%,transparent 65%)}
.onl-blob.b2{right:-14%;top:-10%;background:radial-gradient(circle,#f6c6dd 0%,transparent 62%);animation-duration:31s;animation-delay:-6s}
.onl-blob.b3{left:8%;bottom:-26%;background:radial-gradient(circle,#bfead6 0%,transparent 62%);animation-duration:34s;animation-delay:-12s}
.onl-blob.b4{right:4%;bottom:-24%;background:radial-gradient(circle,#ffd9b8 0%,transparent 60%);opacity:.3;animation-duration:29s;animation-delay:-3s}
@keyframes onl-drift{0%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(4%,3%,0) scale(1.08)}100%{transform:translate3d(-3%,5%,0) scale(.96)}}
.onl-grid{position:absolute;inset:-48px;background-image:linear-gradient(rgba(19,30,95,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(19,30,95,.055) 1px,transparent 1px);background-size:48px 48px;-webkit-mask-image:radial-gradient(ellipse 60% 55% at 50% 46%,#000 10%,transparent 72%);mask-image:radial-gradient(ellipse 60% 55% at 50% 46%,#000 10%,transparent 72%);animation:onl-pan 40s linear infinite}
@keyframes onl-pan{to{transform:translate3d(48px,48px,0)}}
.onl-noise{position:absolute;inset:0;opacity:.07;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.onl-spark{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 10px 2px rgba(17,50,238,.35);opacity:0;animation:onl-spark 9s ease-in-out infinite}
@keyframes onl-spark{0%{opacity:0;transform:translate3d(0,14px,0) scale(.6)}25%{opacity:.9}70%{opacity:.5}100%{opacity:0;transform:translate3d(0,-46px,0) scale(1)}}
.onl-c{display:flex;flex-direction:column;align-items:center;gap:14px;padding:40px 24px;margin-top:-52px;text-align:center}
.onl-em{position:relative;width:220px;height:220px;display:grid;place-items:center;margin-bottom:6px}
.onl-mark{position:relative;z-index:2;display:grid;place-items:center;animation:onl-in 1.1s cubic-bezier(.2,.8,.2,1) both,onl-float 7s ease-in-out 1.2s infinite}
@keyframes onl-in{from{opacity:0;transform:scale(.72) rotate(-35deg);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}
@keyframes onl-float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(6deg)}}
.onl-glow{position:absolute;inset:6%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(207,214,252,.6) 38%,transparent 70%);filter:blur(6px);animation:onl-pulse 5.5s ease-in-out infinite}
@keyframes onl-pulse{0%,100%{transform:scale(.92);opacity:.75}50%{transform:scale(1.08);opacity:1}}
.onl-ring{position:absolute;border-radius:50%;border:1px solid rgba(17,50,238,.16);animation:onl-spin 22s linear infinite,onl-fade .9s ease-out .4s both}
.onl-ring.r1{inset:-14%}.onl-ring.r2{inset:-30%;border-style:dashed;border-color:rgba(17,50,238,.1);animation-duration:38s;animation-direction:reverse}
.onl-ring i{position:absolute;top:-3px;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#1132ee;box-shadow:0 0 12px 3px rgba(17,50,238,.45)}
.onl-ring.r2 i{width:4px;height:4px;margin-left:-2px;top:-2px;background:#7b8cff}
@keyframes onl-spin{to{transform:rotate(360deg)}}
@keyframes onl-fade{from{opacity:0}to{opacity:1}}
.onl-h{margin:0;font-size:clamp(40px,5.4vw,76px);line-height:1.05;font-weight:600;letter-spacing:-.025em;color:#131e5f;outline:none}
.onl-h span{display:inline-block;background:linear-gradient(100deg,#131e5f 0%,#131e5f 40%,#1132ee 50%,#131e5f 60%,#131e5f 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:onl-word .9s cubic-bezier(.2,.8,.2,1) both,onl-sheen 2.6s ease-in-out both;animation-delay:calc(.35s + var(--d) * .09s),calc(1.3s + var(--d) * .12s)}
@keyframes onl-word{from{opacity:0;transform:translateY(18px);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}
@keyframes onl-sheen{from{background-position:100% 0}to{background-position:0 0}}
.onl-acts{display:flex;flex-direction:column;align-items:center;padding:12px;margin-top:22px;animation:onl-word .8s cubic-bezier(.2,.8,.2,1) .85s both}
.onl-cta{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 24px;border:0;border-radius:100px;background:#1132ee;color:#fff;font:inherit;font-size:17px;font-weight:500;line-height:1.6;cursor:pointer;box-shadow:0 8px 24px -10px rgba(17,50,238,.7);transition:transform .2s ease,box-shadow .2s ease,background .2s ease}
.onl-cta::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:onl-shine 4.5s ease-in-out 2.2s infinite}
@keyframes onl-shine{0%{left:-40%}22%,100%{left:130%}}
.onl-cta:hover{transform:translateY(-2px);box-shadow:0 14px 30px -10px rgba(17,50,238,.75);background:#0d27c0}
.onl-cta:active{transform:translateY(0)}
.onl-cta:focus-visible,.onl-skip:focus-visible{outline:3px solid rgba(17,50,238,.45);outline-offset:3px}
.onl-cta-ic{display:inline-grid;place-items:center;width:20px;height:20px;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.onl-cta:hover .onl-cta-ic{transform:rotate(90deg) scale(1.1)}
.onl-skip{height:48px;padding:0 20px;border:0;border-radius:100px;background:transparent;color:#1132ee;font:inherit;font-size:17px;font-weight:500;line-height:1.6;cursor:pointer;transition:background .2s ease}
.onl-skip:hover{background:rgba(17,50,238,.07)}
@media (prefers-reduced-motion:reduce){.onl *,.onl *::after{animation:none !important;transition:none !important}.onl-h span{-webkit-text-fill-color:#131e5f}}
.onl .onl-h:focus,.onl .onl-h:focus-visible{outline:none;box-shadow:none}
/* the onboarding questions as a thread */
.onb-thread{display:flex;flex-direction:column;gap:12px;max-width:820px;padding-bottom:8px}
.onb-thread .cmsg{max-width:680px}
.onb-thread .cmsg p{font-size:14px;line-height:1.55}
.onb-av{background:var(--base)}
.onb-q-wrap{display:flex;flex-direction:column;gap:10px}
.onb-ask-t{margin-left:36px;display:flex;flex-direction:column;gap:10px}
.onb-ask-t .onb-tile{animation:onb-rise .38s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 55ms + 60ms)}
.onb-send{display:flex;align-items:center;gap:10px;color:var(--fg3);animation:onb-rise .38s cubic-bezier(.2,.8,.2,1) .25s both}
.onb-m{animation:onb-pop .36s cubic-bezier(.2,.8,.2,1) both}
.cmsg.you.onb-m{flex-direction:column;align-items:flex-end;gap:2px;animation-name:onb-send}
.onb-chg{font-size:12px;padding:0 4px;height:22px}
.onb-dots{display:inline-flex !important;align-items:center;gap:4px;padding:12px 14px !important}
.onb-dots i{width:6px;height:6px;border-radius:50%;background:var(--fg3);animation:onb-dot 1.1s ease-in-out infinite}
.onb-dots i:nth-child(2){animation-delay:.15s}.onb-dots i:nth-child(3){animation-delay:.3s}
.onb-done{max-width:620px}
.onb-names{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px}
.onb-name{gap:6px;animation:onb-rise .38s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 70ms + 120ms)}
@keyframes onb-pop{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
@keyframes onb-send{from{opacity:0;transform:translateX(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes onb-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes onb-dot{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}
@media (prefers-reduced-motion:reduce){.onb-thread *{animation:none !important}}
.chip.onb-name{display:inline-flex;align-items:center;line-height:normal;overflow:visible;font-weight:500}
.chip.onb-chip{display:inline-flex;align-items:center;line-height:normal}
/* Home, Tasks, Inbox (and Agents before setup) at the top of the sidebar, styled like the group headers */
.snav-top{list-style:none;margin:0 0 6px;padding:0;display:flex;flex-direction:column;gap:2px}
.shead.snav-ti{padding:0 8px;border-radius:var(--r-soft);height:30px}
.shead.snav-ti:hover{background:var(--d5)}
.shead.snav-ti.on{background:var(--accent-sub);color:var(--fg-accent)}
.shead.snav-ti>span:not(.snav-badge){flex:1;min-width:0}
.shead.snav-ti .snav-badge{flex:0 0 auto;min-width:20px;height:18px;padding:0 6px;border-radius:9px;background:#b3261e;color:#fff;font-size:11px;font-weight:600;display:inline-grid;place-items:center}
/* demo controls inside the impersonation card: small and quiet */
.imp-demo{display:flex;align-items:center;gap:4px;margin-top:4px;padding-top:6px;border-top:1px solid rgba(17,50,238,.12);font-size:12px;color:var(--fg3)}
.imp-as{flex:1;min-width:0;position:relative;display:flex;align-items:center;gap:4px}
.imp-as>span{flex:none}
.imp-as select{appearance:none;-webkit-appearance:none;min-width:0;flex:1;height:22px;padding:0 16px 0 4px;border:0;border-radius:6px;background:transparent;font:inherit;font-size:12px;color:var(--fg2);cursor:pointer}
.imp-as select:hover{background:rgba(255,255,255,.5)}
.imp-as select:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.imp-as svg{position:absolute;right:4px;pointer-events:none;color:var(--fg3)}
.imp-rs{flex:none;width:22px;height:22px;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--fg3);cursor:pointer}
.imp-rs:hover{background:rgba(255,255,255,.5);color:var(--fg2)}
.imp-rs:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
/* Set up your team: a plain list, one agent in one column, the bar pinned at the bottom */
.onb-c2{flex:1;min-height:0;display:flex;flex-direction:column}
.onb-c2 h1:focus{outline:none}
.onb-top{flex:none;display:flex;align-items:center;gap:12px;height:60px;padding:0 16px;border-bottom:1px solid var(--bs);background:var(--base)}
.onb-top-em{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;border:1px solid var(--bs)}
.onb-top h1{margin:0;font-size:16px;font-weight:600;color:var(--fg1)}
.onb-top-n{color:var(--fg2)}
.onb-split{flex:1;min-height:0;display:grid;grid-template-columns:300px minmax(0,1fr)}
.onb-list{border-right:1px solid var(--bs);overflow:auto;padding:14px 10px;background:var(--base)}
.onb-list-h{margin:0 6px 8px;font-size:13px;font-weight:600;color:var(--fg1)}
.onb-list ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.onb-li{display:flex;align-items:center;gap:10px;width:100%;padding:8px 8px;border:0;border-radius:10px;background:transparent;font:inherit;text-align:left;color:inherit;cursor:pointer}
.onb-li:hover{background:var(--d5)}
.onb-li.on{background:var(--accent-sub)}
.onb-li-t{flex:1;min-width:0;display:flex;flex-direction:column}.onb-li-t b{font-weight:500;color:var(--fg1)}.onb-li-t span{font-size:12px;color:var(--fg3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.onb-more2{margin-top:10px;padding:0 4px}.onb-more2 ul{margin-top:6px}
.onb-more2 .onb-addrow{border:0;padding:6px 4px}
.onb-teamdef{display:flex;align-items:center;gap:10px;margin:14px 4px 0;padding:10px 12px;border:1px solid var(--bs);border-radius:12px}
.onb-teamdef>span{flex:1;min-width:0;display:flex;flex-direction:column}.onb-teamdef b{font-weight:500;color:var(--fg1)}.onb-teamdef>span>span{font-size:12px;color:var(--fg3)}
.onb-pane{min-width:0;min-height:0;display:flex;flex-direction:column;background:#f7f7f8}
.onb-ph{flex:none;display:flex;align-items:center;gap:12px;height:64px;padding:0 20px;border-bottom:1px solid var(--bs);background:var(--base)}
.onb-ph-em{width:36px;height:36px;display:grid;place-items:center;border-radius:50%;border:1px solid var(--bs)}
.onb-ph-t{min-width:0;display:flex;flex-direction:column}.onb-ph-t b{font-size:15px;font-weight:600;color:var(--fg1)}.onb-ph-t span{font-size:12px;color:var(--fg3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:420px}
.onb-pb{flex:1;min-height:0;overflow:auto;padding:24px 24px 32px}
.onb-pin{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.onb-sc{border:1px solid var(--bs);border-radius:16px;background:var(--base);padding:18px 20px}
.onb-sc-h{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.onb-sc-ic{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--d5);color:var(--fg2)}
.onb-sc-t{display:flex;flex-direction:column}.onb-sc-t h3{margin:0;font-size:15px;font-weight:500;color:var(--fg1)}.onb-sc-t span{color:var(--fg2)}
.onb-sc-b{display:flex;flex-direction:column;gap:12px}
.onb-sc-b .onb-seg{align-self:flex-start;margin:0}
.onb-do1 h4{margin:0 0 4px;font-size:12px;font-weight:500;color:var(--fg3)}.onb-do1 ul{margin:0;padding-left:18px;line-height:1.55;color:var(--fg1)}
.onb-sc-b .onb-brief{margin:0}
.onb-sc-b .onb-conn{margin:0}
.onb-sc-b .onb-small{margin:0}
.onb-sc-b>.btn-ter{align-self:flex-start}
.onb-bar{flex:none;display:flex;align-items:center;gap:12px;height:60px;padding:0 16px;border-top:1px solid var(--bs);background:var(--base)}
.onb-bar-n{color:var(--fg3)}
@media (max-width:1100px){.onb-split{grid-template-columns:1fr}.onb-list{border-right:0;border-bottom:1px solid var(--bs);max-height:220px}.onb-top-n{display:none}}
.app-home .hub-top{margin-bottom:16px}
/* the agent builder uses the Set up your team cards */
.bx-cards{display:flex;flex-direction:column;gap:16px}
.bx-cards .onb-sc-h{position:relative}
.bx-aside{margin-left:auto}
.bx-sub{margin:4px 0 0;font-size:12px;font-weight:500;color:var(--fg3)}
.bx-cards .bx-tpl{margin-top:0}
.bx-cards .ag-docs{margin:0}
/* the builder with the templates on the left, like Set up your team */
.bx-split{flex:1;min-height:0;display:grid;grid-template-columns:300px minmax(0,1fr)}
.bx-split .bx-body{min-height:0;overflow:auto}
.bx-tlist{display:flex;flex-direction:column;min-height:0}
.bx-tlist ul{flex:1;min-height:0;overflow:auto}
.bx-tq{margin:0 4px 10px;width:auto}
.bx-tic{flex:none;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:#e4f6f1;color:#0f766e}
.bx-tic.blank{background:var(--d5);color:var(--fg2)}
.imp-demo{flex-direction:column;align-items:stretch}
.imp-row{display:flex;align-items:center;gap:4px}
@media (max-width:1100px){.bx-split{grid-template-columns:1fr}.bx-tlist{max-height:240px;border-right:0;border-bottom:1px solid var(--bs)}}
.bx:has(> .bx-split){overflow:hidden}
.bx-split .bx-body{display:block}
.bx-split .bx-in{margin:0 auto}
/* cards, take two: a header above a hairline, option cards for the level, one responsibility panel */
.onb-sc{padding:0;border-radius:16px;overflow:hidden}
.onb-sc-h{margin:0;padding:16px 20px;border-bottom:1px solid var(--bs)}
.onb-sc-ic{width:32px;height:32px;border-radius:9px}
.onb-sc-t h3{font-size:14px;font-weight:600}
.onb-sc-t span{font-size:13px;color:var(--fg3)}
.onb-sc-b{padding:16px 20px 20px;gap:16px}
.lv-pick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.lv-opt{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 14px;border:1px solid var(--bs);border-radius:12px;background:var(--base);font:inherit;text-align:left;color:inherit;cursor:pointer;transition:border-color .15s,background .15s,box-shadow .15s}
.lv-opt:hover{border-color:var(--bst)}
.lv-opt.on{border-color:var(--accent);background:var(--accent-sub-h);box-shadow:0 0 0 1px var(--accent) inset}
.lv-opt:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.lv-top{display:flex;align-items:center;justify-content:space-between;width:100%}
.lv-n{font-size:11px;font-weight:500;letter-spacing:.02em;color:var(--fg3)}
.lv-opt.on .lv-n{color:var(--fg-accent)}
.lv-rd{width:16px;height:16px;border-radius:50%;border:1.5px solid var(--bst);display:grid;place-items:center}
.lv-opt.on .lv-rd{border-color:var(--accent)}.lv-rd i{width:8px;height:8px;border-radius:50%;background:var(--accent)}
.lv-opt b{font-size:14px;font-weight:600;color:var(--fg1)}
.lv-s{font-size:12px;line-height:1.4;color:var(--fg2)}
.rsp{border-radius:12px;background:#f6f7f9;padding:4px 14px}
.rsp-row{display:flex;align-items:flex-start;gap:12px;padding:10px 0}
.rsp-row+.rsp-row{border-top:1px solid var(--bs)}
.rsp-who{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--base);border:1px solid var(--bs)}
.rsp-who.you{background:var(--avatar-bg,#6068e8);border-color:transparent;color:#fff;font-size:11px;font-weight:600}
.rsp-t{display:flex;flex-direction:column;gap:2px;min-width:0}.rsp-t b{font-size:13px;font-weight:600;color:var(--fg1)}.rsp-t span{line-height:1.5;color:var(--fg2)}
.ask-b{display:flex;flex-direction:column;gap:10px;padding-top:4px}
.ask-t{display:flex;flex-direction:column;gap:2px}.ask-t b{font-size:13px;font-weight:600;color:var(--fg1)}.ask-t span{font-size:12px;color:var(--fg3)}
.ask-chips{display:flex;flex-wrap:wrap;gap:8px}
.ask-c{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border:1px solid var(--bs);border-radius:100px;background:var(--base);font:inherit;font-size:13px;font-weight:500;color:var(--fg2);cursor:pointer;transition:background .12s,border-color .12s,color .12s}
.ask-c:hover{border-color:var(--bst)}
.ask-c.on{background:var(--accent-sub);border-color:transparent;color:var(--fg-accent)}
.ask-c:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
/* connections read as one list inside a card */
.onb-sc-b .onb-conn{border:0;border-radius:0;padding:10px 0;border-bottom:1px solid var(--bs)}
.onb-sc-b .onb-conn:last-of-type{border-bottom:0}
.onb-sc-b .onb-small{color:var(--fg3)}
@media (max-width:900px){.lv-pick{grid-template-columns:1fr}}
/* personalization card */
.pz{display:flex;align-items:flex-start;gap:16px}
.pz-prev{flex:none;width:64px;height:64px;border-radius:16px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 10%,#fff);border:1px solid color-mix(in srgb,var(--c) 22%,#fff);transition:background .2s,border-color .2s}
.pz-f{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
.pz-name{display:flex;flex-direction:column;gap:6px}.pz-name>span,.pz-col>span{font-size:12px;font-weight:500;color:var(--fg3)}
.pz-name input{height:36px;padding:0 12px;border:1px solid var(--bs);border-radius:10px;font:inherit;font-size:14px;color:var(--fg1);background:var(--base)}
.pz-name input:focus{outline:2px solid var(--accent);outline-offset:0;border-color:transparent}
.pz-col{display:flex;flex-direction:column;gap:8px}
.pz-sw{display:flex;flex-wrap:wrap;gap:8px}
.pz-c{position:relative;width:28px;height:28px;border-radius:50%;border:0;padding:0;background:transparent;cursor:pointer;display:grid;place-items:center}
.pz-c i{position:absolute;inset:3px;border-radius:50%;background:var(--c);transition:inset .12s}
.pz-c.on{box-shadow:0 0 0 2px var(--base),0 0 0 4px var(--c)}
.pz-c.on i{inset:0}
.pz-c svg{position:relative;color:#fff}
.pz-c:hover i{inset:1px}
.pz-c:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
.pz-job{margin:0;color:var(--fg3)}
/* filtering the templates */
.bx-tqrow{display:flex;align-items:center;gap:4px;margin:0 4px 10px}
.bx-tqrow .bx-tq{flex:1;margin:0}
.bx-tqrow .xm .ibtn{position:relative}
.bx-tf{display:flex;flex-direction:column;gap:6px;max-height:420px;overflow:auto;min-width:260px}
.bx-tf-o{border:0;background:transparent;font:inherit;width:100%;text-align:left}
.bx-tf-o span{flex:1;min-width:0}.bx-tf-o>svg:first-child{color:var(--fg3)}.bx-tf-o em{font-style:normal;font-size:12px;color:var(--fg3)}.bx-tf-o svg{color:var(--fg-accent)}
.bx-tf-o.on{color:var(--fg-accent)}
.bx-tfa{display:flex;align-items:center;gap:8px;margin:-2px 6px 10px}
.bx-tfc{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 4px 0 10px;border-radius:100px;background:var(--accent-sub);color:var(--fg-accent);font-size:12px;font-weight:500}
.bx-tfc button{width:18px;height:18px;border:0;border-radius:50%;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer}.bx-tfc button:hover{background:rgba(17,50,238,.12)}
.bx-tfn{font-size:12px;color:var(--fg3)}
/* View all skills and connectors */
.bx-lib-t{align-self:flex-start}.bx-lib-t svg.up{transform:rotate(180deg)}
.lib{border:1px solid var(--bs);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px;background:var(--base)}
.lib-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.lib-seg em{font-style:normal;font-size:12px;color:var(--fg3);margin-left:4px}
.lib-q{flex:1;min-width:180px}
.lib-l{list-style:none;margin:0;padding:0;max-height:280px;overflow:auto}
.lib-r{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid var(--bs)}
.lib-r:last-child{border-bottom:0}
.lib-ic{flex:none;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:var(--d5);color:var(--fg2)}
.lib-t{flex:1;min-width:0;display:flex;flex-direction:column}.lib-t b{font-weight:500;color:var(--fg1)}.lib-t span{font-size:12px;color:var(--fg3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* the Agents column */
.rc-body{flex:1;min-height:0;display:flex;gap:8px}
.rc-body>.canvas{flex:1;min-width:0}
.ag-cta{position:relative}
.ag-cta.on{background:var(--accent-sub)}
.ag-cta-b{min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#b3261e;color:#fff;font-size:11px;font-weight:600;display:inline-grid;place-items:center}
.dk{flex:none;width:380px;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:4px 4px 12px}
.dk h2{margin:0;font-size:16px;font-weight:600;color:var(--fg1);outline:none}
.dk-h{display:flex;align-items:center;gap:6px;height:40px;padding:0 4px 0 8px}
.dk-card{display:flex;align-items:center;gap:12px;width:100%;padding:14px 14px;border:1px solid var(--bs);border-radius:14px;background:var(--base);font:inherit;text-align:left;color:inherit;cursor:pointer;transition:border-color .12s,box-shadow .12s}
.dk-card:hover{border-color:var(--bst);box-shadow:0 2px 10px rgba(0,0,0,.04)}
.dk-card:focus-visible,.dk-row:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.dk-card>svg:last-child{flex:none;color:var(--fg3)}
.dk-ic{flex:none;width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:var(--d5);color:var(--fg2)}
.dk-ct{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.dk-ct b{font-weight:600;color:var(--fg1)}.dk-ct span{color:var(--fg2);line-height:1.45}.dk-ct .dk-ct-m{font-size:12px;color:var(--fg3)}
.dk-card .pl-pill{flex:none}
.dk-sec{margin:8px 8px 0;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--fg3)}
.dk-cards{display:flex;flex-direction:column;gap:8px}
.dk-sum{margin:0 8px 4px;line-height:1.5;color:var(--fg2)}
.dk-list{list-style:none;margin:0;padding:0}
.dk-row{display:flex;align-items:center;gap:12px;width:100%;padding:10px 8px;border:0;border-radius:10px;background:transparent;font:inherit;text-align:left;color:inherit;cursor:pointer}
.dk-row:hover{background:var(--d5)}
.dk-row-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.dk-row-t b{font-weight:500;color:var(--fg1)}.dk-row-t span{color:var(--fg2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dk-row em{flex:none;font-style:normal;font-size:12px;color:var(--fg3)}
.dk-more{align-self:flex-start;margin-left:8px}
.dk-empty{margin-top:24px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 24px;border:1px dashed var(--bst);border-radius:16px;background:var(--base);text-align:center}
.dk-empty-em{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;border:1px solid var(--bs);margin-bottom:4px}
.dk-empty b{font-size:15px;color:var(--fg1)}.dk-empty span{color:var(--fg2);line-height:1.5}
.dk-empty .btn{margin-top:8px}
@media (max-width:1180px){.dk{width:320px}}
/* Agent work view on the Claims page */
.cl-tab svg.emblem{display:inline-block;vertical-align:-2px;margin-right:4px}
.cl-agf{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.cl-agf-l{font-size:12px;color:var(--fg3);margin-right:2px}
.cl-agf-c{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid var(--bs);border-radius:100px;background:var(--base);font:inherit;font-size:13px;color:var(--fg2);cursor:pointer}
.cl-agf-c:hover{border-color:var(--bst)}
.cl-agf-c.on{background:var(--accent-sub);border-color:transparent;color:var(--fg-accent)}
.cl-agf-c em{font-style:normal;font-size:12px;color:var(--fg3)}.cl-agf-c.on em{color:var(--fg-accent)}
.cltbl .exp .ibtn svg{transition:transform .12s}.cltbl .exp .ibtn svg.rot{transform:rotate(-90deg)}
.cl-agf{margin:0 0 10px 12px}
/* the agent page */
.adp-h{display:flex;align-items:center;gap:12px;padding:4px 4px 16px}
.adp-em{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--bs);background:var(--base)}
.adp-t{min-width:0;display:flex;flex-direction:column;gap:2px}
.adp-tl{display:flex;align-items:center;gap:10px}.adp-tl h1{margin:0;font-size:20px;font-weight:600;color:var(--fg1)}
.adp-d{color:var(--fg2);max-width:720px}
.adp-menu{min-width:180px}.adp-menu .xm-ck{border:0;background:transparent;font:inherit;width:100%;text-align:left}.adp-menu .xm-ck.danger{color:#b3261e}
.adp-setw{padding:8px 0 24px}
.adp-set{margin:0 auto}
.adp-kv{display:flex;flex-direction:column;gap:2px}.adp-kv span{font-size:12px;color:var(--fg3)}.adp-kv b{font-weight:500;color:var(--fg1);display:flex;align-items:center;gap:8px}
.adp-sw{width:14px;height:14px;border-radius:50%;display:inline-block}
.adp-lv{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border-radius:12px;background:var(--accent-sub-h);border:1px solid var(--accent)}.adp-lv-n{font-size:11px;font-weight:500;color:var(--fg-accent)}.adp-lv b{font-size:14px;color:var(--fg1)}.adp-lv span:last-child{font-size:12px;color:var(--fg2)}
.adp-instr p{margin:0 0 6px;line-height:1.55;color:var(--fg1)}
.bx-split.one{grid-template-columns:minmax(0,1fr)}
.onb-sc:not(:has(.onb-sc-b)) .onb-sc-h{border-bottom:0}
.adp-h .btn,.agd .dth-r .btn,.adp-set .btn-ter{gap:6px}
/* the agent page, after the project page layout: a title block, metrics, then tabs beside a fixed settings column */
.adp-h{align-items:flex-start;padding:8px 4px 20px}
.adp-tl h1{font-size:26px;letter-spacing:-.01em}
.adp-d{margin:6px 0 0;font-size:14px;color:var(--fg2);max-width:760px}
.adp-grid{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:20px;align-items:start}
.adp-left{min-width:0}
.adp-left .dth{padding-left:0}
.agd .adp-left .dt-box{margin-left:0;margin-right:0}
.agd .adp-left .rl-box{margin-left:0;margin-right:0}
.adp-side{position:sticky;top:0;align-self:start}
.adp-sc{border:1px solid var(--bs);border-radius:16px;background:var(--base);overflow:hidden}
.adp-si{padding:14px 18px}
.adp-si+.adp-si{border-top:1px solid var(--bs)}
.adp-si-h{display:flex;align-items:center;gap:8px;min-height:28px}
.adp-si-h h3{flex:1;min-width:0;margin:0;font-size:14px;font-weight:500;color:var(--fg2)}
.adp-chip{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border-radius:8px;background:var(--d5);font-size:12px;color:var(--fg2);white-space:nowrap}
.adp-chip .adp-sw{width:10px;height:10px}
.adp-pen{width:28px;height:28px}
.adp-si-t{margin:4px 0 0;font-size:13px;line-height:1.5;color:var(--fg2);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
@media (max-width:1200px){.adp-grid{grid-template-columns:1fr}.adp-side{position:static}}
.agd .adp-h{padding:8px 12px 20px}
.agd .adp-grid{margin:16px 12px 12px}
/* a suggested agent in the Agents column */
.dk-offer{display:flex;flex-direction:column;gap:8px;padding:14px 16px;border:1px solid #c9d2fb;border-radius:14px;background:linear-gradient(180deg,#f5f7ff,#ffffff)}
.dk-offer.done{border-color:#bfe3cf;background:linear-gradient(180deg,#f1faf5,#ffffff)}
.dk-of-h{display:flex;align-items:center;gap:8px}.dk-of-h .ibtn{margin-left:auto;width:26px;height:26px}
.dk-of-em{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--base);border:1px solid var(--bs)}
.dk-of-k{font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--fg3)}
.dk-of-t{font-size:15px;font-weight:600;color:var(--fg1)}
.dk-offer p{margin:0;line-height:1.5;color:var(--fg2)}
.dk-of-ck{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.dk-of-ck li{display:flex;align-items:center;gap:8px;color:var(--fg1)}.dk-of-ck svg{color:#2f9e44}
.dk-of-ck.plain li::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--fg-accent);margin:0 4px}
.dk-of-pg{display:flex;flex-direction:column;gap:6px}.dk-of-pg span{font-size:12px;color:var(--fg3)}
.dk-of-a{display:flex;align-items:center;gap:8px;margin-top:4px}
/* Claims: micro interactions and motion, only when motion is welcome */
@media (prefers-reduced-motion:no-preference){
@keyframes mx-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes mx-fade{from{opacity:0}to{opacity:1}}
@keyframes mx-open{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@keyframes mx-pop{0%{opacity:0;transform:scale(.55)}65%{opacity:1;transform:scale(1.14)}100%{transform:scale(1)}}
@keyframes mx-done{0%{box-shadow:0 0 0 0 rgba(47,158,68,.35);border-color:rgba(47,158,68,.55)}100%{box-shadow:0 0 0 8px rgba(47,158,68,0)}}
@keyframes mx-bar{from{opacity:0;transform:translate(-50%,16px) scale(.98)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@keyframes mx-toast{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes mx-pop-in{from{opacity:0;transform:scale(.97) translateY(-4px)}to{opacity:1;transform:none}}
@keyframes mx-shine{0%{background-position:130% 0}100%{background-position:-130% 0}}
@keyframes mx-leave{0%{opacity:1;transform:none}100%{opacity:0;transform:translateX(28px)}}
/* opening a claim */
.clpage .myctx .mypanel{animation:mx-open .3s cubic-bezier(.2,.8,.2,1)}
.clpage .mypanel .mp-l{animation:mx-fade .35s ease-out}
.clpage .mypanel .st{animation:mx-rise .34s cubic-bezier(.2,.8,.2,1) both}
.clpage .mypanel .st:nth-child(2){animation-delay:.07s}.clpage .mypanel .st:nth-child(3){animation-delay:.14s}
/* accepting a step: the next one rises in, the done one flashes and its check pops */
.st-active .st-card{animation:mx-rise .3s cubic-bezier(.2,.8,.2,1)}
.st-card.done{animation:mx-done .9s ease-out}
.st-card.done .st-slim svg{animation:mx-pop .42s cubic-bezier(.2,.8,.2,1)}
.st-ok{animation:mx-rise .3s ease-out .08s both}
/* rows that appear when a group opens, and a resolved claim sliding out */
.clpage .clrow{animation:mx-fade .24s ease-out}
.clpage .clrow.leaving td,.clpage .myctx.leaving td{animation:mx-leave .55s cubic-bezier(.4,0,.6,1) forwards;pointer-events:none}
/* bars, popovers, filters and toasts ease in */
.clpage .bulk,.bulk{animation:mx-bar .28s cubic-bezier(.2,.8,.2,1)}
.toast{animation:mx-toast .26s cubic-bezier(.2,.8,.2,1)}
.apo{animation:mx-pop-in .18s ease-out;transform-origin:top left}
.cl-filter,.cl-agf{animation:mx-rise .22s ease-out}
/* the agent at work, and results that are ready */
.wtag.working{background-image:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.85) 50%,transparent 70%);background-size:250% 100%;background-repeat:no-repeat;animation:mx-shine 2.6s linear infinite}
.wtag.ready{animation:mx-pop .38s cubic-bezier(.2,.8,.2,1)}
/* small controls feel pressable */
.cl-tab{transition:background-color .16s,color .16s}
.cl-agf-c{transition:background-color .14s,border-color .14s,color .14s,transform .08s}.cl-agf-c:active{transform:scale(.96)}
.clpage .cb{transition:background-color .12s,border-color .12s,box-shadow .12s,transform .1s}.clpage .cb:active{transform:scale(.88)}
.clpage .btn{transition:background-color .14s,border-color .14s,box-shadow .14s,transform .08s}.clpage .btn:active:not(:disabled){transform:scale(.97)}
.vbtn{transition:color .14s,background-color .14s,opacity .14s,transform .1s}.vbtn:active{transform:scale(.86)}.vbtn.on svg{animation:mx-pop .32s ease-out}
.st-chip.st-more svg{transition:transform .18s}.st-chip.st-more svg.up{transform:rotate(180deg)}
.mytbl .exp .ibtn svg,.cltbl .exp .ibtn svg{transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.clpage .ibtn{transition:background-color .12s,transform .08s}.clpage .ibtn:active{transform:scale(.92)}
}
/* customize an agent from its detail in the Agents column */
.dk-cz{border:1px solid var(--bs);border-radius:14px;background:var(--base);padding:4px 0;margin:0 0 4px}
.dk-cz-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px 6px}.dk-cz-h b{font-weight:600;color:var(--fg1)}
.dk-cz-r{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto;column-gap:10px;align-items:center;width:100%;padding:8px 14px;border:0;border-top:1px solid var(--bs);background:transparent;font:inherit;text-align:left;color:inherit;cursor:pointer}
.dk-cz-r:hover{background:var(--d5)}
.dk-cz-r:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.dk-cz-l{grid-column:1;font-size:12px;color:var(--fg3)}
.dk-cz-v{grid-column:1;color:var(--fg1);line-height:1.45}
.dk-cz-r>svg{grid-column:2;grid-row:1 / span 2;color:var(--fg3)}
/* bulk assign: agents first, one choice, create an agent */
.apo.apo2{width:340px;max-height:460px}
.apo-hd{padding:12px 14px 0}.apo-hd b{font-weight:600;color:var(--fg1)}
.apo2 .apo-s{margin:10px 10px 6px}
.apo2 .apo-s input{flex:1;min-width:0;border:0;background:transparent;font:inherit;color:var(--fg1);outline:none}
.apo-sec{display:flex;align-items:center;gap:6px;padding:10px 14px 4px;font-size:12px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--fg3)}
.apo2 .apo-row{width:100%;height:auto;min-height:44px;padding:6px 12px;border:0;background:transparent;font:inherit;text-align:left;color:inherit;border-radius:10px;margin:0 4px;width:calc(100% - 8px)}
.apo2 .apo-row:hover:not(:disabled){background:var(--d5)}
.apo2 .apo-row.on{background:var(--accent-sub)}
.apo2 .apo-row.off{opacity:.5;cursor:not-allowed}
.apo2 .apo-row:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.apo-em{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--bs);background:var(--base)}
.apo-em.new{border-style:dashed;color:var(--fg-accent)}
.apo-t{flex:1;min-width:0;display:flex;flex-direction:column}
.apo2 .apo-n{font-weight:500}
.apo-m{font-size:12px;color:var(--fg3)}
.apo-new .apo-n{color:var(--fg-accent)}.apo-new>svg{color:var(--fg3)}
.apo-rd{flex:none;width:16px;height:16px;border-radius:50%;border:1.5px solid var(--bst);display:grid;place-items:center}
.apo-rd.on{border-color:var(--accent)}.apo-rd i{width:8px;height:8px;border-radius:50%;background:var(--accent)}
.apo-none.sm{padding:6px 14px;text-align:left}
.apo-f{flex:none;display:flex;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid var(--bs);background:var(--base)}
.apo-f .btn.primary{max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Permissions and the other settings cards */
.pm-l{display:flex;flex-direction:column}
.pm-r{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--bs)}.pm-r:last-child{border-bottom:0}
.pm-t{flex:1;min-width:0;color:var(--fg1)}
.pm-s{font-size:13px;color:var(--fg3)}.pm-s.on{color:var(--fg2)}
.cf-opts{display:flex;flex-direction:column;gap:8px}
.cf-o{display:flex;align-items:center;gap:10px;color:var(--fg1);cursor:pointer}
.cf-o input[type=radio]{width:16px;height:16px;accent-color:var(--accent);margin:0}
.cf-cks{display:flex;gap:20px;flex-wrap:wrap;padding-top:4px}
.cf-auto{display:flex;align-items:center;gap:12px}
.cf-sel{flex:1;min-width:0;height:36px;padding:0 10px;border:1px solid var(--bs);border-radius:10px;background:var(--base);font:inherit;color:var(--fg1)}
/* the team, as stacked tiles inside the reply */
.onb-done{max-width:680px}
.onb-tl{display:flex;flex-direction:column;gap:8px;margin:4px 0 6px}
.onb-t2{border:1px solid var(--bs);border-radius:12px;background:var(--base);padding:10px 12px;transition:opacity .15s,border-color .15s}
.onb-t2.excl{opacity:.55}
.onb-t2-r{display:flex;align-items:flex-start;gap:12px}
.onb-t2-em{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--bs)}
.onb-t2-x{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.onb-t2-x b{font-weight:600;color:var(--fg1)}.onb-t2-x span{color:var(--fg2);line-height:1.45}.onb-t2-x em{font-style:normal;font-size:12px;color:var(--fg3)}
.onb-t2-r .btn{flex:none;gap:6px}
.onb-t2-how{margin:4px 0 0 44px;font-size:13px;height:24px;padding:0 4px;gap:4px}.onb-t2-how svg.up{transform:rotate(180deg)}
.onb-t2-more{margin:6px 0 2px 48px;padding-top:8px;border-top:1px solid var(--bs);color:var(--fg2);line-height:1.5}
.onb-t2-more ol{margin:0 0 6px;padding-left:18px}.onb-t2-more p{margin:0 0 4px}
.onb-t2.add{border-style:dashed;padding:0}
.onb-t2-addh{display:flex;align-items:center;gap:8px;width:100%;padding:10px 12px;border:0;background:none;font:inherit;font-weight:500;color:var(--fg1);cursor:pointer;border-radius:12px}.onb-t2-addh:hover{background:var(--d5)}
.onb-addl.one{grid-template-columns:1fr;padding:0 10px 10px}
@media (prefers-reduced-motion:no-preference){.onb-t2{animation:onb-rise .38s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i, 0) * 70ms + 120ms)}}
.cmsg.agent .onb-t2-more p,.cmsg.agent .onb-tl p{background:none;border:0;padding:0;border-radius:0;max-width:none}
.onb-t2-more p{margin:0 0 4px}
.cmsg.agent .onb-t2-more p,.onb-t2-more ol{font-size:13px;line-height:1.5;color:var(--fg2)}
/* the setup conversation in the sidebar, under Agents */
.snav-sub{list-style:none;margin:-4px 0 8px 22px;padding:0 0 0 10px;border-left:1px solid var(--bs)}
.snav-th{display:flex;align-items:center;gap:8px;width:100%;height:28px;padding:0 8px;border:0;border-radius:var(--r-soft);background:transparent;font:inherit;font-size:13px;color:var(--fg2);cursor:pointer;text-align:left}
.snav-th:hover{background:var(--d5)}
.snav-th.on{background:var(--accent-sub);color:var(--fg-accent)}
.snav-th span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* the conversation sits in the middle, and the team reply fills its width */
.hub.onb{margin-left:auto;margin-right:auto;max-width:880px;width:100%}
.onb-thread{max-width:none}
.onb-thread .cmsg.agent:has(.onb-done){max-width:none}
.onb-thread .cmsg.agent .onb-done{max-width:none;flex:1;min-width:0}
/* the team in the reply: one list, aligned rows */
.onb-done{padding:16px 18px}
.tm-h{display:flex;flex-direction:column;gap:2px;margin-bottom:12px}
.cmsg.agent .tm-h .cmsg-t{margin:0}
.tm-sub{font-size:13px;color:var(--fg3)}
.tm-l{list-style:none;margin:0;padding:0;border:1px solid var(--bs);border-radius:12px;background:var(--base);overflow:hidden}
.tm-r+.tm-r{border-top:1px solid var(--bs)}
.tm-row{display:grid;grid-template-columns:36px minmax(0,1fr) auto auto;align-items:center;column-gap:12px;padding:12px 14px}
.tm-r.excl .tm-em,.tm-r.excl .tm-x{opacity:.5}
.tm-em{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--bs);background:var(--base)}
.tm-em.add{border-style:dashed;color:var(--fg-accent);width:28px;height:28px}
.tm-x{min-width:0;display:flex;flex-direction:column;gap:1px}
.tm-x b{font-weight:600;color:var(--fg1)}
.tm-job{color:var(--fg2);font-size:13px;line-height:1.4}
.tm-run{display:flex;align-items:center;gap:5px;margin-top:2px;font-size:12px;color:var(--fg3)}
.tm-how{font-size:13px;height:28px;padding:0 6px;gap:4px;white-space:nowrap}.tm-how svg{transition:transform .15s}.tm-how svg.up{transform:rotate(180deg)}
.tm-sw{display:flex;align-items:center}
.tm-d{display:grid;gap:8px;margin:0 14px 12px 62px;padding:10px 12px;border-radius:10px;background:#f6f7f9;font-size:13px;color:var(--fg2);line-height:1.5}
.tm-d>div{display:flex;flex-direction:column;gap:2px}
.tm-dl{font-size:11px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--fg3)}
.tm-d ol{margin:0;padding-left:18px}
.tm-addh{display:flex;align-items:center;gap:12px;width:100%;padding:10px 14px;border:0;background:transparent;font:inherit;font-weight:500;color:var(--fg-accent);cursor:pointer;text-align:left}
.tm-addh:hover{background:var(--d5)}.tm-addh>svg:last-child{margin-left:auto;color:var(--fg3);transition:transform .15s}.tm-addh>svg.up{transform:rotate(180deg)}
.tm-more{list-style:none;margin:0;padding:0 14px 10px}
.tm-more li{display:grid;grid-template-columns:36px minmax(0,1fr) auto;align-items:center;column-gap:12px;padding:8px 0;border-top:1px solid var(--bs)}
.tm-more .btn{gap:6px}
.tm-f{margin:12px 0 0;font-size:13px;color:var(--fg2)}.tm-f b{color:var(--fg1);font-weight:600}
.cmsg.agent .onb-done .tm-f,.cmsg.agent .onb-done .tm-h p{background:none;border:0;padding:0}
.onb-done .cmsg-acts{margin-top:12px;padding-top:12px;border-top:1px solid var(--bs)}
@media (prefers-reduced-motion:no-preference){.tm-r{animation:onb-rise .36s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i, 0) * 60ms + 100ms)}.tm-d{animation:onb-rise .25s ease-out}}
@media (max-width:760px){.tm-row{grid-template-columns:36px minmax(0,1fr) auto}.tm-how{grid-column:2;justify-self:start;padding-left:0}.tm-d{margin-left:14px}}
/* the collapsed sidebar: an icon rail */
.shell.navoff{grid-template-columns:60px minmax(0,1fr)}
.rail{display:none}
.navoff .rail{display:flex;flex-direction:column;align-items:center;min-height:0;padding:10px 0 10px}
.rail-logo{flex:none;width:40px;height:40px;display:grid;place-items:center;border:0;background:transparent;border-radius:10px;color:var(--fg1);cursor:pointer;margin-bottom:6px}
.rail-logo:hover{background:var(--d5)}
.rail-scroll{flex:1;min-height:0;width:100%;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;align-items:center;scrollbar-width:none}
.rail-scroll::-webkit-scrollbar{display:none}
.rail ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-items:center;gap:2px}
.rail-g{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%}
.rail-div{width:28px;height:1px;background:var(--bst);margin:12px 0 8px}
.rail-gh{width:40px;height:30px;display:grid;place-items:center;color:var(--fg3);opacity:.7}
.rail-i{position:relative;width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:10px;background:transparent;color:var(--fg2);cursor:pointer;transition:background-color .12s,color .12s}
.rail-i:hover{background:var(--d5);color:var(--fg1)}
.rail-i.on{background:var(--accent-sub);color:var(--fg-accent)}
.rail-i:focus-visible,.rail-logo:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.rail-dot{position:absolute;top:6px;right:5px;width:9px;height:9px;border-radius:50%;box-shadow:0 0 0 2px var(--tonal)}
.rail-dot.peach{background:var(--dot-peach)}.rail-dot.blue{background:var(--dot-blue)}
.rail-badge{position:absolute;top:3px;right:1px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#b3261e;color:#fff;font-size:10px;font-weight:600;display:grid;place-items:center;box-shadow:0 0 0 2px var(--tonal)}
.rail-foot{flex:none;display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:8px}
.rail-i.imp{background:var(--imp-bg);color:var(--fg1)}
/* names on hover and focus */
.rail-tip{position:fixed;left:62px;transform:translateY(-50%);white-space:nowrap;padding:4px 8px;border-radius:6px;background:var(--toast-bg);color:var(--toast-fg);font-size:12px;font-weight:500;pointer-events:none;z-index:60;box-shadow:0 4px 12px rgba(0,0,0,.18)}
.am-b .ext-sec{margin-bottom:6px}.am-b .ext-gh{margin-top:6px}
.am-b .hx-item:last-child{border-bottom:0}
.am-s{display:flex;align-items:center;gap:8px;height:32px;margin:0 20px 8px;padding:0 10px;border-radius:8px;background:var(--d5);color:var(--fg1)}
.am-s input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:var(--fg1)}.am-s input::placeholder{color:var(--fg3)}.am-s:focus-within{box-shadow:0 0 0 2px var(--accent)}
`;
