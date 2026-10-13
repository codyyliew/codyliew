export type SkillSource = { label: string; url?: string };

export type Skill = {
  name: string;
  summary: string;
  highlights: string[];
  plain: { summary: string; highlights: string[] };
  sources: SkillSource[];
};

export type SkillGroup = { category: string; skills: Skill[] };

const YTL: SkillSource = { label: "YTL AI Labs · ILMUchat" };
const IDEAGEN: SkillSource = { label: "Ideagen · Huddle" };
const OUTLIER: SkillSource = { label: "Outlier" };
const GITHUB = "https://github.com/codyy6";
const EVAL_HARNESS: SkillSource = { label: "llm-eval-harness", url: `${GITHUB}/llm-eval-harness` };
const FUTURE_LETTER: SkillSource = { label: "future-letter", url: `${GITHUB}/future-letter` };
const AUTH_SERVICE: SkillSource = { label: "auth-service (personal project)" };
const ASSISTANT: SkillSource = { label: "Personal assistant app (private repo)" };

const aiSkills: Skill[] = [
  {
    name: "Agentic Systems",
    summary: "Tuned production agents at ILMUchat and wrote an agent loop from scratch.",
    highlights: [
      "Simplified agent logic and compressed a ~1,100-line education system prompt, cutting token use an estimated 70–80%.",
      "Stopped a retry storm between the app and the AI gateway: 15–25% less load and 95%+ success with fallbacks.",
      "Built a plan, act, observe agent loop with bash and file tools in llm-eval-harness.",
    ],
    plain: {
      summary: "I build and improve AI assistants that carry out multi-step tasks on their own.",
      highlights: [
        "Cut the running cost of the production AI assistant at ILMUchat by an estimated 70–80%.",
        "Fixed a problem where the app and the AI service kept overloading each other: 15–25% less load and 95%+ of requests succeeding.",
        "Built a working AI agent from scratch as a personal project.",
      ],
    },
    sources: [YTL, EVAL_HARNESS],
  },
  {
    name: "RAG",
    summary: "Made retrieval fast.",
    highlights: [
      "Added a pgvector index that made topic lookups 8× faster and cut an hourly job from 32+ minutes to 107s.",
    ],
    plain: {
      summary: "I make AI answers draw on the right source material, quickly.",
      highlights: [
        "Made topic lookups 8× faster and cut a recurring job from over 32 minutes to under 2 minutes.",
      ],
    },
    sources: [YTL],
  },
  {
    name: "Deep Research",
    summary: "Led Deep Research for the university rollout.",
    highlights: ["Cut time-to-first-source 94% (31.7s to 1.8s) and added APA/IEEE citations."],
    plain: {
      summary: "I led the research feature rolled out to universities.",
      highlights: [
        "Cut the wait for the first cited source by 94% (31.7s to 1.8s) and added standard academic citation formats (APA/IEEE).",
      ],
    },
    sources: [YTL],
  },
  {
    name: "Prompt & Context Engineering",
    summary: "Shorter, cheaper prompts that keep response quality.",
    highlights: [
      "Re-engineered a ~1,100-line system prompt for an estimated 70–80% fewer tokens.",
      "Optimized prompts for Chinese-language nuance and cultural context, reviewing 100+ responses a week at about an 80% accuracy rating.",
    ],
    plain: {
      summary: "I write the instructions that steer AI so it answers well at lower cost.",
      highlights: [
        "Shortened a ~1,100-line instruction set for an estimated 70–80% saving, with answer quality kept.",
        "Reviewed 100+ AI answers a week for Chinese-language nuance and cultural fit, at about an 80% accuracy rating.",
      ],
    },
    sources: [YTL, OUTLIER],
  },
  {
    name: "LLM Evaluation",
    summary: "Measure models and prompts instead of guessing.",
    highlights: [
      "Built an evaluation harness and a load-testing suite to benchmark models and system prompts side by side.",
      "Designed llm-eval-harness around one trace per run, scored at response, trajectory and task level, with pass rates and confidence intervals instead of single booleans. The agent loop is built and the scoring layer is in progress.",
    ],
    plain: {
      summary: "I test AI systems with real measurements instead of gut feel.",
      highlights: [
        "Built tools to compare AI models and instructions side by side, and to test how they cope under heavy use.",
        "Currently building a personal project that scores AI agents more rigorously than pass or fail. The agent is built and the scoring is in progress.",
      ],
    },
    sources: [YTL, EVAL_HARNESS],
  },
  {
    name: "Langfuse",
    summary: "Span-level visibility into agent runs.",
    highlights: [
      "Helped roll out Langfuse for visibility into tool iterations, token usage and agent paths.",
      "Fixed an analytics bug that was distorting system-wide error rates by 1–10%.",
    ],
    plain: {
      summary: "I make it visible what AI agents are doing behind the scenes.",
      highlights: [
        "Helped roll out a tool that shows each step an agent takes and what it costs.",
        "Found and fixed a reporting bug that skewed error rates by 1–10%.",
      ],
    },
    sources: [YTL],
  },
];

