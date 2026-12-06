import { aiSkills } from "./skills/ai";
import { buildSkills } from "./skills/build";
import { cloudSkills } from "./skills/cloud";
import { practiceSkills } from "./skills/practice";
import type { SkillGroup } from "./skills/types";

export type { Skill, SkillGroup, SkillSource } from "./skills/types";

export const skillGroups: SkillGroup[] = [
  { category: "AI / LLM", skills: aiSkills },
  { category: "Cloud & Infra", skills: cloudSkills },
  { category: "Backend / Frontend", skills: buildSkills },
  { category: "Practices", skills: practiceSkills },
];
