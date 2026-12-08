import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { api, fmt, GROUP_LABELS, hospitalName, type GroupKey, type HospitalRow, type RunSummary } from "../api";
import { STATE_NAMES } from "../components/StateMap";
import { Term } from "../components/Term";
import { Notice, PageHeader, ScrollFrame, Skeleton, StarLabel, Stars, buttonClass, tableHead } from "../components/ui";
import { hashQuery, navigate } from "../state";
import { HospitalDetailView } from "./HospitalDetail";

type SortKey = "name" | "state" | "star" | "summary" | "peer" | GroupKey;
const PAGE_SIZES = [25, 50, 100];
const GROUP_KEYS = Object.keys(GROUP_LABELS) as GroupKey[];
const SORT_KEYS: SortKey[] = ["name", "state", "star", "summary", "peer", ...GROUP_KEYS];
const SHORT: Record<GroupKey, string> = {
  mortality: "Mort.",
  safety: "Safety",
  readmission: "Readm.",
  patient_experience: "Pt. exp.",
  process: "Process",
};
const control = "min-h-11 rounded-control border border-control bg-white px-3";

/** Reads the list's filters from the page address so a view survives reloads and can be shared. */
function readFilters() {
  const q = hashQuery();
  const [sortKey, sortDir] = (q.get("sort") ?? "summary:desc").split(":");
  return {
    query: q.get("q") ?? "",
    state: q.get("state") ?? "",
    peer: q.get("peer") ?? "",
    stars: new Set((q.get("stars") ?? "").split(",").filter(Boolean).map(Number)),
    ratedOnly: q.get("all") !== "1",
    sort: { key: (SORT_KEYS.includes(sortKey as SortKey) ? sortKey : "summary") as SortKey, dir: (sortDir === "asc" ? 1 : -1) as 1 | -1 },
    size: PAGE_SIZES.includes(Number(q.get("size"))) ? Number(q.get("size")) : 25,
  };
}