const cloudSkills: Skill[] = [
  {
    name: "AWS (EKS, EC2, S3)",
    summary: "Ran production workloads and cut the bill.",
    highlights: [
      "Cut AWS cost about 5% through EKS namespace management and removing idle load balancers and instances.",
      "Supported FedRAMP control work across EC2, OpenSearch and S3 at Ideagen.",
    ],
    plain: {
      summary: "I run software in the cloud and keep the bill down.",
      highlights: [
        "Cut cloud costs by about 5% by cleaning up unused resources.",
        "Supported FedRAMP (a US government cloud security standard) compliance work at Ideagen.",
      ],
    },
    sources: [YTL, IDEAGEN],
  },
  {
    name: "Kubernetes",
    summary: "Right-sized and stabilised production clusters from real usage data.",
    highlights: [
      "Right-sized HPA and CPU/memory from usage data: 20–40% less resource use.",
      "Ended an OOM crash loop (workers 4 to 1, 150–200 MB smaller per image).",
      "Fixed deploy-time stream drops that hit about 2.9% of long responses.",
    ],
    plain: {
      summary: "I keep production systems stable and sized to real demand.",
      highlights: [
        "Used real usage data to cut resource use by 20–40%.",
        "Ended a recurring crash loop in production.",
        "Fixed a problem that cut off about 2.9% of long AI responses during updates.",
      ],
    },
    sources: [YTL],
  },
  {
    name: "GitHub Actions",
    summary: "CI that catches problems before they ship.",
    highlights: [
      "CI for auth-service and future-letter runs ruff and pytest against Postgres, web lint and build, and linux/arm64 image builds.",
    ],
    plain: {
      summary: "I set up automatic checks that catch problems before release.",
      highlights: [
        "Every change in my personal projects is automatically tested, checked and built.",
      ],
    },
    sources: [AUTH_SERVICE, FUTURE_LETTER],
  },
  {
    name: "Docker",
    summary: "Reproducible stacks with a fast dev loop.",
    highlights: [
      "Multi-stage images and compose stacks with a shared network so separate repos talk to each other.",
      "Compose dev overlays with bind mounts and hot reload for the API, worker and web services.",
    ],
    plain: {
      summary: "I package software so it runs the same everywhere.",
      highlights: [
        "Set up my projects so separate services start together and talk to each other.",
        "Set up a development environment that updates instantly as I edit.",
      ],
    },
    sources: [AUTH_SERVICE, FUTURE_LETTER],
  },
  {
    name: "OpenSearch",
    summary: "Search at scale without downtime.",
    highlights: [
      "Led a zero-downtime reindex of 1M+ documents at 99.9% availability.",
      "Improved search latency 10–20% and enabled deeper drill-down with expanded index fields.",
    ],
    plain: {
      summary: "I keep search fast and available while it changes.",
      highlights: [
        "Led a rebuild of a search index of 1M+ documents with no downtime (99.9% availability).",
        "Made search 10–20% faster and enabled deeper filtering of results.",
      ],
    },
    sources: [IDEAGEN],
  },
  {
    name: "Datadog",
    summary: "Monitoring that people actually look at.",
    highlights: ["Authored 15 production monitors and a live system analytics dashboard."],
    plain: {
      summary: "I set up the alerts and dashboards that tell the team when something is wrong.",
      highlights: [
        "Wrote 15 production alerts and a live dashboard of system health.",
      ],
    },
    sources: [YTL],
  },
  {
    name: "Feature Flags & Control Plane",
    summary: "Runtime control without redeploys.",
    highlights: [
      "Replaced Flagsmith with an in-house control plane for feature flags, model selection and subscription plan configuration, with rules and runtime overrides.",
    ],
    plain: {
      summary: "I built controls that change app behaviour without a new release.",
      highlights: [
        "Replaced a third-party tool with our own system for switching features on and off, choosing AI models and configuring subscription plans live.",
      ],
    },
    sources: [YTL],
  },
];

