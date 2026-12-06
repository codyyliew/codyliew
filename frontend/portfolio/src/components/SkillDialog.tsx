"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Skill, SkillSource } from "@/lib/skillsData";

export type SkillSelection = { category: string; skill: Skill };

type Audience = "technical" | "recruiter";

const AUDIENCES: { id: Audience; label: string }[] = [
  { id: "technical", label: "Technical" },
  { id: "recruiter", label: "Recruiter / HR" },
];

function SourceTag({ source }: { source: SkillSource }) {
  if (!source.url) {
    return <span className="site-tag">{source.label}</span>;
  }
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer" className="site-tag site-tag-link">
      {source.label} ↗
    </a>
  );
}

function AudienceTabs({
  audience,
  onSelect,
}: {
  audience: Audience;
  onSelect: (audience: Audience) => void;
}) {
  return (
    <div className="site-dialog-tabs" role="tablist" aria-label="Audience">
      {AUDIENCES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`skill-tab-${id}`}
          aria-selected={audience === id}
          aria-controls="skill-dialog-panel"
          className="site-dialog-tab"
          onClick={() => onSelect(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SkillDetail({ category, skill, onClose }: SkillSelection & { onClose: () => void }) {
  const [audience, setAudience] = useState<Audience>("technical");
  const content = audience === "technical" ? skill : skill.plain;

  return (
    <div className="site-dialog-body">
      <button type="button" className="site-dialog-close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <p className="site-card-kicker">{category}</p>
      <h4 id="skill-dialog-title" className="site-dialog-title">{skill.name}</h4>
      <AudienceTabs audience={audience} onSelect={setAudience} />
      <div id="skill-dialog-panel" role="tabpanel" aria-labelledby={`skill-tab-${audience}`}>
        <p className="site-dialog-summary">{content.summary}</p>
        <ul className="site-dialog-list">
          {content.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>
      <p className="site-label site-dialog-label">Where</p>
      <div className="site-chips">
        {skill.sources.map((source) => (
          <SourceTag key={source.label} source={source} />
        ))}
      </div>
    </div>
  );
}

export default function SkillDialog({
  selection,
  onClose,
}: {
  selection: SkillSelection | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selection && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [selection]);

  function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      event.currentTarget.close();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="site-dialog"
      aria-labelledby="skill-dialog-title"
      onClose={onClose}
      onClick={closeOnBackdropClick}
    >
      {selection && <SkillDetail {...selection} onClose={() => dialogRef.current?.close()} />}
    </dialog>
  );
}
