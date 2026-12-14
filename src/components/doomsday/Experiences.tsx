"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { gsap } from "gsap";
import { filmSite } from "./watchlist";
import { SectionHeading } from "./SectionHeading";

const Corridor = dynamic(() => import("./endless"), { ssr: false });
const Fluid = dynamic(() => import("./fluid-type"), { ssr: false });
const fluidLines = ["DOOM"];
const doomArtwork = { src: "/doomsday/etched-doom-mask.svg", crop: [0, 0, 349, 60] } as const;
const fluidColors = ["#121a16", "#61796a", "#23231f", "#a2a594"];

function useNearStage() {
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "300px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { stage, ready };
}

export function Experiences() {
  const corridor = useNearStage();
  const doom = useNearStage();
  const photo = useRef<HTMLDivElement>(null);
  const cursor = useRef({ x: 0, y: 0, active: false });
  const aim = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null);

  useLayoutEffect(() => {
    if (!photo.current) return;
    const portrait = photo.current;
    const point = { x: 0, y: 0 };
    const paint = () => {
      portrait.style.setProperty("--reveal-x", `${point.x}px`);
      portrait.style.setProperty("--reveal-y", `${point.y}px`);
    };
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const settings = { duration: 0.25, ease: "power3.out", onUpdate: paint };
      aim.current = { x: gsap.quickTo(point, "x", settings), y: gsap.quickTo(point, "y", settings) };
      return () => { aim.current = null; };
    });
    return () => motion.revert();
  }, []);

  function reveal(x: number, y: number) {
    const portrait = photo.current;
    if (!portrait) return;
    const starting = !cursor.current.active;
    cursor.current = { x, y, active: true };
    if (aim.current) {
      aim.current.x(x, starting ? x : undefined);
      aim.current.y(y, starting ? y : undefined);
    }
    if (starting || !aim.current) {
      portrait.style.setProperty("--reveal-x", `${x}px`);
      portrait.style.setProperty("--reveal-y", `${y}px`);
    }
    portrait.dataset.lit = "true";
  }

  function hidePortrait() {
    cursor.current.active = false;
    if (photo.current) photo.current.dataset.lit = "false";
  }

  function moveLight(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    reveal(event.clientX - bounds.left, event.clientY - bounds.top);
  }

  function moveWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      hidePortrait();
      return;
    }
    const step = {
      ArrowLeft: [-42, 0], ArrowRight: [42, 0], ArrowUp: [0, -42], ArrowDown: [0, 42],
    }[event.key];
    if (!step) return;
    event.preventDefault();
    const { clientWidth: width, clientHeight: height } = event.currentTarget;
    const { x, y, active } = cursor.current;
    reveal(
      gsap.utils.clamp(0, width, (active ? x : width / 2) + step[0]),
      gsap.utils.clamp(0, height, (active ? y : height / 2) + step[1]),
    );
  }

  return (
    <>
      <section id="multiverse" className="dd-experiences" aria-labelledby="multiverse-title">
        <div className="dd-frame dd-section-head"><div><p className="dd-label">Avengers: Doomsday</p><SectionHeading id="multiverse-title" title="Worlds collide" /></div></div>
        <div className="dd-cast-stage" ref={corridor.stage}>{corridor.ready && <Corridor />}</div>
        <div className="dd-frame"><a className="dd-photo-source" href={filmSite} target="_blank" rel="noreferrer">Character stills courtesy of Marvel Studios</a></div>
      </section>
      <section id="doom" className="dd-frame dd-experiences" aria-labelledby="doom-title">
        <div className="dd-section-head"><div><p className="dd-label">Victor von Doom</p><SectionHeading id="doom-title" title="Behind the mask" /></div></div>
        <div className="dd-doom-stage" ref={doom.stage} role="region" aria-label="Doctor Doom cursor reveal" aria-describedby="doom-instructions" tabIndex={0}
          onPointerMove={moveLight} onPointerDown={moveLight} onPointerLeave={hidePortrait} onPointerCancel={hidePortrait}
          onPointerUp={(event) => { if (event.pointerType !== "mouse") hidePortrait(); }}
          onKeyDown={moveWithKeyboard} onBlur={hidePortrait}>
          <div className="dd-doom-picture" ref={photo} data-lit="false" aria-hidden="true" />
          <div className="dd-doom-wordmark" aria-hidden="true" />
          {doom.ready && <Fluid lines={fluidLines} artwork={doomArtwork} colors={fluidColors} outline="rgba(145,164,151,.32)" spill={0.36} linger={1.28} />}
          <p id="doom-instructions" className="dd-doom-instruction dd-label">Move, touch, or use the arrow keys to reveal</p>
        </div>
      </section>
    </>
  );
}
