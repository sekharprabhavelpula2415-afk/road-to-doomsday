"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ArrowDownRight } from "lucide-react";
import { gsap } from "gsap";
import dynamic from "next/dynamic";

const TemporalLoom = dynamic(() => import("./temporal-loom"), { ssr: false });

const loomSettings = { hueShift: 1.35 };
const title = { lead: "THE ROAD TO", core: "DOOM", suffix: "SDAY" };

function letters(text: string) {
  return Array.from(text).map((letter, index) => (
    <span className="dd-intro-letter" key={index}>{letter === " " ? "\u00a0" : letter}</span>
  ));
}

const shots = [
  { image: "thunder", from: { xPercent: 5, yPercent: -1, scale: 1.24 }, to: { xPercent: -2, yPercent: 2, scale: 1.09 } },
  { image: "arrival", from: { xPercent: -2, yPercent: 2, scale: 1.05 }, to: { xPercent: 3, yPercent: -2, scale: 1.22 } },
  { image: "fracture", from: { xPercent: -6, yPercent: 2, scale: 1.16 }, to: { xPercent: -1, yPercent: -3, scale: 1.29 } },
  { image: "latveria", from: { xPercent: 0, yPercent: 4, scale: 1.11 }, to: { xPercent: -3, yPercent: -1, scale: 1.23 } },
  { image: "assembly", from: { xPercent: 4, yPercent: 2, scale: 1.26 }, to: { xPercent: -1, yPercent: -2, scale: 1.08 } },
];

