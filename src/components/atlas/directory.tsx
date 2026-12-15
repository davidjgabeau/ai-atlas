"use client";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDownAZ,
  ArrowRight,
  ChevronDown,
  Search,
  X,
  Check,
  LayoutGrid,
  List,
} from "lucide-react";
import { normalizeCompanyStage } from "@/lib/company-stages";
import {
  getCompanyLogoSource,
  getDomainFromUrl,
} from "@/lib/logos/companyLogoSource";
import type { Entry } from "@/lib/atlas/data";
import { label } from "@/lib/atlas/period";
import { Sector, sectors } from "./sector";

export function Logo({
  name,
  logo,
  website,
}: Pick<Entry, "name" | "logo" | "website">) {
  const [failed, setFailed] = useState(false);
  const src = getCompanyLogoSource({ logoUrl: logo, websiteUrl: website });
  return (
    <span className="company-mark" aria-hidden>
      {!src || failed ? (
        name[0]
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- external company favicons
        <img
          src={src}
          alt=""
          width="34"
          height="34"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          ref={(el) => {
            if (el?.complete && !el.naturalWidth) setFailed(true);
          }}
        />
      )}
    </span>
  );
}
const clean = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function Directory({ entries }: { entries: Entry[] }) {
  const params = useSearchParams(),
    path = usePathname(),
    search = useRef<HTMLInputElement>(null);
  const q = params.get("q") ?? params.get("search") ?? "",
    stage = params.get("stage") || "",
    sector = params.get("category") || "",
    area = params.get("borough") || "",
    recent = params.get("sort") === "recent",
    grid = params.get("view") === "grid";
  const limit = Math.max(24, Number(params.get("show")) || 24);
  const early = stage === "Early";
  function change(key: string, value: string) {
    const p = new URLSearchParams(params.toString());
    if (key !== "show" && key !== "view") p.delete("show");
    if (key === "q") p.delete("search");
    if (value) p.set(key, value);
    else p.delete(key);
    window.history.replaceState(null, "", path + (p.size ? "?" + p : ""));
  }
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLSelectElement
        )
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    }
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, []);
  const tokens = clean(q.trim()).split(/\s+/);
  const rows = entries.filter((c) => {
    const text = clean(
      [
        c.name,
        c.slug,
        c.website,
        c.description,
        c.category,
        sectors[c.category][0],
        c.stage,
        ...c.founders,
        ...c.places.flatMap((o) => [o.neighborhood, o.borough]),
      ].join(" "),
    );
    return (
      tokens.every((t) => text.includes(t)) &&
      (!sector || sector === c.category) &&
      (!stage ||
        stage === c.group ||
        stage === c.stage ||
        normalizeCompanyStage(c.stage) === stage) &&
      (!area ||
        c.places.some((o) => o.borough === area || o.neighborhood === area))
    );
  });
  if (recent) rows.sort((a, b) => b.added.localeCompare(a.added));
  const active = !!(q || area || stage || sector);
  const reset = () => window.history.replaceState(null, "", path);
  const places = Array.from(
    new Set(
      entries.flatMap((c) =>
        c.places.map((o) => o.neighborhood).filter(Boolean),
      ),
    ),
  ).sort();
  return (
    <section className="directory wrap" id="directory">
      <div className="dir-top">
        <h2>
          Company directory <span aria-live="polite">{rows.length}</span>
        </h2>
        <div className="view-actions">
          {active && (
            <button className="reset" onClick={reset}>
              Clear filters
            </button>
          )}
          <div className="switch-view">
            {[
              [List, "List"],
              [LayoutGrid, "Grid"],
            ].map(([Icon, name], i) => (
              <button
                key={String(name)}
                aria-label={name + " view"}
                aria-pressed={grid === !!i}
                onClick={() => change("view", i ? "grid" : "")}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="controls">
        <div className="finder">
          <Search size={19} />
          <input
            aria-label="Search companies, founders or keywords"
            ref={search}
            placeholder="Search companies, founders, keywords…"
            value={q}
            onChange={(e) => change("q", e.target.value)}
          />
          {q ? (
            <button
              aria-label="Clear search"
              onClick={() => {
                change("q", "");
                search.current?.focus();
              }}
            >
              <X size={17} />
            </button>
          ) : (
            <kbd>/</kbd>
          )}
        </div>
        <div className="choice">
          <select
            aria-label="Sector"
            value={sector}
            onChange={(e) => change("category", e.target.value)}
          >
            <option value="">All sectors</option>
            {Object.entries(sectors)
              .sort((a, b) => a[1][0].localeCompare(b[1][0]))
              .map(([s, [name]]) => (
                <option key={s} value={s}>
                  {name}
                </option>
              ))}
          </select>
          <ChevronDown />
        </div>
        <div className="choice">
          <select
            aria-label="Stage"
            value={stage}
            onChange={(e) => change("stage", e.target.value)}
          >
            <option value="">All stages</option>
            {[
              "Early",
              "Pre-seed",
              "Seed",
              "Series A",
              "Growth",
              "Public",
              "Acquired",
              "Unknown",
            ].map((s) => (
              <option value={s} key={s}>
                {s === "Early"
                  ? "Early stage"
                  : s === "Growth"
                    ? "Series B+ / Growth"
                    : s}
              </option>
            ))}
          </select>
          <ChevronDown />
        </div>
        <div className="choice">
          <select
            aria-label="Location"
            value={area}
            onChange={(e) => change("borough", e.target.value)}
          >
            <option value="">All locations</option>
            <optgroup label="Boroughs">
              {Array.from(
                new Set(entries.flatMap((c) => c.places.map((o) => o.borough))),
              )
                .sort()
                .map((b) => (
                  <option key={b}>{b}</option>
                ))}
            </optgroup>
            <optgroup label="Neighborhoods">
              {places.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </optgroup>
          </select>
          <ChevronDown />
        </div>
        <button
          className="early"
          aria-pressed={early}
          onClick={() => change("stage", early ? "" : "Early")}
        >
          <span>{early && <Check size={13} />}</span>Early stage
        </button>
      </div>
      {(early || area) && (
        <p className="filter-info">
          {early &&
            "Early stage includes pre-seed, seed, Series A and profiles labeled early stage. "}
          {area &&
            "Locations include documented and reported offices, including announced moves."}
        </p>
      )}
      <div className="table-head row-cols">
        <div className="choice sort">
          <ArrowDownAZ />
          <select
            aria-label="Sort companies"
            value={recent ? "recent" : "name"}
            onChange={(e) =>
              change("sort", e.target.value === "name" ? "" : "recent")
            }
          >
            <option value="name">Company A–Z</option>
            <option value="recent">Last added</option>
          </select>
          <ChevronDown />
        </div>
        <span>What they do</span>
        <span>Sector</span>
        <span>Stage</span>
      </div>
      <div className={grid ? "results cards" : "results"}>
        {rows.slice(0, limit).map((c) => (
          <Link
            key={c.slug}
            className="entry row-cols"
            href={"/companies/" + c.slug}
            prefetch={false}
          >
            <div className="identity">
              <Logo {...c} />
              <div>
                <strong>{c.name}</strong>
                <small>
                  {recent && c.added
                    ? "Added " + label(c.added, true)
                    : getDomainFromUrl(c.website)}
                </small>
              </div>
            </div>
            <p>{c.description}</p>
            <Sector category={c.category} />
            <span className="phase">{c.stage}</span>
            <ArrowRight size={17} className="jump" />
          </Link>
        ))}
      </div>
      {!rows.length ? (
        <div className="empty">
          <h3>No matching companies</h3>
          <button onClick={reset}>Clear search and filters</button>
        </div>
      ) : (
        rows.length > limit && (
          <button
            className="more"
            onClick={() => change("show", String(limit + 24))}
          >
            Show {Math.min(rows.length - limit, 24)} more companies{" "}
            <ChevronDown size={16} />
          </button>
        )
      )}
      <div className="fine">
        <span>
          Showing {Math.min(rows.length, limit)} of {rows.length} companies
        </span>
        <Link href="/trends#method">
          Coverage and methodology <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}