export function HospitalsPage({ run, selected = null }: { run: RunSummary; selected?: string | null }) {
  const panel = selected !== null;
  const initial = useMemo(readFilters, []);
  const [rows, setRows] = useState<HospitalRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState(initial.query);
  const [state, setState] = useState(initial.state);
  const [starFilter, setStarFilter] = useState<Set<number>>(initial.stars);
  const [peer, setPeer] = useState(initial.peer);
  const [ratedOnly, setRatedOnly] = useState(initial.ratedOnly);
  const [sort, setSort] = useState(initial.sort);
  const [size, setSize] = useState(initial.size);
  const [page, setPage] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRows(null);
    api.hospitals(run.id).then(setRows).catch((e: Error) => setError(e.message));
  }, [run.id]);

  // Keep the address in step with the filters (replaceState: no history entry per keystroke).
  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (state) p.set("state", state);
    if (peer) p.set("peer", peer);
    if (starFilter.size) p.set("stars", [...starFilter].sort().join(","));
    if (!ratedOnly) p.set("all", "1");
    if (sort.key !== "summary" || sort.dir !== -1) p.set("sort", `${sort.key}:${sort.dir === 1 ? "asc" : "desc"}`);
    if (size !== 25) p.set("size", String(size));
    const s = p.toString();
    return s ? `?${s}` : "";
  }, [query, state, peer, starFilter, ratedOnly, sort, size]);

  useEffect(() => {
    history.replaceState(null, "", `#/hospitals${selected ? `/${selected}` : ""}${params}`);
  }, [params, selected]);

  // "/" jumps to search, Escape closes the details panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
      if (e.key === "/" && !typing) { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === "Escape" && panel && !typing) navigate(`/hospitals${params}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, params]);

  const states = useMemo(() => [...new Set((rows ?? []).map((r) => r.state))].sort(), [rows]);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = query.trim().toLowerCase();
    const out = rows.filter((r) =>
      (!q || r.id.toLowerCase().includes(q) || (r.name ?? "").toLowerCase().includes(q) || (r.city ?? "").toLowerCase().includes(q)) &&
      (!state || r.state === state) &&
      (!peer || String(r.peer) === peer) &&
      (!ratedOnly || r.star !== null) &&
      (starFilter.size === 0 || (r.star !== null && starFilter.has(r.star))),
    );
    const { key, dir } = sort;
    const value = (r: HospitalRow) => (key === "name" ? hospitalName(r).toLowerCase() : r[key]);
    return out.sort((a, b) => {
      const av = value(a), bv = value(b);
      if (av === null) return 1;
      if (bv === null) return -1;
      return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
    });
  }, [rows, query, state, peer, ratedOnly, starFilter, sort]);

  useEffect(() => setPage(0), [query, state, peer, ratedOnly, starFilter, sort, size]);

  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const visible = filtered.slice(page * size, (page + 1) * size);
  const hasFilters = query || state || peer || starFilter.size > 0 || !ratedOnly;
  const position = selected ? filtered.findIndex((r) => r.id === selected) : -1;

  const toggleStar = (n: number) =>
    setStarFilter((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  const clear = () => {
    setQuery(""); setState(""); setPeer(""); setStarFilter(new Set()); setRatedOnly(true);
  };

  const open = (id: string) => navigate(`/hospitals/${id}${params}`);

  /** Saves exactly the rows shown by the current filters and sort. */
  const downloadList = () => {
    const cols: [string, (r: HospitalRow) => unknown][] = [
      ["PROVIDER_ID", (r) => r.id], ["name", (r) => r.name], ["city", (r) => r.city], ["state", (r) => r.state],
      ["star", (r) => r.star], ["summary_score", (r) => r.summary], ["peer_group", (r) => r.peer],
      ...GROUP_KEYS.map((k) => [k, (r: HospitalRow) => r[k]] as [string, (r: HospitalRow) => unknown]),
    ];
    const cell = (v: unknown) => (v === null || v === undefined ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    const csv = [cols.map((c) => c[0]).join(","), ...filtered.map((r) => cols.map(([, f]) => cell(f(r))).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `hospitals-${run.label.replace(/\W+/g, "-").toLowerCase()}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const header = (key: SortKey, label: string, align: "left" | "right" = "left", title?: string) => {
    const active = sort.key === key;
    return (
      <th
        scope="col"
        aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
        className={`px-3 py-1.5 font-semibold whitespace-nowrap ${align === "right" ? "text-right" : "text-left"}`}
      >
        <button
          title={title}
          className={`inline-flex min-h-8 items-center gap-1 pointer-coarse:min-h-11 hover:text-abt-red ${active ? "text-ink" : ""}`}
          onClick={() => setSort({ key, dir: active ? (sort.dir === 1 ? -1 : 1) : key === "name" || key === "state" ? 1 : -1 })}
        >
          {label}
          {active && (sort.dir === 1 ? <ArrowUp aria-hidden className="size-3.5" /> : <ArrowDown aria-hidden className="size-3.5" />)}
        </button>
      </th>
    );
  };

  const columns = panel ? 5 : 10;

  return (
    <>
      <PageHeader
        title="Hospitals"
        actions={
          <>
            <button className={buttonClass.secondary} onClick={downloadList} disabled={!rows || filtered.length === 0}>
              <Download aria-hidden className="size-4" /> Download this list
            </button>
          </>
        }
      >
        Search by hospital name, city or <Term id="ccn">CCN</Term>, or narrow the list. Select a hospital to see how its rating was built.
        Press <kbd className="rounded-[3px] border border-line bg-surface px-1 font-sans text-caption">/</kbd> to search.
      </PageHeader>

      <div className={panel ? "grid items-start gap-x-8 xl:grid-cols-[minmax(0,1fr)_minmax(440px,0.85fr)]" : undefined}>
        <div className="min-w-0">
          <div role="search" aria-label="Filter hospitals" className="mb-6 rounded-control bg-surface p-4">
            <div className="flex flex-wrap items-end gap-4">
              <div className="min-w-48 flex-1">
                <label htmlFor="q" className="mb-1 block text-sm font-semibold text-heading">Hospital, city or CCN</label>
                <div className="relative">
                  <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
                  <input
                    id="q"
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. Mayo or 010001"
                    className={`${control} w-full pl-9 focus:border-ink`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="state" className="mb-1 block text-sm font-semibold text-heading">State</label>
                <select id="state" value={state} onChange={(e) => setState(e.target.value)} className={control}>
                  <option value="">All states</option>
                  {states.map((s) => <option key={s} value={s}>{STATE_NAMES[s] ?? "No state code"}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="peer" className="mb-1 block text-sm font-semibold text-heading">Peer group</label>
                <select id="peer" value={peer} onChange={(e) => setPeer(e.target.value)} className={control}>
                  <option value="">All</option>
                  {[3, 4, 5].map((p) => <option key={p} value={p}>{p} measure groups</option>)}
                </select>
              </div>
              <fieldset>
                <legend className="mb-1 text-sm font-semibold text-heading">Star rating</legend>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      aria-pressed={starFilter.has(n)}
                      onClick={() => toggleStar(n)}
                      className={`min-h-11 min-w-12 rounded-control border px-2.5 text-ui font-bold transition-colors duration-150 ${
                        starFilter.has(n) ? "border-ink bg-ink text-white" : "border-control bg-white text-ink hover:border-ink"
                      }`}
                    >
                      <StarLabel n={n} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-ink">
                <input type="checkbox" checked={ratedOnly} onChange={(e) => setRatedOnly(e.target.checked)} className="size-4 accent-abt-red" />
                Rated only
              </label>
              {hasFilters && (
                <button onClick={clear} className={buttonClass.link}><X aria-hidden className="size-4" /> Clear filters</button>
              )}
            </div>
          </div>

          {error && <Notice tone="error" title="Could not load hospitals">{error}</Notice>}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink py-3 text-sm">
            <p aria-live="polite" className="text-muted">
              <span className="tabular font-bold text-ink">{fmt.int(filtered.length)}</span> {filtered.length === 1 ? "hospital" : "hospitals"}
            </p>
            <p className={`hidden text-muted ${panel ? "" : "md:block"}`}>
              <Term id="group-score">Group scores</Term> are <Term id="standardized">standardized</Term>: 0 is the national mean, higher is better
            </p>
          </div>
          <ScrollFrame label="Hospitals">
            <table className="w-full text-sm">
              <thead className={tableHead}>
                <tr>
                  {header("name", "Hospital")}
                  {header("state", "State")}
                  {header("star", "Rating")}
                  {header("summary", "Summary", "right")}
                  {header("peer", "Peer", "right", "Number of measure groups")}
                  {!panel && GROUP_KEYS.map((k) => header(k, SHORT[k], "right", GROUP_LABELS[k]))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {!rows && !error && Array.from({ length: 8 }, (_, i) => (
                  <tr key={i}><td colSpan={columns} className="px-3 py-2"><Skeleton className="h-6" /></td></tr>
                ))}
                {visible.map((r) => (
                  <tr key={r.id} onClick={() => open(r.id)} className={`cursor-pointer ${r.id === selected ? "bg-abt-red-tint" : "hover:bg-surface"}`}>
                    <td className="max-w-80 px-3 py-2">
                      <a
                        href={`#/hospitals/${r.id}${params}`}
                        aria-current={r.id === selected ? "true" : undefined}
                        className="font-bold text-ink underline decoration-line underline-offset-4 hover:text-abt-red hover:decoration-abt-red"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {hospitalName(r)}
                      </a>
                      <span className="tabular block text-caption text-muted">{[r.city, r.name ? `CCN ${r.id}` : null].filter(Boolean).join(", ")}</span>
                    </td>
                    <td className="px-3 py-2">{r.state}</td>
                    <td className="px-3 py-2"><Stars value={r.star} size={15} /></td>
                    <td className="tabular px-3 py-2 text-right font-bold text-ink">{fmt.score(r.summary)}</td>
                    <td className="tabular px-3 py-2 text-right">{r.peer ?? "–"}</td>
                    {!panel && GROUP_KEYS.map((k) => (
                      <td key={k} className={`tabular px-3 py-2 text-right ${fmt.score(r[k], 2).startsWith("−") ? "text-abt-red-dark" : ""}`}>
                        {fmt.score(r[k], 2)}
                      </td>
                    ))}
                  </tr>
                ))}
                {rows && visible.length === 0 && (
                  <tr><td colSpan={columns} className="px-3 py-10 text-center text-muted">No hospitals match these filters. Clear a filter to widen the list.</td></tr>
                )}
              </tbody>
            </table>
          </ScrollFrame>
          <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft py-3 text-sm">
            <div className="flex items-center gap-3">
              <span className="tabular text-muted">Page {page + 1} of {pages}</span>
              <label className="flex items-center gap-2 text-muted">
                Rows
                <select value={size} onChange={(e) => setSize(Number(e.target.value))} className="min-h-9 rounded-control border border-control bg-white px-2 text-ink">
                  {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            </div>
            <div className="flex gap-2">
              <button aria-label="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)} className={`${buttonClass.secondary} !px-3`}>
                <ChevronLeft aria-hidden className="size-4" />
              </button>
              <button aria-label="Next page" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className={`${buttonClass.secondary} !px-3`}>
                <ChevronRight aria-hidden className="size-4" />
              </button>
            </div>
          </nav>
        </div>

        {panel && (
          <aside aria-label="Hospital details" className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto border-l border-line pl-8">
            {position >= 0 && (
              <div className="mb-3 flex items-center justify-between gap-2 text-sm text-muted">
                <span className="tabular">{fmt.int(position + 1)} of {fmt.int(filtered.length)} in this list</span>
                <span className="flex gap-1">
                  <button className={`${buttonClass.secondary} !min-h-9 !px-2.5 !text-sm`} disabled={position <= 0} onClick={() => open(filtered[position - 1].id)}>
                    <ChevronLeft aria-hidden className="size-4" /> Previous
                  </button>
                  <button className={`${buttonClass.secondary} !min-h-9 !px-2.5 !text-sm`} disabled={position >= filtered.length - 1} onClick={() => open(filtered[position + 1].id)}>
                    Next <ChevronRight aria-hidden className="size-4" />
                  </button>
                </span>
              </div>
            )}
            <HospitalDetailView run={run} ccn={selected} onClose={() => navigate(`/hospitals${params}`)} />
          </aside>
        )}
      </div>
    </>
  );
}
