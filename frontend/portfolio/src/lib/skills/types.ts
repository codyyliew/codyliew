export type SkillSource = { label: string; url?: string };

export type Skill = {
  name: string;
  summary: string;
  highlights: string[];
  plain: { summary: string; highlights: string[] };
  sources: SkillSource[];
};

export type SkillGroup = { category: string; skills: Skill[] };
