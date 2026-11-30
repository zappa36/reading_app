import type { Metadata } from "next";
import { CHANGES } from "@/lib/changelog";
import { LocalTime } from "../local-time";
import { PageNav, TopBar } from "../ui";

export const metadata: Metadata = {
  title: "What's New",
  description: "Every change to the reading app, with the time it was pushed.",
};

export default function ChangelogPage() {
  const commit = process.env.APP_COMMIT ?? "unknown";
  const repo = process.env.APP_REPO_URL;
  const builtAt = process.env.APP_BUILD_TIME;

  return (
    <>
    <TopBar>
      <PageNav current="changes" />
    </TopBar>
    <main>
      <header className="top">
        <h1>What&apos;s new</h1>
      </header>

      <section className="card live">
        <h2>Live version</h2>
        <p>
          Built {builtAt ? <LocalTime iso={builtAt} /> : "–"} from commit{" "}
          {repo ? (
            <a href={`${repo}/commit/${commit}`}>
              <code>{commit}</code>
            </a>
          ) : (
            <code>{commit}</code>
          )}
          .
        </p>
        <p className="muted small">
          If a change you expect isn&apos;t listed below, this version was built before it was pushed:
          wait for Vercel to finish deploying, then reload.
        </p>
      </section>

      <section className="card">
        <ol className="changes">
          {CHANGES.map((c) => (
            <li key={c.time}>
              <div className="muted small">
                <LocalTime iso={c.time} />
              </div>
              <h2>{c.title}</h2>
              <ul>
                {c.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </main>
    </>
  );
}