const buildSkills: Skill[] = [
  {
    name: "Python (FastAPI, asyncio, SQLAlchemy)",
    summary: "My main backend stack, at work and in side projects.",
    highlights: [
      "Production AI backend for ILMUchat.",
      "auth-service: FastAPI, SQLAlchemy 2 and Alembic. future-letter: API, scheduler and worker services sharing one image.",
      "Personal assistant agent backend in FastAPI.",
    ],
    plain: {
      summary: "My main language for building the server side of products, at work and in side projects.",
      highlights: [
        "Built the production AI backend for ILMUchat.",
        "Built a standalone sign-in service and a scheduled-letter service as personal projects.",
        "Built the backend for a personal AI assistant.",
      ],
    },
    sources: [YTL, AUTH_SERVICE, FUTURE_LETTER, ASSISTANT],
  },
  {
    name: "PostgreSQL (pgvector)",
    summary: "Postgres for retrieval, queues and correctness.",
    highlights: [
      "pgvector index: topic lookups 8× faster, hourly job from 32+ minutes to 107s.",
      "future-letter uses Postgres as the only queue, with a check constraint enforcing the pending, queued, sent or failed lifecycle.",
      "Alembic migrations for every schema change.",
    ],
    plain: {
      summary: "I design databases that are fast and hard to corrupt.",
      highlights: [
        "Made topic lookups 8× faster and cut a recurring job from over 32 minutes to under 2 minutes.",
        "In a personal project, the database is the only job queue, with rules that stop letters entering invalid states.",
        "Every database change is tracked as a versioned migration.",
      ],
    },
    sources: [YTL, FUTURE_LETTER, AUTH_SERVICE],
  },
  {
    name: "SSE & Streaming",
    summary: "Long streamed responses that survive deploys.",
    highlights: ["Fixed deploy-time stream drops that cut about 2.9% of long responses."],
    plain: {
      summary: "I make long AI replies stream smoothly, even during updates.",
      highlights: [
        "Fixed a problem that cut off about 2.9% of long responses during updates.",
      ],
    },
    sources: [YTL],
  },
  {
    name: "Auth & Sessions",
    summary: "Designed and built a standalone auth service.",
    highlights: [
      "Argon2 password hashing and server-side sessions with sliding expiry.",
      "One cookie shared across subdomains, with Origin checks on every state-changing route.",
      "Login never reveals whether an email exists.",
    ],
    plain: {
      summary: "I designed and built a secure sign-in system from scratch.",
      highlights: [
        "Passwords are stored with strong hashing and sessions are managed on the server.",
        "One sign-in works across the site's subdomains, with protection against forged requests.",
        "The login never reveals whether an email has an account.",
      ],
    },
    sources: [AUTH_SERVICE],
  },
  {
    name: "Backend Safeguards",
    summary: "Protecting the system from leaking data or losing money.",
    highlights: [
      "Resolved AI reasoning-content exposure issues in production.",
      "Added revenue-protection safeguards to subscription and billing flows.",
    ],
    plain: {
      summary: "I protect the product from leaking information or losing money.",
      highlights: [
        "Fixed an issue that exposed the AI's internal reasoning to users.",
        "Added protections against revenue loss in subscriptions and billing.",
      ],
    },
    sources: [YTL],
  },
  {
    name: "Billing & Payments",
    summary: "Money flows that stay correct.",
    highlights: [
      "Shipped subscriptions and billing: gifting, recurring payments, proration, webhook verification and atomic transactions across plan tiers.",
    ],
    plain: {
      summary: "I build payment features that stay accurate.",
      highlights: [
        "Shipped subscriptions and billing: gifting, recurring payments, partial-period charges (proration), verified payment notifications and all-or-nothing transactions across plan tiers.",
      ],
    },
    sources: [YTL],
  },
  {
    name: "React",
    summary: "Migrated a legacy frontend and built new UIs.",
    highlights: [
      "Migrated 25%+ of legacy Knockout.js to React with 100% test coverage on new components.",
      "Built the admin portal for my personal assistant app.",
    ],
    plain: {
      summary: "I build and modernise user interfaces.",
      highlights: [
        "Migrated 25%+ of an old interface to React, with 100% test coverage on the new parts.",
        "Built the admin portal for my personal assistant app.",
      ],
    },
    sources: [IDEAGEN, ASSISTANT],
  },
  {
    name: "Next.js",
    summary: "Used for production-style sites and apps.",
    highlights: [
      "This portfolio is a statically exported Next.js site served by nginx, with its own login and signup pages that call auth-service.",
      "future-letter web app redirects signed-out visitors to the shared login page.",
    ],
    plain: {
      summary: "I build websites and web apps, including this one.",
      highlights: [
        "This portfolio is my own Next.js site, with working login and sign-up pages.",
        "A personal project sends signed-out visitors to the shared login page.",
      ],
    },
    sources: [FUTURE_LETTER, ASSISTANT],
  },
  {
    name: "TypeScript",
    summary: "Typed frontends across all of the above.",
    highlights: ["Used across the portfolio, future-letter web app and the personal assistant admin portal."],
    plain: {
      summary: "I use typed code so front-end changes break less.",
      highlights: [
        "Used across this portfolio, the letter app and the assistant admin portal.",
      ],
    },
    sources: [FUTURE_LETTER, ASSISTANT],
  },
];

