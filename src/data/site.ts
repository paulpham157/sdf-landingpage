/**
 * Site-wide facts. `email` is the only contact address.
 * Change it here and every mailto link, footer line, and form follows.
 */
export const site = {
  name: "Software Decision Fabric",
  shortName: "SDF",
  url: "https://softwaredecisionfabric.tech",
  tagline: "A local OpenTelemetry collector and decision ledger for coding agents.",
  /** Short header phrase. The full tagline stays in the hero and footer. */
  headerTagline: "Local collector and decision ledger",
  /**
   * One line for the sticky status bar. `status` stays the full public
   * statement used in the footer, one-pager, sample report, and llms.txt.
   */
  statusBar: "v0.1.0 is public. We are onboarding 3 to 5 design partners.",
  email: "design-partners@softwaredecisionfabric.tech",
  emailIsPlaceholder: false,
  status:
    "v0.1.0 is public: an open-source local collector and decision ledger (Apache 2.0) that listens on your machine. Declare, verify, and record are partly shipped. Routing and the hosted referee loop are planned. We are onboarding 3 to 5 design partners.",
  repo: "https://github.com/paulpham157/sdf",
  /** Published docs. Header, menu, and footer Docs links. */
  docsUrl: "https://docs.softwaredecisionfabric.tech",
  /** Commit-link rules. Heading id exists on the published Outcomes page. */
  commitLinkDocsUrl:
    "https://docs.softwaredecisionfabric.tech/outcomes/#linking-a-session-to-a-commit",
  /** Accepted and unknown-cost rules. Heading id exists on the published Outcomes page. */
  outcomeDocsUrl:
    "https://docs.softwaredecisionfabric.tech/outcomes/#pull-requests-and-ci",
} as const;

/** Public name of the wedge metric. Do not paraphrase this on the site. */
export const wedgeMetric = "Cost per Accepted Outcome";

export const hero = {
  title: "Know which agent work actually shipped.",
  subhead:
    "SDF records your coding agents' telemetry, links sessions to commits, and checks commits against tasks you declare. Local only; it doesn't launch or sandbox agents, and routing is planned.",
  buyer:
    "For platform, security, or VP Engineering leaders running two or more coding agents.",
  primaryCta: "Get started",
  secondaryCta: "View on GitHub",
} as const;

/** Homepage § 01. Other pages do not use this line. */
export const homeHow =
  "Declare the checks. Run your agent as usual. Verify the commit. Read the cost.";

/**
 * Homepage proof, pass 6. Hashes are Product's shortened v0.1.0 run.
 * The ellipsis is part of the string and must stay.
 */
export const homeVerify = {
  title: "A checked commit.",
  label: "Toy repo",
  caption:
    "Real sdf v0.1.0 output. We hand-wrote both commits in a toy repo: linear backoff fails the test, exponential passes. Output trimmed to the verdict lines; hashes shortened.",
  failCommand: "sdf verify 461ddeb… --task retry-backoff --task-ref 478bd0f…",
  failHash: "sha256:ec48838d…",
  failReason: "CHECK_FAILED: unit: exit 1, expected 0",
  passCommand: "sdf verify 040181e… --task retry-backoff --task-ref 478bd0f…",
  passHash: "sha256:134a6e62…",
  footnote:
    "One commit, eight evidence records. Verifying every attempt, and an independent referee loop, are planned.",
  linkLabel: "How verify works",
  linkUrl: "https://docs.softwaredecisionfabric.tech/verify/",
} as const;

export const homeCost = {
  title: "Cost that won't guess.",
  label: "Example data",
  caption:
    "Real sdf summary output (v0.1.0) on the repo's hand-written test telemetry, not real sessions.",
  columns: ["Session", "Agent", "Computed cost", "Outcome"],
  rows: [
    ["sample-claude-1", "claude-code", "unknown", "unlinked"],
    ["sample-codex-conv-1", "codex", "$0.00055", "unlinked"],
    ["sample-gemini-1", "gemini-cli", "unknown", "unlinked"],
  ],
  cpao: "cost_per_accepted_outcome_usd: unknown (3 sessions have no known outcome)",
  footnote:
    "With --github, accepted means the linked PR merged. Missing outcome, cost, or unique merge: unknown.",
  linkLabel: "How it is counted",
  linkUrl: "https://docs.softwaredecisionfabric.tech/outcomes/#pull-requests-and-ci",
} as const;

