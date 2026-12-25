import type { Metadata } from "next";
import { getNotebooks, getSettings } from "@/server/data";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Notebooks and Kaggle", description: "Data science notebooks by Muhammad Umar, with their datasets and measured results.", alternates: { canonical: "/kaggle" } };
export default async function Kaggle() {
  const [notebooks, settings] = await Promise.all([getNotebooks(), getSettings()]);
  return (
    <div className="surface page">
      <header className="page-head"><h1>Notebooks</h1><p className="finding">Experiments you can open and check, with the output still in place.</p>{settings.kaggleUrl ? <p><a className="arrow" href={settings.kaggleUrl}>See my Kaggle profile</a></p> : null}</header>
      <ul className="notebooks">
        {notebooks.map((n) => (
          <li key={n.id} data-lit><h2><a href={n.url}>{n.title}</a></h2><p>{n.summary}</p><dl>{n.dataset ? <div><dt>Data</dt><dd>{n.dataset}</dd></div> : null}{n.result ? <div><dt>Result</dt><dd>{n.result}</dd></div> : null}<div><dt>Hosted on</dt><dd>{n.platform}</dd></div></dl></li>
        ))}
      </ul>
      {notebooks.some((n) => n.platform === "Kaggle") ? null : <p className="caveat">These notebooks are hosted on GitHub. My Kaggle notebooks will join them here.</p>}
    </div>
  );
}
