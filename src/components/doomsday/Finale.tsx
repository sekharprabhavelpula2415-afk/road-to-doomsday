"use client";

import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "./SectionHeading";

const clips = {
  infinity: "Avengers: Infinity War",
  endgame: "Avengers: Endgame",
  strange: "Doctor Strange in the Multiverse of Madness",
  wakanda: "Black Panther: Wakanda Forever",
  thunderbolts: "Thunderbolts*",
  "fantastic-four": "The Fantastic Four: First Steps",
  doomsday: "Avengers: Doomsday",
  "infinity-charge": "Avengers: Infinity War",
  "endgame-portal": "Avengers: Endgame",
  "strange-sanctum": "Doctor Strange in the Multiverse of Madness",
  "wakanda-flight": "Black Panther: Wakanda Forever",
  "fantastic-torch": "The Fantastic Four: First Steps",
} as const;

type ClipId = keyof typeof clips;
const lanes: readonly (readonly ClipId[])[] = [
  ["infinity", "wakanda", "strange"],
  ["fantastic-four", "endgame", "doomsday"],
  ["thunderbolts", "strange-sanctum", "infinity-charge"],
  ["endgame-portal", "wakanda-flight", "fantastic-torch"],
];

function FilmMarquee({ ids, reverse }: { ids: readonly ClipId[]; reverse: boolean }) {
  return (
    <div className="dd-finale-lane" data-reverse={reverse}>
      <div className="dd-finale-track">
        {ids.map((id) => (
          <figure className="dd-finale-frame" key={id}>
            <video poster={`/doomsday/finale/${id}.webp`} data-source={`/doomsday/finale/${id}.mp4`} muted playsInline loop preload="none" />
            <figcaption>{clips[id]}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function Finale() {
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wall = stage.current;
    if (!wall) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "360px" });
    observer.observe(wall);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const wall = stage.current;
    if (!wall || !ready) return;
    const videos = Array.from(wall.querySelectorAll<HTMLVideoElement>("video"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const visible = new Set<HTMLVideoElement>();
    let playing = new Set<HTMLVideoElement>();
    let rotation = 0;
    const sync = () => {
      const eligible = videos.filter((video) => visible.has(video));
      const limit = 3;
      const next = new Set<HTMLVideoElement>();
      if (!motion.matches && !document.hidden) {
        for (let slot = 0; slot < Math.min(eligible.length, limit); slot++) {
          next.add(eligible[(rotation + slot) % eligible.length]);
        }
      }
      for (const video of playing) {
        if (!next.has(video)) video.pause();
      }
      for (const video of next) {
        if (!video.getAttribute("src") && video.dataset.source) video.src = video.dataset.source;
        if (video.paused) void video.play().catch(() => {});
      }
      playing = next;
    };
    const syncPage = () => {
      wall.dataset.documentVisible = String(!document.hidden);
      sync();
    };
    const frames = new IntersectionObserver((entries) => {
      entries.forEach(({ target, intersectionRatio }) => {
        const video = target as HTMLVideoElement;
        if (intersectionRatio >= 0.18) visible.add(video);
        else visible.delete(video);
      });
      sync();
    }, { threshold: 0.18 });
    const rotate = window.setInterval(() => {
      if (visible.size > 3 && !motion.matches && !document.hidden) {
        rotation = (rotation + 3) % visible.size;
        sync();
      }
    }, 3200);
    const stageVisibility = new IntersectionObserver(([entry]) => {
      wall.dataset.visible = String(entry.isIntersecting);
    });
    videos.forEach((video) => frames.observe(video));
    stageVisibility.observe(wall);
    motion.addEventListener("change", syncPage);
    document.addEventListener("visibilitychange", syncPage);
    syncPage();
    return () => {
      window.clearInterval(rotate);
      frames.disconnect();
      stageVisibility.disconnect();
      motion.removeEventListener("change", syncPage);
      document.removeEventListener("visibilitychange", syncPage);
      videos.forEach((video) => video.pause());
    };
  }, [ready]);

  return (
    <section id="highlights" className="dd-experiences dd-finale" aria-labelledby="highlights-title">
      <div className="dd-frame dd-section-head">
        <div>
          <p className="dd-label">Marvel trailer highlights</p>
          <SectionHeading id="highlights-title" title="The road so far" />
        </div>
      </div>
      <div className="dd-finale-wall" ref={stage} aria-hidden="true">
        <div className="dd-finale-rig">
          {ready && lanes.map((ids, index) => <FilmMarquee key={index} ids={ids} reverse={index % 2 === 1} />)}
        </div>
      </div>
      <ul className="sr-only">{Array.from(new Set(Object.values(clips))).map((title) => <li key={title}>{title}</li>)}</ul>
    </section>
  );
}
