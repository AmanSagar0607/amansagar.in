"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { Liveline } from "liveline";

type Day = { date: string; visitors?: number; pageviews?: number };
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function VisitorChart({
  days,
  expanded = false,
  period,
}: {
  days: Day[];
  expanded?: boolean;
  period: number;
}) {
  const { resolvedTheme } = useTheme();
  const [selectedDate, setSelectedDate] = useState<string>();
  const validDays = [
    ...new Map(
      days
        .filter(
          (day) =>
            Number.isFinite(day.visitors) &&
            day.visitors! >= 0 &&
            /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
            Number.isFinite(Date.parse(day.date + "T00:00:00Z")),
        )
        .map((day) => [day.date, day]),
    ).values(),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const points = validDays.map((day) => ({
    time: Date.parse(day.date + "T00:00:00Z") / 1000,
    value: day.visitors!,
  }));
  const selected = validDays.find((day) => day.date === selectedDate);
  if (!points.length) return null;

  return (
    <div
      className="pointer-events-auto relative z-20 mt-3"
      onPointerDown={(event) => event.stopPropagation()}
    >
      <div
        role="group"
        aria-label="Daily visitors chart. Use Left and Right arrow keys to explore daily totals."
        tabIndex={0}
        className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ height: expanded ? 210 : 112 }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setSelectedDate(undefined);
            return;
          }
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const current = validDays.findIndex(
            (day) => day.date === selectedDate,
          );
          const next =
            current < 0
              ? validDays.length - 1
              : Math.max(
                  0,
                  Math.min(
                    validDays.length - 1,
                    current + (event.key === "ArrowLeft" ? -1 : 1),
                  ),
                );
          setSelectedDate(validDays[next].date);
        }}
      >
        <Liveline
          data={points}
          value={points[points.length - 1].value}
          theme={resolvedTheme === "dark" ? "dark" : "light"}
          color="#e77945"
          window={(Math.min(period, 60) + 2) * 86400}
          grid={expanded}
          badge={false}
          momentum={false}
          pulse={false}
          fill
          scrub
          lineWidth={2}
          padding={{ top: 12, right: expanded ? 42 : 10, bottom: 24, left: 8 }}
          formatValue={(value) => number.format(value)}
          formatTime={(time) => date.format(time * 1000)}
          onHover={(point) => {
            if (!point) {
              setSelectedDate(undefined);
              return;
            }
            const closest = points.reduce((best, candidate) =>
              Math.abs(candidate.time - point.time) <
              Math.abs(best.time - point.time)
                ? candidate
                : best,
            );
            setSelectedDate(validDays[points.indexOf(closest)].date);
          }}
        />
      </div>
      <p
        aria-live="polite"
        className="text-muted-foreground mt-1 min-h-8 text-[10px] leading-relaxed tabular-nums"
      >
        {selected ? (
          <>
            <time dateTime={selected.date}>
              {date.format(Date.parse(selected.date + "T00:00:00Z"))}
            </time>
            {" · "}
            {number.format(selected.visitors!)} visitors
            {typeof selected.pageviews === "number" &&
            Number.isFinite(selected.pageviews)
              ? ` · ${number.format(selected.pageviews)} views`
              : ""}
          </>
        ) : (
          "Hover or drag to explore daily visitors"
        )}
      </p>
      {/* A table ignores the 1px clamp, so the hidden copy is clipped by a wrapper. */}
      <div className="sr-only">
      <table>
        <caption>Daily visitor totals</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Visitors</th>
            <th>Page views</th>
          </tr>
        </thead>
        <tbody>
          {validDays.map((day) => (
            <tr key={day.date}>
              <th>{day.date}</th>
              <td>{day.visitors}</td>
              <td>{day.pageviews ?? "Unavailable"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
