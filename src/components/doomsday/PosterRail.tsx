"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { watchlist } from "./watchlist";
import dynamic from "next/dynamic";
import type { WarpCard } from "./warp-carousel";

const WarpCarousel = dynamic(() => import("./warp-carousel"), { ssr: false });

export type WatchEntry = (typeof watchlist)[number];

export function PosterRail({ entries, watched, onOpen, onToggle }: {
  entries: readonly WatchEntry[];
  watched: readonly string[];
  onOpen: (entry: WatchEntry) => void;
  onToggle: (id: string) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: "220px" });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const cards = useMemo<WarpCard[]>(() => entries.map((entry) => ({
    image: `/doomsday/${entry[0]}.jpg`,
    title: entry[1],
    value: String(watchlist.indexOf(entry) + 1).padStart(2, "0"),
    footer: String(entry[2]),
    glow: "#8aa867",
    mesh: ["#0c160e", "#2f432c"],
  })), [entries]);
  const position = Math.min(index, entries.length - 1);
  const active = entries[position];

  function move(offset: number) {
    setIndex((position + offset + entries.length) % entries.length);
  }

  if (!active) return null;

  return (
    <div className="dd-poster-rail">
      <div className="dd-poster-stage" ref={stage}>
        {nearViewport && <WarpCarousel key={entries.map(([id]) => id).join(",")} cards={cards} index={position} onIndexChange={setIndex} autoplay={entries.length > 1} step={1} interval={5.5} warp={0.68} background="#0b0e0a" ariaLabel="Watchlist poster carousel" style={{ minHeight: 0 }} />}
      </div>
      <div className="dd-frame dd-rail-controls">
        <div className="dd-rail-navigation">
          <button type="button" onClick={() => move(-1)} disabled={entries.length < 2} aria-label="Previous poster"><ArrowLeft size={19} aria-hidden="true" /></button>
          <button type="button" onClick={() => move(1)} disabled={entries.length < 2} aria-label="Next poster"><ArrowRight size={19} aria-hidden="true" /></button>
        </div>
        <div className="dd-rail-title">
          <span className="dd-label">{cards[position].value} / {active[2]} / {active[3]}</span>
          <button type="button" onClick={() => onOpen(active)}>{active[1]} <ArrowUpRight size={16} aria-hidden="true" /></button>
        </div>
        <button className="dd-button dd-outline" type="button" onClick={() => onToggle(active[0])} aria-pressed={watched.includes(active[0])}><Check size={17} aria-hidden="true" /> {watched.includes(active[0]) ? "Watched" : "Mark watched"}</button>
      </div>
    </div>
  );
}
