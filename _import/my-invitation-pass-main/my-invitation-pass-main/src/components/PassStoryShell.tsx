import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buildPassStory } from "@/lib/pass-story/build";
import type { PassStoryInput, PassStorySlide } from "@/lib/pass-story/types";

const MOOD_BG: Record<PassStorySlide["mood"], [string, string]> = {
  card: ["#120E0A", "#2A1A12"],
  ceremony: ["#1A120C", "#3D2A18"],
  reception: ["#140F0C", "#4A3420"],
  venue: ["#0E1218", "#1F2A38"],
  dress: ["#16110E", "#2C2018"],
  neutral: ["#0B0E13", "#1A1F28"],
};

type Props = {
  input: PassStoryInput;
  card: ReactNode;
  cardActions?: ReactNode;
};

/**
 * Histoire du pass — pages pleine hauteur, glissement guidé + transitions cinéma.
 */
export function PassStoryShell({ input, card, cardActions }: Props) {
  const story = useMemo(() => buildPassStory(input), [input]);
  const [index, setIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const indexRef = useRef(0);
  const lockRef = useRef(false);
  const touchYRef = useRef(0);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  const goTo = useCallback(
    (next: number) => {
      const el = scrollerRef.current;
      if (!el) return;
      const clamped = Math.max(0, Math.min(story.slides.length - 1, next));
      if (clamped === indexRef.current && Math.abs(el.scrollTop - clamped * el.clientHeight) < 8) {
        return;
      }
      lockRef.current = true;
      indexRef.current = clamped;
      setIndex(clamped);
      el.scrollTo({ top: clamped * el.clientHeight, behavior: "smooth" });
      window.setTimeout(() => {
        lockRef.current = false;
      }, 780);
    },
    [story.slides.length],
  );

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const onScroll = () => {
      if (lockRef.current) return;
      const h = el.clientHeight || 1;
      const next = Math.round(el.scrollTop / h);
      if (next !== indexRef.current && next >= 0 && next < story.slides.length) {
        indexRef.current = next;
        setIndex(next);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 12) return;
      e.preventDefault();
      if (lockRef.current) return;
      goTo(indexRef.current + (e.deltaY > 0 ? 1 : -1));
    };

    const onTouchStart = (e: TouchEvent) => {
      touchYRef.current = e.touches[0]?.clientY ?? 0;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const y = e.changedTouches[0]?.clientY ?? touchYRef.current;
      const dy = touchYRef.current - y;
      if (Math.abs(dy) < 42) return;
      if (lockRef.current) return;
      goTo(indexRef.current + (dy > 0 ? 1 : -1));
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [goTo, story.slides.length]);

  const accent = story.family === "mariage" ? "#C9A24B" : "hsl(var(--primary))";
  const hasMore = index < story.slides.length - 1;

  return (
    <div className="pass-story-root">
      <div ref={scrollerRef} className="pass-story-scroller pass-story-scroller--cinema">
        {story.slides.map((slide, i) => {
          const [c0, c1] = MOOD_BG[slide.mood];
          const active = i === index;
          if (slide.id === "card") {
            return (
              <section
                key={slide.id}
                className={`pass-story-slide pass-story-slide--card${active ? " is-active" : ""}`}
                style={{
                  background: slide.coverUrl
                    ? undefined
                    : `linear-gradient(165deg, ${c0}, ${c1})`,
                }}
              >
                {slide.coverUrl ? (
                  <div
                    className="pass-story-cover pass-story-cover--card pass-story-cover--cinema"
                    style={{
                      backgroundImage: `linear-gradient(180deg, rgba(18,14,10,.28), rgba(18,14,10,.78)), url(${slide.coverUrl})`,
                    }}
                  />
                ) : null}
                <div className="pass-story-card-inner">
                  {card}
                  {cardActions}
                </div>
              </section>
            );
          }

          return (
            <section
              key={slide.id}
              className={`pass-story-slide pass-story-context${active ? " is-active" : ""}${
                slide.mood === "reception" ? " has-veil" : ""
              }`}
              style={{
                background: slide.coverUrl
                  ? undefined
                  : `linear-gradient(165deg, ${c0}, ${c1})`,
              }}
            >
              {slide.coverUrl ? (
                <div
                  className="pass-story-cover pass-story-cover--cinema"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(18,14,10,.32), rgba(18,14,10,.84)), url(${slide.coverUrl})`,
                  }}
                />
              ) : null}
              <div className="pass-story-veil" aria-hidden />
              <div className={`pass-story-copy${active ? " is-in" : ""}`}>
                <p className="pass-story-eyebrow" style={{ color: accent }}>
                  {slide.eyebrow}
                </p>
                <h2 className="pass-story-title">{slide.title}</h2>
                {slide.lines.map((line) => (
                  <p key={line} className="pass-story-line">
                    {line}
                  </p>
                ))}
                {slide.mapsQuery ? (
                  <a
                    className="pass-story-maps"
                    style={{ color: accent, borderColor: `${accent}73` }}
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(slide.mapsQuery)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ouvrir l’itinéraire
                  </a>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      <div className="pass-story-dots" aria-hidden>
        {story.slides.map((s, i) => (
          <span
            key={s.id}
            className={`pass-story-dot${i === index ? " is-on" : ""}`}
            style={i === index ? { background: accent } : undefined}
          />
        ))}
      </div>

      {hasMore ? (
        <button
          type="button"
          className="pass-story-scroll-cue"
          onClick={() => goTo(index + 1)}
          aria-label="Page suivante"
        >
          <span>Glissez vers le bas</span>
          <span className="pass-story-scroll-cue-arrow" aria-hidden>
            ↓
          </span>
        </button>
      ) : null}
    </div>
  );
}