const practiceSkills: Skill[] = [
  {
    name: "Incident Response",
    summary: "Found root causes in production, not just symptoms.",
    highlights: [
      "Retry storm: 15–25% less load.",
      "OOM crash loop ended, deploy-time stream drops fixed.",
      "Analytics bug that was distorting error rates by 1–10%.",
    ],
    plain: {
      summary: "I find the real cause of production problems, not just the symptom.",
      highlights: [
        "Fixed an overload between the app and the AI service: 15–25% less load.",
        "Ended a crash loop and fixed responses being cut off during updates.",
        "Found a reporting bug that skewed error rates by 1–10%.",
      ],
    },
    sources: [YTL],
  },
  {
    name: "SLO Design",
    summary: "Defined what healthy looks like, then alerted on it.",
    highlights: [
      "Authored 15 production Datadog monitors and a live analytics dashboard.",
      "Held 99.9% availability through a 1M+ document reindex.",
    ],
    plain: {
      summary: "I define what healthy looks like for a system, then set alerts for it.",
      highlights: [
        "Wrote 15 production alerts and a live dashboard of system health.",
        "Held 99.9% availability through a rebuild of a 1M+ document search index.",
      ],
    },
    sources: [YTL, IDEAGEN],
  },
  {
    name: "Cost Optimization",
    summary: "Less spend for the same quality.",
    highlights: [
      "20–40% less Kubernetes resource use and about 5% less AWS cost.",
      "An estimated 70–80% fewer tokens through prompt and agent simplification.",
    ],
    plain: {
      summary: "I deliver the same quality for less spend.",
      highlights: [
        "Cut cloud resource use by 20–40% and cloud cost by about 5%.",
        "Cut AI running cost by an estimated 70–80% by simplifying instructions and agent logic.",
      ],
    },
    sources: [YTL],
  },
  {
    name: "WCAG",
    summary: "Accessibility work on a shipped product.",
    highlights: ["Closed 20% of open WCAG violations at Ideagen."],
    plain: {
      summary: "I work on making products usable for people with disabilities.",
      highlights: [
        "Closed 20% of open accessibility violations at Ideagen.",
      ],
    },
    sources: [IDEAGEN],
  },
  {
    name: "Security & Compliance",
    summary: "Compliance support and security-first design.",
    highlights: [
      "Supported FedRAMP control work across EC2, OpenSearch and S3.",
      "Closed 8+ security audit gaps across authentication and onboarding.",
      "Built auth-service with Origin checks, hashed session tokens and non-enumerating login.",
    ],
    plain: {
      summary: "I build with security in mind and support compliance audits.",
      highlights: [
        "Supported FedRAMP (a US government cloud security standard) compliance work.",
        "Closed 8+ security audit gaps across sign-in and onboarding.",
        "Built a sign-in service that resists forged requests and never reveals which emails have accounts.",
      ],
    },
    sources: [IDEAGEN, YTL, AUTH_SERVICE],
  },
];

export const skillGroups: SkillGroup[] = [
  { category: "AI / LLM", skills: aiSkills },
  { category: "Cloud & Infra", skills: cloudSkills },
  { category: "Backend / Frontend", skills: buildSkills },
  { category: "Practices", skills: practiceSkills },
];