export function HeaderFilm() {
  const root = useRef<HTMLElement>(null);
  const reel = useRef<gsap.core.Timeline | null>(null);
  const startHandoff = useRef<(() => void) | null>(null);
  const activeClip = useRef<HTMLVideoElement | null>(null);
  const [opening, setOpening] = useState(true);
  const onBeamFormed = useCallback(() => startHandoff.current?.(), []);

  useLayoutEffect(() => {
    const stage = root.current;
    if (!stage) return;
    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: reduce)", () => setOpening(false));

    motion.add("(prefers-reduced-motion: no-preference), (max-width: 650px) and (orientation: portrait)", () => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const frames = gsap.utils.toArray<HTMLDivElement>(".dd-shot", stage);
      const sequence = gsap.timeline({ paused: true, repeat: -1 });
      const portrait = matchMedia("(max-width: 650px) and (orientation: portrait)");
      const wide = matchMedia("(min-width: 1024px)");
      const prepare = (clip: HTMLVideoElement) => {
        const variant = portrait.matches ? "-portrait" : wide.matches ? "-uhd" : "";
        const src = `/doomsday/shot-${clip.dataset.shot}${variant}.mp4`;
        clip.preload = "auto";
        if (clip.getAttribute("src") !== src) {
          delete clip.dataset.ready;
          clip.src = src;
        }
      };
      let fallbackTimer = 0;
      const showMotionFallback = (clip: HTMLVideoElement) => {
        if (!portrait.matches || !visible || document.hidden || activeClip.current !== clip || clip.dataset.ready === "true") return;
        const image = clip.previousElementSibling;
        if (image instanceof HTMLImageElement && !image.hasAttribute("src")) {
          image.src = `/doomsday/shot-${clip.dataset.shot}-motion.webp`;
        }
      };
      const resume = () => {
        const clip = activeClip.current;
        if (!clip || !visible || document.hidden || !clip.paused) return;
        clip.defaultMuted = true;
        clip.muted = true;
        void clip.play().catch(() => showMotionFallback(clip));
        window.clearTimeout(fallbackTimer);
        if (portrait.matches) fallbackTimer = window.setTimeout(() => showMotionFallback(clip), 650);
      };
      const first = frames[0]?.querySelector("video");
      if (first) prepare(first);
      let visible = true;
      const syncPlayback = () => {
        const stop = !visible || document.hidden;
        reel.current?.paused(stop);
        if (stop) activeClip.current?.pause();
        else resume();
      };
      document.addEventListener("visibilitychange", syncPlayback);
      document.addEventListener("pointerup", resume);
      document.addEventListener("touchend", resume, { passive: true });
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
      });
      visibility.observe(stage);
      gsap.set(frames, { autoAlpha: 0 });

      frames.forEach((frame, index) => {
        const start = index * 3.3;
        const camera = frame.querySelector(".dd-shot-media");
        const shutter = frame.querySelector(".dd-shot-shutter");
        const clip = frame.querySelector("video");
        const following = frames[(index + 1) % frames.length].querySelector("video");
        const { from, to } = shots[index];

        sequence
          .call(() => {
            activeClip.current?.pause();
            activeClip.current = clip;
            if (clip) {
              delete clip.dataset.ready;
              prepare(clip);
              if (clip.currentTime > 0) clip.currentTime = 0;
              resume();
              if (following) prepare(following);
            }
          }, [], start + 0.018)
          .set(frame, { visibility: "visible" }, start)
          .fromTo(camera, reduced ? {} : from, { ...(reduced ? {} : to), duration: 3.18, ease: "sine.inOut", immediateRender: false }, start)
          .fromTo(frame, { opacity: 0 }, { opacity: 1, duration: 0.34, ease: "power2.out", immediateRender: false }, start)
          .fromTo(shutter, { opacity: reduced ? 0 : 0.86 }, { opacity: 0, duration: 0.63, ease: "power2.out", immediateRender: false }, start + 0.04)
          .fromTo(".dd-intro-line:last-child .dd-intro-letter",
            { color: "#a7a5a3", textShadow: "0 0 3px #64192a" },
            { color: "#fff5ee", textShadow: "0 0 25px #9d2e41", duration: 0.52, stagger: 0.036, immediateRender: false }, start + 0.17)
          .to(shutter, { opacity: reduced ? 0 : 0.88, duration: 0.28, ease: "power2.in" }, start + 2.72)
          .to(frame, { autoAlpha: 0, duration: 0.24, ease: "power2.in" }, start + 2.9)
          .call(() => {
            clip?.pause();
            clip?.previousElementSibling?.removeAttribute("src");
            if (activeClip.current === clip) activeClip.current = null;
          }, [], start + 3.15);
      });

      const ignition = reduced ? null : stage.querySelector(".dd-ignition");
      const intro = gsap.timeline({ paused: true });
      if (ignition) {
        intro.to(ignition, { autoAlpha: 0, duration: .52, ease: "power2.out" }, 0)
          .fromTo(".dd-laser-lift", { opacity: .36 }, { opacity: 0, duration: .55, ease: "power2.out", immediateRender: false }, 0);
      }
      intro.call(() => {
        reel.current = sequence;
        sequence.pause(0).paused(!visible || document.hidden);
      }, [], .035);
      intro.call(() => setOpening(false), [], .54);

      if (!reduced) intro.from(".dd-title-core .dd-intro-letter",
        { yPercent: 108, scaleY: 0.62, rotateX: -50, opacity: 0, duration: 0.85, stagger: 0.075, ease: "power4.out" }, 0.3)
        .fromTo(".dd-title-core .dd-intro-letter",
          { color: "#8e222f", textShadow: "0 0 4px #882739" },
          { color: "#fff3ec", textShadow: "0 0 35px #dc394c", duration: 0.62, stagger: 0.06 }, 0.64)
        .from(".dd-title-suffix", { clipPath: "inset(0 100% 0 0)", x: -24, opacity: 0, duration: 0.9, ease: "power4.out" }, 1.32)
        .from(".dd-title-suffix .dd-intro-letter", { yPercent: -65, opacity: 0, duration: 0.55, stagger: 0.045, ease: "power3.out" }, 1.4)
        .fromTo(".dd-title-seam", { opacity: 0, scaleY: 0.12 }, { opacity: 1, scaleY: 1, duration: 0.22, repeat: 1, yoyo: true }, 1.53)
        .from(".dd-intro-lead .dd-intro-letter", { yPercent: 75, opacity: 0, duration: 0.64, stagger: 0.026, ease: "power3.out" }, 1.78)
        .from(".dd-intro-kicker, .dd-film-actions", { y: 14, opacity: 0, duration: 0.62, stagger: 0.16 }, 2.1);

      startHandoff.current = () => { intro.play(); };
      if (!ignition) intro.play();

      return () => {
        startHandoff.current = null;
        visibility.disconnect();
        document.removeEventListener("visibilitychange", syncPlayback);
        document.removeEventListener("pointerup", resume);
        document.removeEventListener("touchend", resume);
        window.clearTimeout(fallbackTimer);
        activeClip.current?.pause();
        activeClip.current = null;
        reel.current = null;
      };
    }, root);

    return () => motion.revert();
  }, []);

  return (
    <section id="trailer" className="dd-opening" ref={root} aria-label="Avengers: Doomsday trailer highlights">
      <div className="dd-opening-screen">
        <div className="dd-shot-stack" aria-hidden="true">
          {shots.map(({ image }, index) => (
            <div className="dd-shot" key={image}>
              <div className="dd-shot-media">
                <picture>
                  <source media="(max-width: 650px) and (orientation: portrait)" srcSet={`/doomsday/shot-${image}-portrait.webp`} />
                  <source media="(min-width: 1024px)" srcSet={`/doomsday/shot-${image}-uhd.webp`} />
                  <img src={`/doomsday/shot-${image}.webp`} alt="" width={1920} height={804} fetchPriority={index === 0 ? "high" : "auto"} />
                </picture>
                {/* Loaded only when the browser delays or blocks inline video. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="dd-shot-motion-fallback" alt="" />
                <video data-shot={image} muted playsInline preload="none"
                  onPlaying={({ currentTarget }) => {
                    currentTarget.dataset.ready = "true";
                    currentTarget.previousElementSibling?.removeAttribute("src");
                  }} />
              </div>
              <div className="dd-shot-shutter" />
            </div>
          ))}
        </div>
        {opening && <div className="dd-ignition" aria-hidden="true"><TemporalLoom quality="low" settings={loomSettings} onLaserRelease={onBeamFormed} style={{ height: "100%" }} /></div>}
        <div className="dd-film-grade" aria-hidden="true" />
        <div className="dd-laser-lift" aria-hidden="true" />
        <div className="dd-frame dd-intro-copy">
          <p className="dd-label dd-intro-kicker">A Marvel fan watch guide</p>
          <h1 className="dd-intro-title" aria-label="The Road to Doomsday">
            <span className="dd-intro-line dd-intro-lead" aria-hidden="true">{letters(title.lead)}</span>
            <span className="dd-intro-line dd-intro-lockup" aria-hidden="true">
              <span className="dd-title-core">{letters(title.core)}</span>
              <span className="dd-title-suffix"><span className="dd-title-seam" />{letters(title.suffix)}</span>
            </span>
          </h1>
        </div>
        <div className="dd-frame dd-film-actions" inert={opening}>
          <a href="#watchlist">Explore watchlist <ArrowDownRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
