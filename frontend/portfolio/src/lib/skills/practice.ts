import type { Skill } from "./types";
import { YTL, IDEAGEN, AUTH_SERVICE } from "./sources";

export const practiceSkills: Skill[] = [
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
