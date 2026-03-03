"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ApiError, api } from "@/lib/apiClient";

type UiStatus =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; message: string }
  | { kind: "error"; message: string };

function formatApiError(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Unknown error";
}

export default function Home() {
  const [status, setStatus] = useState<UiStatus>({ kind: "idle" });

  // Local-only mock state for the UI shell; real data will come from backend endpoints once implemented.
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsCsv, setTagsCsv] = useState("");

  const tags = useMemo(() => {
    return tagsCsv
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }, [tagsCsv]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setStatus({ kind: "loading" });
      try {
        const res = await api.health();
        const msg =
          typeof res === "object" && res && "message" in res
            ? String((res as { message?: unknown }).message ?? "OK")
            : "OK";
        if (!cancelled) setStatus({ kind: "ready", message: msg });
      } catch (e) {
        if (!cancelled)
          setStatus({
            kind: "error",
            message: formatApiError(e),
          });
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="appShell">
      <header className="topBar">
        <div className="topBarInner">
          <div className="brand">
            <div className="logo" aria-label="NoteMaster">
              NoteMaster
            </div>
            <div className="tagline">
              Retro notes • tags • search
              <br />
              <span className="kbdHint">No Next.js API routes • direct FastAPI calls</span>
            </div>
          </div>

          <div className="row" aria-label="Backend status">
            {status.kind === "loading" && <span className="badge">Connecting…</span>}
            {status.kind === "ready" && (
              <span className="badge">Backend: {status.message}</span>
            )}
            {status.kind === "error" && (
              <span className="badge">Backend not reachable</span>
            )}
          </div>
        </div>
      </header>

      <main className="main retroGrid">
        <div className="grid">
          <aside className="panel" aria-label="Sidebar">
            <div className="panelHeader">
              <div className="panelTitleRow">
                <h2 className="panelTitle">Search</h2>
                <span className="badge">/search</span>
              </div>
            </div>
            <div className="panelBody">
              <div className="field">
                <label className="label" htmlFor="search">
                  Find notes
                </label>
                <input
                  id="search"
                  className="input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="type to search…"
                />
              </div>

              <div className="alert" role="note" aria-live="polite">
                This UI is wired to the backend base URL via{" "}
                <code>NEXT_PUBLIC_API_BASE_URL</code>. Notes CRUD endpoints are
                expected at <code>/notes</code>, tags at <code>/tags</code>, and
                search at <code>/search</code>.
                <br />
                <br />
                Current backend OpenAPI only exposes <code>GET /</code> (health),
                so CRUD actions are intentionally not executed yet.
              </div>

              {status.kind === "error" && (
                <div className="alert" role="alert" aria-live="assertive" style={{ marginTop: 12 }}>
                  <strong>Config needed:</strong> {status.message}
                </div>
              )}
            </div>
          </aside>

          <section className="panel" aria-label="Notes workspace">
            <div className="panelHeader">
              <div className="panelTitleRow">
                <h1 className="panelTitle">New Note</h1>
                <div className="row">
                  <button className="btn btnPrimary" type="button" disabled>
                    Save (coming soon)
                  </button>
                  <button className="btn" type="button" disabled>
                    Clear
                  </button>
                </div>
              </div>
            </div>

            <div className="panelBody">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                }}
              >
                <div className="field">
                  <label className="label" htmlFor="title">
                    Title
                  </label>
                  <input
                    id="title"
                    className="input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Neon ideas"
                    autoComplete="off"
                  />
                </div>

                <div className="field">
                  <label className="label" htmlFor="content">
                    Content
                  </label>
                  <textarea
                    id="content"
                    className="textarea"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write something rad…"
                  />
                </div>

                <div className="field">
                  <label className="label" htmlFor="tags">
                    Tags (comma separated)
                  </label>
                  <input
                    id="tags"
                    className="input"
                    value={tagsCsv}
                    onChange={(e) => setTagsCsv(e.target.value)}
                    placeholder="work, personal, synthwave"
                    autoComplete="off"
                  />
                </div>

                <div className="row" aria-label="Preview tags">
                  {tags.length === 0 ? (
                    <span className="badge">No tags</span>
                  ) : (
                    tags.map((t) => (
                      <span key={t} className="badge">
                        #{t}
                      </span>
                    ))
                  )}
                </div>

                <div style={{ marginTop: 14 }} className="alert">
                  <div className="noteCard" aria-label="Preview card">
                    <div className="noteTitle">{title || "Untitled note"}</div>
                    <div className="noteMeta">
                      <span>preview</span>
                      <span>•</span>
                      <span>{tags.length} tag(s)</span>
                      <span>•</span>
                      <span>
                        API:{" "}
                        <code>
                          {process.env.NEXT_PUBLIC_API_BASE_URL
                            ? "configured"
                            : "not configured"}
                        </code>
                      </span>
                    </div>
                    <div className="noteBody">
                      {content || "Start typing to see a retro preview…"}
                    </div>
                  </div>
                </div>
              </form>

              <div style={{ marginTop: 14 }} className="panel">
                <div className="panelHeader">
                  <div className="panelTitleRow">
                    <h2 className="panelTitle">Notes</h2>
                    <span className="badge">/notes</span>
                  </div>
                </div>
                <div className="panelBody">
                  <div className="alert">
                    Notes list will appear here once the backend implements the
                    endpoints. The UI is already structured for a header, list,
                    sidebar tags, and create/edit flows per requirements.
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="footerInner">
          <span>
            NoteMaster • Retro UI • Responsive layout • Static-export friendly
          </span>
          <span>
            Set <code>NEXT_PUBLIC_API_BASE_URL</code> to enable API calls
          </span>
        </div>
      </footer>
    </div>
  );
}
