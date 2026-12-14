"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronRight, Crosshair, X } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { filmSite, phases, watchlist } from "./watchlist";
import { Finale } from "./Finale";
import { Experiences } from "./Experiences";
import { HeaderFilm } from "./HeaderFilm";
import { MotionWords, SectionHeading } from "./SectionHeading";
import { PosterRail, type WatchEntry } from "./PosterRail";
import "./doomsday.css";

const storageKey = "doomsday-watched-v1";
const opening = Date.parse("2026-12-18T00:00:00-05:00");

type Filter = "all" | "essential" | "supporting" | "remaining";

function Countdown() {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, Math.floor((opening - Date.now()) / 1000)));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    ["Days", 86400, Infinity], ["Hours", 3600, 24],
    ["Mins", 60, 60], ["Secs", 1, 60],
  ] as const;
  return (
    <div className="dd-count">
      <span className="dd-label">{remaining === 0 ? "U.S. release · Dec 18, 2026" : "U.S. release countdown"}</span>
      <div className="dd-clock" aria-label="Time until December 18, 2026 Eastern Time">
        {units.map(([label, seconds, limit]) => (
          <div key={label}><strong>{remaining === null ? "–" : String(Math.floor(remaining / seconds) % limit).padStart(2, "0")}</strong><span>{label}</span></div>
        ))}
      </div>
    </div>
  );
}

