"use client";

import { useState } from "react";
import SkillDialog, { type SkillSelection } from "@/components/SkillDialog";
import { skillGroups, type SkillGroup } from "@/lib/skillsData";

type GroupCardProps = { group: SkillGroup; onSelect: (selection: SkillSelection) => void };

function SkillGroupCard({ group, onSelect }: GroupCardProps) {
  return (
    <div className="site-card">
      <p className="site-card-kicker">{group.category}</p>
      <div className="site-chips">
        {group.skills.map((skill) => (
          <button
            key={skill.name}
            type="button"
            className="site-chip"
            aria-haspopup="dialog"
            onClick={() => onSelect({ category: group.category, skill })}
          >
            {skill.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SkillsSection() {
  const [selection, setSelection] = useState<SkillSelection | null>(null);

  return (
    <section id="skills" className="site-section">
      <h3 className="site-label">Technical skills</h3>
      <p className="site-hint">Click a skill to see what I&apos;ve done with it.</p>
      <div className="site-grid">
        {skillGroups.map((group) => (
          <SkillGroupCard key={group.category} group={group} onSelect={setSelection} />
        ))}
      </div>
      <SkillDialog selection={selection} onClose={() => setSelection(null)} />
    </section>
  );
}
