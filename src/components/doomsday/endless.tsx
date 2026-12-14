"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const characters = [
  ["peggy", "Peggy Carter"],
  ["sam", "Sam Wilson / Captain America"],
  ["shuri", "Shuri"],
  ["thor", "Thor"],
  ["teams", "The Avengers, New Avengers & Fantastic Four"],
  ["gambit-shang-chi", "Gambit and Shang-Chi"],
  ["mystique", "Mystique"],
  ["ant-man-stature", "Ant-Man & Cassie Lang"],
  ["cyclops", "Cyclops"],
  ["steve-thor", "Steve Rogers and Thor"],
] as const;

const TOTAL = characters.length;
const Z_FAR = -2400;
const Z_NEAR = 780;
const RANGE = Z_NEAR - Z_FAR;
const DURATION = 16;
const FADE_IN = 0.06;
const FADE_OUT = 0.04;

const css = `
.endless-root,
.endless-root *,
.endless-root *::before,
.endless-root *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.endless-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #000000;
  color: #ffffff;
  font-family: inherit;
  user-select: none;
  pointer-events: none;
}

.endless-root .endless-scene {
  position: absolute;
  inset: 0;
  -webkit-perspective: 1100px;
  perspective: 1100px;
  -webkit-perspective-origin: 50% 50%;
  perspective-origin: 50% 50%;
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
}

.endless-root .endless-world {
  position: absolute;
  inset: 0;
  -webkit-transform: translate3d(0, 0, 0);
  transform: translate3d(0, 0, 0);
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
}

.endless-root .endless-plane {
  position: absolute;
  top: 50%;
  left: 50%;
  background-color: #000000;
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
  transform-origin: 50% 50%;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  will-change: transform;
}

.endless-root .endless-plane img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  pointer-events: none;
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
}

/* iOS WebKit flattens nested 3D when an ancestor uses overflow: hidden. */
@supports (-webkit-touch-callout: none) {
  .endless-root {
    overflow: visible;
    -webkit-clip-path: inset(0);
    clip-path: inset(0);
  }
}
`;

function opacityForProgress(progress: number) {
  if (progress < FADE_IN) return Math.max(0, progress / FADE_IN);
  if (progress > 1 - FADE_OUT) return Math.max(0, (1 - progress) / FADE_OUT);
  return 1;
}

function getLayout(width: number) {
  const planeW = width < 768 ? Math.min(width * 0.32, 220) : Math.min(width * 0.31, 440);
  return {
    planeW,
    planeH: planeW * (2 / 3),
    offsetX: width * 0.27,
    angle: 24,
  };
}

export default function Endless() {
  const worldRef = useRef<HTMLDivElement>(null);
  const tweens = useRef<gsap.core.Tween[]>([]);
  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;

    const planes = Array.from(world.querySelectorAll<HTMLElement>(".endless-plane"));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gsap.set(world, { force3D: true });
    const lettering = world.querySelector(".endless-title");
    gsap.set(lettering, { xPercent: -50, yPercent: -50, z: -2750, scale: 3.5 });
    const applyLayout = () => {
      const { planeW, planeH, offsetX, angle } = getLayout(world.clientWidth);
      planes.forEach((plane, index) => {
        const isLeft = index % 2 === 0;
        plane.style.width = `${planeW}px`;
        plane.style.height = `${planeH}px`;
        gsap.set(plane, {
          xPercent: -50,
          yPercent: -50,
          x: isLeft ? -offsetX : offsetX,
          y: 0,
          rotationY: isLeft ? angle : -angle,
          force3D: true,
        });
      });
    };

    applyLayout();

    planes.forEach((plane, index) => {
      const img = plane.querySelector("img") as HTMLImageElement;
      const caption = plane.querySelector<HTMLElement>(".endless-character-name")!;
      const setOpacity = gsap.quickSetter(caption, "opacity");
      const setGlow = gsap.quickSetter(caption, "--character-light");
      const reveal = gsap.utils.clamp(0, 1);
      const ease = gsap.parseEase("power2.inOut");
      const updateCaption = (progress: number) => {
        const focus = ease(reveal((progress - .62) / .27));
        const visibility = opacityForProgress(progress);
        setOpacity((.22 + .78 * focus) * visibility);
        setGlow(focus * visibility);
      };
      const startProgress = index / TOTAL;
      updateCaption(startProgress);

      gsap.set(plane, { z: Z_FAR + startProgress * RANGE });
      img.style.opacity = String(opacityForProgress(startProgress));
      plane.style.zIndex = String(Math.round(startProgress * 1000));

      if (reduceMotion) return;

      const tween = gsap.fromTo(
        plane,
        { z: Z_FAR },
        {
          z: Z_NEAR,
          duration: DURATION,
          ease: "none",
          repeat: -1,
          paused: true,
          immediateRender: false,
          onUpdate() {
            const progress = this.progress();
            img.style.opacity = String(opacityForProgress(progress));
            updateCaption(progress);
            plane.style.zIndex = String(Math.round(progress * 1000));
          },
        },
      );

      tween.progress(startProgress);
      tweens.current.push(tween);
    });

    const resize = new ResizeObserver(applyLayout);
    resize.observe(world);
    const observer = new IntersectionObserver(([entry]) => {
      tweens.current.forEach((tween) => tween.paused(!entry.isIntersecting));
    });
    observer.observe(world);

    return () => {
      resize.disconnect();
      observer.disconnect();
      tweens.current.forEach((tween) => tween.kill());
      tweens.current = [];
      gsap.killTweensOf(planes);
    };
  }, []);

  return (
    <section className="endless-root" aria-label="Avengers: Doomsday character corridor">
      <style>{css}</style>
      <div className="endless-scene">
        <div className="endless-world" ref={worldRef}>
          <div className="endless-title" aria-hidden="true"><span className="endless-avengers" /><span className="endless-doomsday" /></div>
          {characters.map(([id, name]) => (
            <div className="endless-plane" key={id}>
              <img src={`/doomsday/cast-${id}.webp`} alt="" loading="lazy" decoding="async" />
              <span className="endless-character-name">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export { Endless as Component };
