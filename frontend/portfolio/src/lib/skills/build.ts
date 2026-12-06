import type { Skill } from "./types";
import { YTL, IDEAGEN, FUTURE_LETTER, AUTH_SERVICE, ASSISTANT } from "./sources";

export const buildSkills: Skill[] = [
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
