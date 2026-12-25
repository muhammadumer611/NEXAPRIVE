import type { Metadata } from "next";
import { Pipeline } from "@/components/pipeline";
import { Reading } from "@/components/reading";
import { site } from "@/lib/site";
import { getResearch } from "@/server/data";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Research laboratory", description: `${site.researchTitle}: ongoing final-year research by Muhammad Umar's team.`, alternates: { canonical: "/research" } };
const label = { DONE: "Done", ONGOING: "In progress", PLANNED: "Planned" } as const;
const reading = [
  { title: "RadGraph F1 and RadCliQ", text: "How well automatic metrics agree with radiologists", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10499844" },
  { title: "GREEN", text: "A language model that finds and explains errors in reports", url: "https://arxiv.org/abs/2405.03595" },
];
export default async function Research() {
  const sections = await getResearch();
  return (
    <div className="surface page">
      <header className="page-head"><h1 className="long">{site.researchTitle}</h1><p className="finding">Final-year team research, in progress. It is not a published paper, and it has no public results yet.</p><p className="dim">A VLM, or vision-language model, is an AI model that reads an image and writes about it.</p></header>
      <Reading main />
      <section className="tier" aria-labelledby="pipe"><h2 id="pipe">From image to evidence</h2><p className="dim">Choose a stage to see what goes in and what comes out.</p><Pipeline /></section>
      <section className="tier" aria-labelledby="four">
        <h2 id="four">Two ways to be wrong</h2><p className="dim">A single score mixes these together. We count them separately.</p>
        <table className="matrix"><thead><tr><td /><th scope="col">The report mentions it</th><th scope="col">The report is silent</th></tr></thead><tbody>
          <tr><th scope="row">The image shows it</th><td><strong>Correct finding</strong>Supported by the image</td><td data-error><strong>Omission</strong>A real finding goes missing</td></tr>
          <tr><th scope="row">The image does not show it</th><td data-error><strong>Hallucination</strong>A finding is invented</td><td><strong>Correct silence</strong>Nothing to report</td></tr>
        </tbody></table>
      </section>
      <section className="tier" aria-labelledby="filter">
        <h2 id="filter">The idea behind the filter</h2><p className="dim">Planned design. Removing a sentence can catch an error, or lose a true finding.</p>
        <svg className="flow" viewBox="20 20 940 260" role="img" aria-label="Sentences enter an uncertainty check. Certain sentences are kept, and uncertain ones are flagged. Both groups are then checked for errors.">
          <g className="flow-lines"><path d="M180 150H300" /><path d="M480 130C540 130 540 65 600 65" /><path className="dash" d="M480 170C540 170 540 235 600 235" /><path d="M770 65C800 65 790 135 820 135" /><path className="dash" d="M770 235C800 235 790 165 820 165" /></g>
          {[[20, 115, 160, "Sentences", "from one report"], [300, 115, 180, "Uncertainty", "scored one by one"], [600, 30, 170, "Kept", "but is it correct?"], [600, 200, 170, "Flagged", "but was it true?"], [820, 115, 130, "Count both", "per condition"]].map(([x, y, w, a, b]) => <g key={a as string} transform={`translate(${x} ${y})`}><rect width={w} height="70" rx="3" /><text x="16" y="31">{a}</text><text x="16" y="53" className="sub">{b}</text></g>)}
        </svg>
      </section>
      <div className="chapters">{sections.map((s) => <section key={s.id} id={s.key}><div><h2>{s.title}</h2><p className="state" data-state={s.state}>{label[s.state]}</p></div><div className="prose">{s.body.split(/\n\n+/).map((t) => <p key={t}>{t}</p>)}</div></section>)}</div>
      <section className="tier" aria-labelledby="refs"><h2 id="refs">Published work this builds on</h2><ul className="rows">{reading.map((x) => <li key={x.url} className="row"><h3><a href={x.url}>{x.title}</a></h3><p>{x.text}</p></li>)}</ul></section>
    </div>
  );
}
