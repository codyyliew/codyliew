import type { Skill } from "./types";
import { YTL, OUTLIER, EVAL_HARNESS } from "./sources";

export const aiSkills: Skill[] = [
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