export default function Doomsday() {
  const [watched, setWatched] = useState<string[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<WatchEntry | null>(null);
  const site = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(stored)) setWatched(watchlist.map(([id]) => id).filter((id) => stored.includes(id)));
    } catch {
      // Progress remains available for the current visit.
    }
  }, []);

  useEffect(() => {
    if (!site.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".dd-intro-copy", {
        y: 64, opacity: 0.28, ease: "none",
        scrollTrigger: { trigger: ".dd-opening", start: "top top", end: "bottom 35%", scrub: 0.45 },
      });

      site.current?.querySelectorAll(".dd-section-head").forEach((head) => {
        const section = head.closest("section");
        const words = head.querySelectorAll(".dd-heading-word");
        const sequence = gsap.timeline({ scrollTrigger: { trigger: head, start: "top 91%", once: true } });
        const world = section?.id === "multiverse";
        const doom = section?.id === "doom";
        sequence
          .from(head.querySelector(".dd-label"), { opacity: 0, y: 6, duration: .45 })
          .fromTo(words,
            { yPercent: world ? 0 : 100, xPercent: world ? (index: number) => index % 2 ? 38 : -38 : 0, opacity: 0, filter: doom ? "blur(14px)" : "blur(3px)" },
            { yPercent: 0, xPercent: 0, opacity: 1, filter: "blur(0px)", duration: doom ? 1.25 : .85, stagger: .16, ease: "power4.out" }, .15);
        if (section?.id === "watchlist") {
          sequence.from(section.querySelectorAll(".dd-progress > *, .dd-filters button"),
            { opacity: 0, y: 11, duration: .44, stagger: .05, ease: "power2.out" }, .42);
        }
      });

      gsap.from(".dd-guide-lead .dd-heading-word", {
        opacity: 0, yPercent: 48, stagger: 0.022, duration: .52, ease: "power2.out",
        scrollTrigger: { trigger: ".dd-guide-lead", start: "top 92%", once: true },
      });
    }, site);
    return () => motion.revert();
  }, []);

  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  function toggle(id: string) {
    const next = watched.includes(id) ? watched.filter((entry) => entry !== id) : [...watched, id];
    setWatched(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
  }

  const completed = watched.length;
  const next = watchlist.find(([id]) => !watched.includes(id));
  const visiblePhases = phases.filter((phase) => filter === "all" || filter === "remaining" || phase.id === filter);
  const visibleEntries = filter === "all" ? watchlist
    : filter === "remaining" ? watchlist.filter(([id]) => !watched.includes(id))
    : visiblePhases[0].entries;

  return (
    <div className="dd" ref={site}>
      <header className="dd-header" id="top">
        <a className="dd-brand" href="#top"><Crosshair size={22} aria-hidden="true" /><span>ROAD TO <b>DOOMSDAY</b></span></a>
        <nav aria-label="Doomsday guide"><a href="#trailer">Opening</a><a href="#watchlist">Watchlist</a><a href="#multiverse">Characters</a><a href="#doom">Doom</a></nav>
        <a className="dd-release" href={filmSite} target="_blank" rel="noreferrer"><span /> DEC 18, 2026 <ArrowUpRight size={14} aria-hidden="true" /></a>
      </header>
      <main id="main-content">
        <HeaderFilm />
        <div className="dd-frame dd-guide-lead">
          <p><MotionWords text="From Endgame to Avengers: Doomsday. Catch up on 14 films and seasons before the multiverse collides." /></p>
          <Countdown />
        </div>

        <section id="watchlist" className="dd-watchlist" aria-labelledby="watchlist-title">
          <div className="dd-frame dd-section-head">
            <div><p className="dd-label">Post-Endgame viewing order</p><SectionHeading id="watchlist-title" title="The watchlist" /></div>
            <div className="dd-progress">
              <div><span className="dd-label">Your progress</span><b>{completed} / {watchlist.length} watched</b></div>
              <progress value={completed} max={watchlist.length} aria-label="Your watchlist progress" />
              {next ? <button type="button" onClick={() => setSelected(next)}>Up next · {next[1]} <ChevronRight size={15} aria-hidden="true" /></button> : <p>Watchlist complete</p>}
            </div>
          </div>
          <div className="dd-frame dd-filters" aria-label="Filter watchlist">
            {([["all", "All titles"], ["essential", "Essential"], ["supporting", "Supporting"], ["remaining", "Unwatched"]] as const).map(([value, label]) => (
              <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
          {visibleEntries.length ? <PosterRail key={filter} entries={visibleEntries} watched={watched} onOpen={setSelected} onToggle={toggle} /> : <p className="dd-frame dd-empty" role="status">You’ve watched every title on the list.</p>}
          <details className="dd-frame dd-watch-order">
            <summary>View full watch order</summary>
            {phases.map((phase) => (
              <div key={phase.id} className="dd-phase">
                <div className="dd-phase-head"><h3>{phase.title}</h3><span className="dd-label">{phase.entries.length} titles</span></div>
                <ol className="dd-order-list">
                  {phase.entries.map((entry) => {
                    const done = watched.includes(entry[0]);
                    return (
                      <li key={entry[0]}>
                        <button type="button" onClick={() => setSelected(entry)}>
                          <span className="dd-label">{String(watchlist.indexOf(entry) + 1).padStart(2, "0")}</span>
                          {entry[1]}
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </button>
                        <button className="dd-watched" aria-label={`Watched: ${entry[1]}`} aria-pressed={done} onClick={() => toggle(entry[0])}><Check size={15} aria-hidden="true" /> {done ? "Watched" : "Mark watched"}</button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </details>
        </section>
        <Experiences />
        <Finale />
      </main>
      <footer className="dd-footer dd-frame"><a className="dd-brand" href="#top"><Crosshair size={20} aria-hidden="true" /> ROAD TO DOOMSDAY</a><span>Unofficial Marvel fan guide</span><a href={filmSite} target="_blank" rel="noreferrer">Official film page <ArrowUpRight size={15} aria-hidden="true" /></a></footer>
      <dialog ref={dialog} className="dd-dialog" aria-labelledby="dd-dialog-title" onClose={() => setSelected(null)} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="dd-dialog-body">
          <button className="dd-close" onClick={() => dialog.current?.close()} aria-label="Close" autoFocus><X size={24} aria-hidden="true" /></button>
          {selected && <>
            <p className="dd-label">{selected[2]} / {selected[3]}</p><h2 id="dd-dialog-title">{selected[1]}</h2>
            <p className="dd-label">{selected[4]}</p><p>{selected[5]}</p>
            <button className="dd-button dd-solid" aria-pressed={watched.includes(selected[0])} onClick={() => toggle(selected[0])}><Check size={17} aria-hidden="true" /> {watched.includes(selected[0]) ? "Watched" : "Mark watched"}</button>
          </>}
        </div>
      </dialog>
    </div>
  );
}
