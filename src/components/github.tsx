import { site } from "@/lib/site";
import { getGitHub } from "@/server/github";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export async function GitHubPresence({ limit = 6 }: { limit?: number }) {
  const { repos, languages, pushes, live, snapshotDate } = await getGitHub();
  const total = languages.reduce((s, l) => s + l.count, 0);
  return (
    <div className="github">
      <div>
        <p className="lead">{repos.length} public repositories listed here, most often in {languages.slice(0, 2).map((l) => l.name).join(" and ")}.</p>
        <ul className="langs" aria-label="Repositories by main language">
          {languages.slice(0, 7).map((l) => <li key={l.name}><span>{l.name}</span><span className="bar-line" style={{ width: `${(l.count / total) * 100 * 2.2}%` }} /><span>{l.count}</span></li>)}
        </ul>
        {pushes[0] ? <p className="note">Latest push: {pushes[0].repo}, {day.format(new Date(pushes[0].at))}</p> : null}
        {live ? null : <p className="note">GitHub could not be reached, so this list is from {day.format(new Date(snapshotDate))}.</p>}
        <p><a className="arrow" href={site.github}>Open my GitHub profile</a></p>
      </div>
      <ul className="repos">
        {repos.slice(0, limit).map((r) => (
          <li key={r.name}><a href={r.url}>{r.name}</a><span>{r.language ?? "Other"}</span><time dateTime={r.pushedAt}>{day.format(new Date(r.pushedAt))}</time>{r.description ? <p>{r.description}</p> : null}</li>
        ))}
      </ul>
    </div>
  );
}
