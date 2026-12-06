import type { Skill } from "./types";
import { YTL, IDEAGEN, FUTURE_LETTER, AUTH_SERVICE } from "./sources";

export const cloudSkills: Skill[] = [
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
