"use client";

import { ScanLine } from "lucide-react";
import { useState } from "react";

const stages = [
  { name: "Chest X-ray", input: "An image", output: "The same image, ready for the model", state: "Planned", text: "The study starts from a chest X-ray that already has a report written by a radiologist." },
  { name: "Vision-language model", input: "The image", output: "A written report", state: "Planned", text: "The model looks at the image and writes a report in ordinary medical language." },
  { name: "Sentences", input: "The report", output: "Single statements", state: "In progress", text: "The report is split so that each statement can be judged alone. One wrong sentence should not hide among nine right ones." },
  { name: "Uncertainty", input: "Each sentence", output: "A score for each sentence", state: "In progress", text: "How sure was the model? A useful score is high exactly where the model is wrong." },
  { name: "Evidence check", input: "Sentences and the reference", output: "Supported, invented or missed", state: "In progress", text: "Each statement is compared with the reference, in both directions: what was added, and what was left out." },
  { name: "Per condition", input: "All checked statements", output: "Error rates for each condition", state: "In progress", text: "Errors are counted separately for each condition, because a good average can hide a dangerous gap." },
] as const;

export function Pipeline() {
  const [at, setAt] = useState(0), s = stages[at]!;
  return (
    <div className="pipeline">
      <ol>
        {stages.map((x, i) => (
          <li key={x.name} data-planned={x.state === "Planned"}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{i === 0 ? <ScanLine size={22} aria-hidden="true" /> : <span aria-hidden="true">{i + 1}</span>}{x.name}</button></li>
        ))}
      </ol>
      <div className="stage" aria-live="polite">
        <h3>{s.name}</h3><p>{s.text}</p>
        <dl><div><dt>Takes in</dt><dd>{s.input}</dd></div><div><dt>Gives out</dt><dd>{s.output}</dd></div><div><dt>Status</dt><dd>{s.state}</dd></div></dl>
      </div>
    </div>
  );
}
