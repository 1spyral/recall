"use client";
import { useEffect, useRef, useState } from "react";
import { regionSlug } from "@/quizzes/geography";
import countries from "@/data/countries.json";
import type { Outcome } from "@/components/history";
import { Icon } from "@/components/Icons";

type Shape = {
  id: string;
  d: string;
  eligible: boolean;
  marker?: [number, number];
};
type MapData = { shapes: Shape[]; grid: string };
type View = { x: number; y: number; scale: number };
const initial: View = { x: 500, y: 250, scale: 1 };
function bounded(view: View): View {
  const w = 500 / view.scale,
    h = 250 / view.scale;
  return {
    ...view,
    x: Math.max(w, Math.min(1000 - w, view.x)),
    y: Math.max(h, Math.min(500 - h, view.y)),
  };
}
function zoomView(view: View, factor: number, offsetX = 0, offsetY = 0): View {
  const scale = Math.max(1, Math.min(48, view.scale * factor));
  const change = 1 / view.scale - 1 / scale;
  return bounded({
    x: view.x + offsetX * change,
    y: view.y + offsetY * change,
    scale,
  });
}

const names = new Map(countries.map((c) => [c.id, c.name]));
export default function CountryMap({
  region,
  answers,
  onPick,
}: {
  region: string;
  answers: Record<string, Outcome>;
  onPick?: (id: string) => void;
}) {
  const [data, setData] = useState<MapData | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState(initial);
  const drag = useRef<{
    x: number;
    y: number;
    view: View;
    unit: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const wheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      event.preventDefault();
      const transform = svg.getScreenCTM();
      if (!transform) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        transform.inverse(),
      );
      const { x, y, width, height } = svg.viewBox.baseVal;
      // Measure against the rendered viewBox so rapid wheel events can use
      // the latest state even before React commits the next SVG transform.
      const offsetX =
        (Math.max(0, Math.min(1, (point.x - x) / width)) - 0.5) * 1000;
      const offsetY =
        (Math.max(0, Math.min(1, (point.y - y) / height)) - 0.5) * 500;
      // Use wheel distance so small trackpad movements make small adjustments.
      const units =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? svg.clientHeight
            : 1;
      const delta = Math.max(-120, Math.min(120, event.deltaY * units));
      const factor = Math.exp(-delta * 0.001);
      setView((view) => zoomView(view, factor, offsetX, offsetY));
    };
    svg.addEventListener("wheel", wheel, { passive: false });
    return () => svg.removeEventListener("wheel", wheel);
  }, [data]);
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    fetch("/maps/" + regionSlug(region) + ".json", {
      signal: controller.signal,
    })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [region, attempt]);
  function zoom(factor: number) {
    setView((view) => zoomView(view, factor));
  }
  function style(s: Shape) {
    if (!s.eligible) return "land outside";
    if (answers[s.id]?.status === "correct") return "land solved";
    if (answers[s.id]) return "land wrong";
    return "land";
  }
  function actions(s: Shape, marker: boolean) {
    const enabled = s.eligible && !!onPick && !answers[s.id];
    return {
      "data-country": s.eligible ? s.id : undefined,
      role: enabled ? "button" : undefined,
      tabIndex: enabled && (marker || !s.marker) ? 0 : undefined,
      "aria-label": enabled ? names.get(s.id) : undefined,
      onMouseDown: (e: React.MouseEvent) => {
        if (enabled && e.button === 0) e.preventDefault();
      },
      onClick: () => {
        if (enabled && !suppressClick.current) onPick(s.id);
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (enabled && ["Enter", " "].includes(e.key)) {
          e.preventDefault();
          onPick(s.id);
        }
      },
    };
  }
  const w = 1000 / view.scale,
    h = 500 / view.scale;
  return (
    <div className="map-board">
      <div className="map-tools">
        <button
          aria-label="Zoom out"
          disabled={view.scale === 1}
          onClick={() => zoom(1 / 1.65)}
        >
          −
        </button>
        <button
          aria-label="Zoom in"
          disabled={view.scale === 48}
          onClick={() => zoom(1.65)}
        >
          +
        </button>
        <button aria-label="Reset map view" onClick={() => setView(initial)}>
          <Icon name="reset" size={16} />
        </button>
      </div>
      {data ? (
        <svg
          ref={svgRef}
          className="map-svg"
          aria-label={region + " country map"}
          viewBox={[view.x - w / 2, view.y - h / 2, w, h].join(" ")}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            suppressClick.current = false;
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              unit: e.currentTarget.getScreenCTM()?.a || 1,
              view,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || view.scale === 1) return;
            const dx = e.clientX - d.x,
              dy = e.clientY - d.y;
            if (!d.moved && Math.hypot(dx, dy) < 4) return;
            d.moved = true;
            suppressClick.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setView(
              bounded({
                ...d.view,
                x: d.view.x - dx / d.unit,
                y: d.view.y - dy / d.unit,
              }),
            );
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onPointerLeave={() => {
            if (!drag.current?.moved) drag.current = null;
          }}
        >
          <path
            d={data.grid}
            fill="none"
            stroke="#b8cdca"
            vectorEffect="non-scaling-stroke"
            strokeWidth=".6"
          />
          {data.shapes.map((s, i) => (
            <path
              key={i}
              d={s.d}
              className={style(s)}
              vectorEffect="non-scaling-stroke"
              {...actions(s, false)}
            />
          ))}
          {data.shapes
            .filter((s) => s.marker)
            .map((s) => (
              <circle
                key={s.id}
                cx={s.marker![0]}
                cy={s.marker![1]}
                r={4.5 / view.scale}
                className={style(s) + " marker"}
                vectorEffect="non-scaling-stroke"
                {...actions(s, true)}
              />
            ))}
        </svg>
      ) : (
        <div className="map-loading">
          {error ? (
            <button
              className="secondary"
              onClick={() => setAttempt((n) => n + 1)}
            >
              Reload map
            </button>
          ) : (
            "Loading map…"
          )}
        </div>
      )}
      <div className="board-caption">
        <span>{region} map</span>
        <span>Zoom in and drag to explore</span>
      </div>
    </div>
  );
}
