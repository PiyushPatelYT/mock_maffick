"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAppStore } from "@/castle/store";
import { TIMELINE_DAYS, TIMELINE_EVENTS } from "@/data/timeline";

export default function TimelineOverlay() {
  const activeDay = useAppStore((state) => state.activeDay);
  const selectTimelineDay = useAppStore((state) => state.selectTimelineDay);
  const hoveredSlot = useAppStore((state) => state.hoveredSlot);
  const pinnedSlot = useAppStore((state) => state.pinnedSlot);
  const setPinnedSlot = useAppStore((state) => state.setPinnedSlot);

  const [viewport, setViewport] = useState({ w: 1280, h: 800 });

  useEffect(() => {
    const update = () =>
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const activePopover = pinnedSlot ?? hoveredSlot;

  // Compute anchored popover position, flipping side if near screen edge
  let popLeft = 0;
  let popTop = 0;
  if (activePopover) {
    const cardW = 290;
    const cardH = 310;
    const gap = 18;
    const flipX = activePopover.screenX + cardW + gap > viewport.w - 16;
    const flipY = activePopover.screenY + cardH > viewport.h - 16;

    popLeft = flipX
      ? Math.max(16, activePopover.screenX - cardW - gap)
      : Math.min(viewport.w - cardW - 16, activePopover.screenX + gap);
    popTop = flipY
      ? Math.max(90, activePopover.screenY - cardH + 40)
      : Math.max(90, activePopover.screenY - 40);
  }

  return (
    <>
      {/* 4 Day Blocks */}
      <nav
        aria-label="Festival timeline days"
        className="timeline-day-blocks"
      >
        {TIMELINE_DAYS.map((d) => {
          const isActive = activeDay === d.day;
          const numStr = String(d.day).padStart(2, "0");
          return (
            <button
              key={d.day}
              type="button"
              aria-pressed={isActive}
              aria-label={`${d.label}: ${d.name}`}
              onClick={() => selectTimelineDay(d.day)}
              className={`timeline-day-block${isActive ? " is-active" : ""}`}
            >
              <span
                style={{
                  fontFamily: "var(--font-got)",
                  fontSize: "9px",
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  opacity: isActive ? 0.88 : 0.72,
                  lineHeight: 1,
                }}
              >
                DAY
              </span>
              <span
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.45rem",
                  fontWeight: 700,
                  lineHeight: 1.05,
                  marginTop: "2px",
                }}
              >
                {numStr}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Anchored Cream Parchment Slot Popover */}
      {activePopover && (
        <div
          role="dialog"
          aria-label={activePopover.event.title}
          style={{
            position: "fixed",
            left: `${popLeft}px`,
            top: `${popTop}px`,
            width: "290px",
            zIndex: 42,
            background: "#f7efe2",
            border: "1px solid rgba(125, 88, 82, 0.28)",
            borderRadius: "12px",
            boxShadow: "0 14px 36px rgba(62, 41, 33, 0.24)",
            overflow: "hidden",
            color: "#4a322a",
            pointerEvents: pinnedSlot ? "auto" : "none",
          }}
        >
          <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9" }}>
            <img
              src={activePopover.event.image}
              alt={activePopover.event.title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
            {pinnedSlot && (
              <button
                type="button"
                aria-label="Close event details"
                onClick={() => setPinnedSlot(null)}
                style={{
                  position: "absolute",
                  top: "8px",
                  right: "8px",
                  width: "26px",
                  height: "26px",
                  borderRadius: "50%",
                  border: "1px solid rgba(255, 250, 240, 0.7)",
                  background: "rgba(125, 88, 82, 0.85)",
                  color: "#faf2e4",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div style={{ padding: "0.9rem 1rem 1rem" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.5rem",
                marginBottom: "0.35rem",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-got)",
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#a83834",
                }}
              >
                {activePopover.event.category}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "11px",
                  color: "#7d5852",
                }}
              >
                {activePopover.event.time}
              </span>
            </div>

            <h3
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "1.12rem",
                fontWeight: 700,
                lineHeight: 1.25,
                color: "#3f2922",
                marginBottom: "0.35rem",
              }}
            >
              {activePopover.event.title}
            </h3>

            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "0.82rem",
                lineHeight: 1.48,
                color: "#6b5046",
                marginBottom: "0.55rem",
              }}
            >
              {activePopover.event.description}
            </p>

            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                color: "#7d5852",
                paddingTop: "0.45rem",
                borderTop: "1px solid rgba(125, 88, 82, 0.18)",
              }}
            >
              {activePopover.event.venue}
            </div>
          </div>
        </div>
      )}

      {/* Hidden Accessible Text List of All Events */}
      <section
        aria-label="All 4-day timeline events"
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
        }}
      >
        <h2>Maffick 27 4-Day Timeline</h2>
        {TIMELINE_DAYS.map((d) => (
          <div key={d.day}>
            <h3>
              {d.label}: {d.name}
            </h3>
            <ul>
              {TIMELINE_EVENTS.filter((ev) => ev.day === d.day).map((ev, idx) => (
                <li key={`${d.day}-${idx}`}>
                  {ev.title} — {ev.time} at {ev.venue} ({ev.category}): {ev.description}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
