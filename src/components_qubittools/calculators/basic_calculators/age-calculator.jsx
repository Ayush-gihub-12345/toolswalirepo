"use client";

import { useState, useMemo } from "react";

export default function AgeCalculator() {
  const [dob, setDob] = useState("");
  const [asOf, setAsOf] = useState(() => new Date().toISOString().slice(0, 10));

  const result = useMemo(() => {
    if (!dob) return null;
    const birth = new Date(dob + "T00:00:00");
    const target = new Date(asOf + "T00:00:00");
    if (Number.isNaN(birth.getTime()) || Number.isNaN(target.getTime()))
      return null;
    if (birth > target) return null;

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor((target - birth) / 86400000);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;

    const next = new Date(
      target.getFullYear(),
      birth.getMonth(),
      birth.getDate(),
    );
    if (next < target) next.setFullYear(next.getFullYear() + 1);
    const daysToNext = Math.ceil((next - target) / 86400000);

    return {
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      totalHours,
      totalMinutes,
      nextBirthday: next,
      daysToNext,
      weekday: birth.toLocaleDateString(undefined, { weekday: "long" }),
    };
  }, [dob, asOf]);

  return (
    <div className="grid gap-5">
      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Date of birth</span>
            <input
              type="date"
              className="input w-full"
              value={dob}
              max={asOf}
              onChange={(e) => setDob(e.target.value)}
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold">Age as of</span>
            <input
              type="date"
              className="input w-full"
              value={asOf}
              onChange={(e) => setAsOf(e.target.value)}
            />
          </label>
        </div>
      </div>

      {!dob && (
        <p className="text-muted card p-5 text-sm">
          Pick a date of birth to see the exact age.
        </p>
      )}

      {dob && !result && (
        <p className="text-muted card p-5 text-sm">
          The date of birth must be on or before the "as of" date.
        </p>
      )}

      {result && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Age
              </p>
              <p
                className="mt-1 text-4xl font-extrabold tabular-nums"
                style={{ color: "var(--tool)" }}
              >
                {result.years}
              </p>
              <p className="text-muted text-sm">years</p>
            </div>
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Plus
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {result.months}{" "}
                <span className="text-base font-semibold">months</span>
              </p>
              <p className="text-muted text-sm">{result.days} days</p>
            </div>
            <div className="card p-4">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">
                Next birthday
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {result.daysToNext}
              </p>
              <p className="text-muted text-sm">days to go</p>
            </div>
          </div>

          <section className="card p-5">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">
              You have been alive for
            </p>
            <div className="mt-2 grid gap-2 text-sm tabular-nums sm:grid-cols-2">
              <p>
                <span className="font-semibold">
                  {result.totalDays.toLocaleString()}
                </span>{" "}
                days
              </p>
              <p>
                <span className="font-semibold">
                  {result.totalWeeks.toLocaleString()}
                </span>{" "}
                weeks
              </p>
              <p>
                <span className="font-semibold">
                  {result.totalMonths.toLocaleString()}
                </span>{" "}
                months
              </p>
              <p>
                <span className="font-semibold">
                  {result.totalHours.toLocaleString()}
                </span>{" "}
                hours
              </p>
              <p>
                <span className="font-semibold">
                  {result.totalMinutes.toLocaleString()}
                </span>{" "}
                minutes
              </p>
            </div>
            <p className="text-muted mt-3 text-sm">
              Born on a <span className="font-semibold">{result.weekday}</span>.
              Next birthday:{" "}
              <span className="font-semibold">
                {result.nextBirthday.toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
              .
            </p>
          </section>
        </>
      )}
    </div>
  );
}