/** Homepage install. Pricing uses `shipsToday` for the same @main command. */
export const homeInstall = {
  heading: "Install it.",
  lines: [
    "go install github.com/paulpham157/sdf/cmd/sdf@main",
    "sdf start",
    "sdf init claude-code --write",
    "sdf summary",
    "sdf stop",
  ],
  beforeArchive:
    "On macOS and Linux, sdf start runs the receiver and sdf stop stops it. On Windows, run sdf serve. Restart your agent after sdf init. Needs Go 1.26+, or grab a ",
  archiveLabel: "prebuilt archive",
  beforeDocs: ". Auth is off by default: keep it on localhost. Apache 2.0. Setup: ",
  docsLabel: "the docs",
  afterDocs: ".",
  /** Published docs homepage. Its Quickstart is the install guide; /install/ and /agents/ are not. */
  docsUrl: "https://docs.softwaredecisionfabric.tech/",
} as const;

/** Homepage design-partner line. The design-partners page keeps the longer `closing.body`. */
export const homePartners =
  "Onboarding 3 to 5 platform teams running two or more agents.";
export const homePartnersCta = "Apply now";

export const problem = {
  heading: "“Task complete” is a claim, not a result.",
  body: "Copilot, Cursor, Devin, and Factory each grade their own work. You pay per seat or per token and still can't tell what worked.",
  coverage:
    "sdf init supports Claude Code, Codex, OpenCode v2, Pi (through the community pi-otel extension), Qwen, Grok, Gemini, and Copilot CLI. Tool-call arguments from Qwen Code and Gemini CLI are dropped before anything is stored. Cursor, Devin, Factory, and Copilot outside the CLI have no SDF adapter.",
} as const;

export type Status = "planned" | "partial";

export const statusLabel: Record<Status, string> = {
  planned: "Planned",
  partial: "Partly shipped",
};

export const steps = [
  {
    id: "01",
    title: "Declare",
    status: "partial" as Status,
    body: "Before an agent starts, sdf task declare records the task's checks and the files they depend on. Linking a task to a business goal is planned.",
  },
  {
    id: "02",
    title: "Route",
    status: "planned" as Status,
    body: "Routing a task to an agent you already use is planned. Today SDF does not launch or route agents: you run them as usual, and sdf init prints the settings that point their telemetry at SDF.",
  },
  {
    id: "03",
    title: "Verify",
    status: "partial" as Status,
    body: "sdf verify runs a declared task's checks from trusted copies in a fresh checkout of one commit, and prints PASS, FAIL, or ERROR with the evidence. A GitHub Action runs it on pull requests. Running it on every attempt is planned.",
  },
  {
    id: "04",
    title: "Record",
    status: "partial" as Status,
    body: "Sessions, token counts, computed cost, commit links, and your decision records go into one local SQLite file. If a commit link isn't certain, the session stays unlinked. An optional hash-chained ledger records tasks, evidence, and verdicts. Linking that evidence to sessions and cost in an auditable Decision Graph is planned.",
  },
] as const;

export const verifiedAttempt =
  "A verified Attempt is a recorded run whose evidence was checked independently of the agent that produced it, against criteria that run did not get to choose.";

export const costPerAcceptedOutcome =
  "Cost per Accepted Outcome is the computed cost of the agent sessions whose linked GitHub pull request merged, divided by how many such sessions there are. It is unknown, not zero, without --github, or when cost, outcome, or a unique merge is missing: any session has no known outcome, an accepted session has no known cost, the same commit is linked to more than one accepted session, or nothing merged. It is not read from an invoice, and it is not acceptance by a named principal. It is never a cost per seat, or per agent claiming a task is done.";

export const acceptedToday =
  "Accepted means merged: a session counts as accepted only when every commit linked to it is in one GitHub pull request and that pull request is merged. CI status is reported next to it and does not change it.";

export const pillars = [
  {
    title: "Vendor-neutral",
    body: "We don't sell an agent, so we have no reason to grade one up.",
  },
  {
    title: "Cost per Accepted Outcome",
    body: "Compare agents on what merged, not on seats or tokens. Connect GitHub so merge status is known. If anything the figure needs is missing, it says unknown instead of guessing.",
  },
  {
    title: "Stays on your machine",
    body: "Data goes into local SQLite, with no outside SaaS. Prompt, response, tool, and error text is dropped unless you opt in.",
  },
] as const;

