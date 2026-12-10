import type { EmailParts } from "@/lib/contactEmail";

export const emailParts: EmailParts = { mailbox: "codyyliew", domainLabels: ["gmail", "com"] };

export const profile = {
  name: "Cody Liew Chern Jin",
  linkedin: "https://linkedin.com/in/codyy6",
  github: "https://github.com/codyy6",
  summary:
    "Interim AI Product Engineer Lead at YTL AI Labs, specialising in AI systems, agentic architectures, and infrastructure optimisation. Cut Deep Research time-to-first-source by 94% (31.7s to 1.8s), reduced infrastructure resource usage by 20–40%, and lowered AWS costs by ~5%. Experienced in AI evaluation, production reliability, and scalable system architecture, combining hands-on engineering with technical leadership to deliver measurable impact.",
};

export const products = [
  {
    name: "IlmuChat",
    url: "https://chat.ilmu.ai",
    company: "YTL AI Labs",
    role: "Interim AI Lead",
    period: "May 2026 – Present",
    location: "Kuala Lumpur, Malaysia",
    description:
      "AI chat platform for Malaysian users — leading Deep Research, LLM evaluation, production reliability, and infrastructure.",
    highlights: [
      "Led Deep Research for university rollout, cutting time-to-first-source 94% (31.7s → 1.8s) and adding APA/IEEE citations.",
      "Built an LLM evaluation harness and load-testing suite to benchmark models and system prompts side by side.",
      "Stabilized production AI: stopped a retry storm (15–25% less load, 95%+ success with fallbacks), fixed deploy-time stream drops (~2.9% of long responses), and ended an OOM crash loop (workers 4→1, −150–200 MB/image).",
      "Right-sized Kubernetes HPA and CPU/memory from usage data, cutting resource use 20–40% and AWS cost ~5%.",
      "Added a vector index that made topic lookups 8× faster and cut an hourly job from 32+ minutes to 107s.",
      "Authored 15 production Datadog monitors and a live system analytics dashboard.",
    ],
    tags: ["Deep Research", "LLM Evaluation", "Kubernetes", "AWS", "Datadog"],
  },
  {
    name: "IlmuChat",
    url: "https://chat.ilmu.ai",
    company: "YTL AI Labs",
    role: "AI Product Engineer",
    period: "Jan 2026 – Apr 2026",
    location: "Kuala Lumpur, Malaysia",
    description:
      "AI chat platform for Malaysian users — working on billing, LLM agent optimization, and observability.",
    highlights: [
      "Shipped subscription and billing (gifting, recurring payments, webhook verification, atomic transactions) across plan tiers.",
      "Helped roll out Langfuse observability for span-level visibility into tool iterations, tokens, and agent paths.",
      "Compressed a ~1,100-line education system prompt and simplified agent logic, cutting token use an estimated 70–80%.",
      "Replaced Flagsmith with an in-house feature-flag and model-selection control plane (rules + runtime overrides).",
      "Fixed an analytics bug that was distorting system-wide error rates by 1–10%.",
    ],
    tags: ["LLM Agents", "Prompt Engineering", "Billing Systems", "Langfuse"],
  },
  {
    name: "Huddle",
    url: "https://www.ideagen.com/products/huddle",
    company: "Ideagen",
    role: "Software Engineer",
    period: "Oct 2024 – Sep 2025",
    location: "Shah Alam, Malaysia",
    description:
      "Enterprise document collaboration platform — mainly working on OpenSearch reindexing, React migration, and FedRAMP compliance.",
    highlights: [
      "Migrated 25%+ of legacy Knockout.js to React with 100% test coverage on new components.",
      "Led zero-downtime OpenSearch reindexing for 1M+ documents at 99.9% availability; improved search latency 10–20%.",
      "Closed 20% of open WCAG violations; supported FedRAMP control work across EC2, OpenSearch, and S3.",
      "Selected as technical panelist for the CEO AI strategy tour; contributed to the org AI implementation roadmap.",
    ],
    tags: ["React", "OpenSearch", "FedRAMP", "AWS", "Knockout.js"],
  },
  {
    name: "Outlier",
    company: "Outlier",
    role: "Prompt Engineer (part-time concurrent from Oct 2024)",
    period: "Apr 2023 – Dec 2024",
    location: "Remote, United States",
    description:
      "Remote prompt engineering — mainly working on prompt optimization and response evaluation for Chinese-language models.",
    highlights: [
      "Optimized LLM prompts for Chinese-language nuance and cultural context; reviewed 100+ responses weekly (~80% accuracy rating).",
    ],
    tags: ["Prompt Engineering", "Model Evaluation"],
  },
];

export type ProjectStatus = "live" | "planned";

export type Project = {
  slug: string;
  name: string;
  status: ProjectStatus;
  description: string;
  logo?: string;
  liveUrl?: string;
  requiresLogin: boolean;
  stack: string[];
  diagram?: string;
  why: string;
  learned: string;
  how: string[];
};

export const projects: Project[] = [
  {
    slug: "future-letter",
    name: "future-letter",
    status: "live",
    logo: "/projects/future-letter.png",
    description: "Write a letter to your future self and have it delivered on the date you choose.",
    liveUrl: process.env.NEXT_PUBLIC_LETTERS_URL,
    requiresLogin: true,
    stack: ["Next.js", "React", "TypeScript", "FastAPI", "Python", "SQLAlchemy", "Alembic", "Pydantic", "PostgreSQL", "Docker", "GitHub Actions"],
    diagram: "/projects/future-letter-architecture.svg",
    why: "It started with a childhood idea, writing a letter to my future self and opening it ten years later. I wanted to see whether the person I became would match the person I once imagined. This project brings that experience into the digital age, giving people a way to preserve their thoughts, ambitions, and hopes today, so they can reconnect with them in the future.",
    learned: "I learned that a queue is mostly about what happens when things go wrong. Splitting a scheduler (finds due letters) from a worker (sends them) means a slow email can't hold up everything else. Letting several workers race for the same rows taught me FOR UPDATE SKIP LOCKED, which gives each letter exactly one winner and never a double send. For now the queue lives in Postgres, because the database was already there, and RabbitMQ is the next step. Time taught me the most: the system acts on a UTC moment, and the user's timezone is only for showing them their own words back.",
    how: [],
  },
  {
    slug: "gov-agent",
    name: "Malaysia gov agent",
    status: "planned",
    description:
      "An agent that answers questions about Malaysian government services or routes you to the right site.",
    requiresLogin: true,
    stack: ["LangGraph", "Langfuse"],
    why: "",
    learned: "",
    how: [],
  },
  {
    slug: "finance-tracker",
    name: "Personal finance tracker",
    status: "planned",
    description: "OCR and an LLM on receipts and statements to give insights into spending.",
    requiresLogin: true,
    stack: ["OCR", "LLM"],
    why: "",
    learned: "",
    how: [],
  },
];