/** Replaces the formal definitions on the homepage. The link label is separate so it is not sliced out of the sentence. */
export const pillarDocs = {
  before: "What counts as accepted, and when the figure is unknown, is spelled out in ",
  linkLabel: "the docs",
  after: ".",
} as const;

/** Sits under the four steps. The link label is separate so it is not sliced out of the sentence. */
export const stepDocs = {
  before: "The exact commit-link rules are in ",
  linkLabel: "the docs",
  after: ".",
} as const;

export const pricingIntro = {
  lede: "Planned pricing: per workspace and per verified outcome, never per seat.",
  unpublished:
    "Neither plan is available yet. Dollar amounts are intentionally unpublished until design partners validate them. The open-source collector is free to run today under Apache 2.0.",
} as const;

export const tiers = [
  {
    id: "hosted",
    name: "Hosted Team",
    for: "Teams running two or more coding agents",
    priceShape:
      "Monthly workspace fee with included verified Attempts, then a per-Attempt overage",
    agents: "Bring your own agent subscriptions or keys. SDF does not resell tokens.",
    evidence: "Planned: Evidence Report per task",
    deployment: "Planned: hosted by SDF",
    identity: "Planned: team roles",
    cta: "Join the design-partner program",
    href: "/design-partners?plan=hosted",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    for: "Platform, security, and regulated organizations",
    priceShape: "Annual platform fee plus verified-outcome volume",
    agents: "Same as Hosted Team, plus planned routing policy and budgets per org",
    evidence: "Planned: signed Evidence Reports and export for audit",
    deployment: "Planned: hosted, your VPC, or supported self-host",
    identity: "Planned: SSO (SAML/OIDC), SCIM",
    cta: "Talk to us",
    href: "/design-partners?plan=enterprise",
  },
] as const;

export const compareRows = [
  { key: "for", label: "For" },
  { key: "priceShape", label: "Price shape" },
  { key: "agents", label: "Agents" },
  { key: "evidence", label: "Evidence" },
  { key: "deployment", label: "Deployment" },
  { key: "identity", label: "Identity" },
] as const;

export const faqs = [
  {
    q: "What is a verified Attempt?",
    a: verifiedAttempt,
  },
  {
    q: "What is Cost per Accepted Outcome?",
    a: costPerAcceptedOutcome,
  },
  {
    q: "Why not per seat?",
    a: "Agents do the work, so seats undercount value and punish adoption.",
  },
  {
    q: "Do you resell model tokens?",
    a: "No. You keep your agent contracts. The plan is to bill for verification and the record.",
  },
  {
    q: "Can I self-host?",
    a: "The open-source collector already runs on your own machine. A supported Enterprise self-host, with identity and signed export, is planned.",
  },
  {
    q: "Is SDF generally available?",
    a: "The open-source collector is already public. v0.1.0 runs on your machine under Apache 2.0; install it with go install and keep the data in local SQLite. The hosted referee is not a general release: automatic verification of every attempt, routing, Hosted Team, and Enterprise are planned. The referee loop drawn on this site is a mock of that planned loop. The invitation here is a design-partner program for 3 to 5 platform teams.",
  },
  {
    q: "Are the OpenHands, Factory, and Ona figures SDF prices?",
    a: "No. They are coding-agent list prices, shown so you can see how those products are sold. OpenHands, Factory, and Ona sell agents. SDF is being built to grade that work, and it does not sell an agent. The figures are not SDF prices, and they are not prices for a verification, evaluation, or control-plane product. SDF dollar amounts are not published.",
  },
] as const;

export const onePager = {
  headline: "SDF: a local OpenTelemetry collector and decision ledger for coding agents",
  sections: [
    {
      title: "Problem",
      body: "Coding agents grade their own work. Teams running several agents can't prove which work shipped, or the Cost per Accepted Outcome.",
    },
    {
      title: "Install",
      body: "Run SDF today with v0.1.0, Apache 2.0, on your machine: go install github.com/paulpham157/sdf/cmd/sdf@main. Prebuilt archives: https://github.com/paulpham157/sdf/releases/tag/v0.1.0. Building from source, including go install, needs Go 1.26 or newer. On macOS and Linux, sdf start runs the receiver and sdf stop stops it. On Windows, run sdf serve. It listens on localhost and stores data in local SQLite. No outside SaaS is required. Hosted Team, Enterprise, VPC, and SSO are planned and not required to install.",
    },
    {
      title: "Solution",
      body: "Shipping today: an open-source local collector and decision ledger. It records agent telemetry, drops prompt, response, tool, and error text unless you opt in, keeps token counts so cost can be computed, links sessions to commits, and computes Cost per Accepted Outcome from merged pull requests. sdf verify runs a declared task's checks against one commit. Planned: a vendor-neutral referee that routes work and verifies every attempt with evidence the agent can't forge.",
    },
    {
      title: "Outcome",
      body: "One number to manage agent spend: Cost per Accepted Outcome, comparable across agents.",
    },
    {
      title: "Who it's for",
      body: "Platform, security, and engineering leaders running two or more coding agents.",
    },
    {
      title: "Model",
      body: "Planned roadmap, not the install path: Hosted Team (workspace fee plus verified Attempts) and Enterprise (annual platform fee, VPC or self-host, SSO/SCIM). Neither is available yet. Dollar amounts are unpublished until design partners validate them.",
    },
  ],
  cta: "Become one of 3 to 5 design partners and baseline Cost per Accepted Outcome before and after SDF.",
} as const;

export const closing = {
  heading: "Become a design partner",
  body: "We're onboarding 3 to 5 platform teams already running two or more agents. Measure Cost per Accepted Outcome before and after SDF.",
} as const;

/**
 * Public list prices for coding agents. Not SDF prices, and not peers in
 * verification or evaluation. Each figure is tied to the page it came from.
 */
export const marketAnchorNote = {
  kicker: "Not SDF pricing",
  title: "Coding-agent list prices, for context only",
  body: "OpenHands, Factory, and Ona sell coding agents. Those are the products SDF plans to grade independently, not verification, evaluation, or control-plane peers. The figures below are their public list prices, shown only so a buyer can see how those products are sold. Each figure below is not an SDF price. SDF dollar amounts stay unpublished until design partners validate them.",
  again: "Again: coding-agent list prices, not SDF prices.",
} as const;

export const marketAnchors = [
  {
    id: "openhands-teams",
    product: "OpenHands",
    context: "hosted",
    figure:
      "$500/month for up to 10 users, plus $50/month per extra seat. The Teams plan is also capped at 5,000 sessions per month.",
    sources: [{ label: "openhands.dev/pricing", url: "https://www.openhands.dev/pricing" }],
  },
  {
    id: "factory-teams",
    product: "Factory",
    context: "hosted",
    figure: "Teams is $60/month per team, plus $40/month per seat, up to 10 seats.",
    sources: [{ label: "factory.com/pricing", url: "https://factory.com/pricing" }],
  },
  {
    id: "factory-enterprise",
    product: "Factory",
    context: "enterprise",
    figure:
      "AWS Marketplace lists an Enterprise Platform fee of $25,000 for 12 months, plus usage-based Standard Tokens and Premium Tokens at $1.00 per unit. factory.com does not publish a dollar price for Business or Enterprise.",
    sources: [
      {
        label: "AWS Marketplace",
        url: "https://aws.amazon.com/marketplace/pp/prodview-2lln5juxh6ujs",
      },
      { label: "factory.com/pricing", url: "https://factory.com/pricing" },
    ],
  },
  {
    id: "ona-annual",
    product: "Ona",
    context: "enterprise",
    figure:
      "AWS Marketplace lists a $60,000 Annual Commit for 12 months. That listing does not define what one unit covers. The same page says Ona also sells custom pricing via private offer.",
    sources: [
      {
        label: "AWS Marketplace",
        url: "https://aws.amazon.com/marketplace/pp/prodview-vn4wpn7u4afrq",
      },
    ],
  },
] as const;

export const shipsToday = {
  heading: "What you can run today",
  body: "v0.1.0 is open source under Apache 2.0. The receiver listens on localhost. Authentication is off by default, so keep the receiver on localhost.",
  install: "go install github.com/paulpham157/sdf/cmd/sdf@main",
  releaseUrl: "https://github.com/paulpham157/sdf/releases/tag/v0.1.0",
  run: ["sdf start", "sdf summary", "sdf stop", "On Windows, run sdf serve."],
  note: {
    command: "go install",
    after:
      " builds from source and needs Go 1.26 or newer. On macOS and Linux, sdf start runs the receiver and sdf stop stops it.",
  },
} as const;
