"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  daysUntilBirthday,
  daysOnEarth,
  nextMilestone,
  getZodiacSign,
  isBirthdayToday,
} from "@/lib/birthday-utils";

// ── Types ────────────────────────────────────────────────────────────────────
interface Birthday {
  id: string;
  name: string;
  birthday: string; // "YYYY-MM-DD"
  relationship: string;
  created_at: string;
}

type View = "upcoming" | "everyone" | "add";

// ── Helpers ──────────────────────────────────────────────────────────────────
function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function ageTurning(bday: Date): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const upcoming = new Date(now.getFullYear(), bday.getMonth(), bday.getDate());
  if (upcoming < now) upcoming.setFullYear(now.getFullYear() + 1);
  return upcoming.getFullYear() - bday.getFullYear();
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ── Constants ─────────────────────────────────────────────────────────────────
const REL_BAR: Record<string, string> = {
  friend:    "bg-pink-400",
  family:    "bg-purple-400",
  colleague: "bg-teal-400",
  other:     "bg-amber-400",
};

const REL_BADGE: Record<string, string> = {
  friend:    "text-pink-300   border-pink-400/30   bg-pink-400/10",
  family:    "text-purple-300 border-purple-400/30 bg-purple-400/10",
  colleague: "text-teal-300   border-teal-400/30   bg-teal-400/10",
  other:     "text-amber-300  border-amber-400/30  bg-amber-400/10",
};

const REL_CHIP: Record<string, string> = {
  friend:    "border-pink-400/40   text-pink-300   bg-pink-400/10   hover:bg-pink-400/25",
  family:    "border-purple-400/40 text-purple-300 bg-purple-400/10 hover:bg-purple-400/25",
  colleague: "border-teal-400/40   text-teal-300   bg-teal-400/10   hover:bg-teal-400/25",
  other:     "border-amber-400/40  text-amber-300  bg-amber-400/10  hover:bg-amber-400/25",
};

const REL_CHIP_ACTIVE: Record<string, string> = {
  friend:    "border-pink-400   bg-pink-400/30   text-pink-200",
  family:    "border-purple-400 bg-purple-400/30 text-purple-200",
  colleague: "border-teal-400   bg-teal-400/30   text-teal-200",
  other:     "border-amber-400  bg-amber-400/30  text-amber-200",
};

const RELATIONSHIPS = ["friend", "family", "colleague", "other"] as const;

// ── Birthday Card ─────────────────────────────────────────────────────────────
function BirthdayCard({
  b,
  isAdmin,
  onDelete,
  index = 0,
}: {
  b: Birthday;
  isAdmin: boolean;
  onDelete: (id: string) => void;
  index?: number;
}) {
  const bday             = parseDate(b.birthday);
  const isToday          = isBirthdayToday(bday);
  const daysUntil        = daysUntilBirthday(bday);
  const doe              = daysOnEarth(bday);
  const milestone        = nextMilestone(bday);
  const zodiac           = getZodiacSign(bday);
  const age              = ageTurning(bday);
  const badgeCls         = REL_BADGE[b.relationship] ?? REL_BADGE.other;
  const barCls           = REL_BAR[b.relationship]   ?? REL_BAR.other;
  const milestoneNear    = milestone.days <= 30;
  const isMilestoneToday = doe > 0 && doe % 1000 === 0;
  const celebrate        = isToday || isMilestoneToday;

  const inner = (
    <div
      className={`card-in relative flex gap-0 overflow-hidden rounded-[15px] transition-all
        ${celebrate
          ? "bg-gradient-to-br from-[#1c0a35] to-[#160730]"
          : "bg-white/[0.04] hover:bg-white/[0.07]"}`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Floating balloons (birthday today OR milestone today) */}
      {celebrate && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="balloon balloon-1" />
          <div className="balloon balloon-2" />
          <div className="balloon balloon-3" />
          <div className="balloon balloon-4" />
          <div className="balloon balloon-5" />
          <div className="balloon balloon-6" />
          <div className="balloon balloon-7" />
        </div>
      )}

      {/* Accent bar */}
      <div className={`w-1 shrink-0 ${barCls} opacity-70`} />

      <div className="flex flex-1 flex-col gap-2.5 px-5 py-4">
        {/* Row 1: name + countdown */}
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-[1.15rem] font-semibold leading-tight text-white tracking-tight">
            {b.name}
          </h2>
          <div className="shrink-0 text-right">
            {isToday ? (
              <span
                className="text-xl font-black"
                style={{
                  background: "linear-gradient(135deg,#ff6eb4,#c084fc)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Today
              </span>
            ) : (
              <span
                className="text-3xl font-black leading-none tabular-nums"
                style={{
                  background: "linear-gradient(135deg,#ff9ed8,#c084fc)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  textShadow: "none",
                }}
              >
                {daysUntil}
              </span>
            )}
          </div>
        </div>

        {/* Row 2: relationship + zodiac  ·  "days / turning X" */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${badgeCls}`}>
              {b.relationship}
            </span>
            <span className="text-white/40 text-xs">·</span>
            <span className="text-white/50 text-xs">{zodiac.emoji} {zodiac.sign}</span>
          </div>
          <div className="text-right text-xs text-white/35 leading-tight">
            {!isToday && <span className="block">{daysUntil === 1 ? "day away" : "days away"}</span>}
            <span className="block">turning {age}</span>
          </div>
        </div>

        {/* Row 3: stats line */}
        <div className="text-[11px] text-white/28 leading-relaxed">
          {isMilestoneToday ? (
            <span className="milestone-sparkle inline-block">
              🚀 {doe.toLocaleString()} days on earth — milestone today!
            </span>
          ) : (
            <>
              {doe.toLocaleString()} days on earth
              <span className="mx-1.5 opacity-50">·</span>
              <span className={milestoneNear ? "milestone-sparkle inline-block" : "text-white/35"}>
                🚀 {milestone.label} in {milestone.days.toLocaleString()} days
              </span>
              <span className="mx-1 text-white/20">({formatShortDate(milestone.date)})</span>
            </>
          )}
        </div>
      </div>

      {/* Delete */}
      {isAdmin && (
        <button
          onClick={() => onDelete(b.id)}
          className="absolute bottom-3 right-4 text-[11px] text-white/15 transition hover:text-red-400"
        >
          remove
        </button>
      )}
    </div>
  );

  if (celebrate) {
    return (
      <div className="p-px rounded-2xl rainbow-border">
        {inner}
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-white/[0.07] hover:border-white/[0.14] transition-colors">
      {inner}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [birthdays, setBirthdays]       = useState<Birthday[]>([]);
  const [loading, setLoading]           = useState(true);
  const [view, setView]                 = useState<View>("upcoming");
  const [search, setSearch]             = useState("");
  const [filterRel, setFilterRel]       = useState("all");
  const [adminInput, setAdminInput]     = useState("");
  const [isAdmin, setIsAdmin]           = useState(false);
  const [authError, setAuthError]       = useState("");
  const [authLoading, setAuthLoading]   = useState(false);

  // Add form state
  const [addName, setAddName]           = useState("");
  const [addBirthday, setAddBirthday]   = useState("");
  const [addRel, setAddRel]             = useState<string>("friend");
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addSuccess, setAddSuccess]     = useState(false);

  async function fetchBirthdays() {
    try {
      const res = await fetch("/api/birthdays");
      if (res.ok) setBirthdays(await res.json());
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { fetchBirthdays(); }, []);

  // ── Derived lists ──────────────────────────────────────────────────────────
  const sortedAll = useMemo(
    () =>
      [...birthdays].sort((a, b) => {
        const aT = isBirthdayToday(parseDate(a.birthday));
        const bT = isBirthdayToday(parseDate(b.birthday));
        if (aT && !bT) return -1;
        if (!aT && bT) return  1;
        return daysUntilBirthday(parseDate(a.birthday)) - daysUntilBirthday(parseDate(b.birthday));
      }),
    [birthdays]
  );

  const upcoming = useMemo(() => sortedAll.slice(0, 5), [sortedAll]);

  const filteredAll = useMemo(
    () =>
      sortedAll.filter((b) => {
        const matchName = b.name.toLowerCase().includes(search.toLowerCase());
        const matchRel  = filterRel === "all" || b.relationship === filterRel;
        return matchName && matchRel;
      }),
    [sortedAll, search, filterRel]
  );

  const todayBirthdays = useMemo(
    () => birthdays.filter((b) => isBirthdayToday(parseDate(b.birthday))),
    [birthdays]
  );

  const milestoneTodayCards = useMemo(
    () =>
      birthdays.filter((b) => {
        const doe = daysOnEarth(parseDate(b.birthday));
        return doe > 0 && doe % 1000 === 0;
      }),
    [birthdays]
  );

  const hasCelebration = todayBirthdays.length > 0 || milestoneTodayCards.length > 0;

  // ── Confetti burst when any birthday OR milestone is today ─────────────────
  const confettiFired = useRef(false);
  useEffect(() => {
    if (!hasCelebration || confettiFired.current) return;
    confettiFired.current = true;
    const colors = ["#ff6b9d", "#ffd93d", "#6bcb77", "#4d96ff", "#c77dff"];
    const fire = (originX: number) =>
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { x: originX, y: 0.6 },
        colors,
        disableForReducedMotion: true,
      });
    fire(0.15);                         // left burst
    fire(0.85);                         // right burst
    setTimeout(() => { fire(0.2); fire(0.8); }, 300); // second salvo
  }, [hasCelebration]);

  // ── Admin ──────────────────────────────────────────────────────────────────
  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    const res = await fetch("/api/birthdays", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ admin_secret: adminInput, name: "__auth__", birthday: "2000-01-01", relationship: "test" }),
    });
    if (res.status === 401) {
      setAuthError("Incorrect secret");
      setAuthLoading(false);
      return;
    }
    if (res.ok) {
      const data = await res.json();
      await fetch(`/api/birthdays/${data.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_secret: adminInput }),
      });
    }
    setIsAdmin(true);
    setAuthLoading(false);
  }

  function handleLock() {
    setIsAdmin(false);
    setAdminInput("");
    if (view === "add") setView("upcoming");
  }

  // ── Add ────────────────────────────────────────────────────────────────────
  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddSubmitting(true);
    const res = await fetch("/api/birthdays", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: addName, birthday: addBirthday, relationship: addRel, admin_secret: adminInput }),
    });
    if (res.ok) {
      setAddSuccess(true);
      setAddName(""); setAddBirthday(""); setAddRel("friend");
      await fetchBirthdays();
      setTimeout(() => setAddSuccess(false), 2500);
    }
    setAddSubmitting(false);
  }

  async function handleDelete(id: string) {
    await fetch(`/api/birthdays/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ admin_secret: adminInput }),
    });
    await fetchBirthdays();
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0a0818]">

      {/* Bokeh orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-pink-600/15 blur-[110px]" />
        <div className="absolute top-1/2 -right-32 h-80 w-80 rounded-full bg-purple-600/15 blur-[100px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-pink-800/12 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-xl px-4 pb-16 pt-12">

        {/* ── Header ── */}
        <div className="mb-8">
          <h1 className="text-[2.75rem] sm:text-5xl leading-[1.1] font-black tracking-tight">
            <span className="text-white/40 font-light">Birthday</span>
            <br />
            <span
              style={{
                background: "linear-gradient(120deg, #ff9ed8 0%, #c084fc 50%, #818cf8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Boomerangs
            </span>
          </h1>
          <p className="mt-2 text-sm text-white/30 tracking-wide">
            They always come back around.
          </p>
        </div>

        {/* ── Admin strip ── */}
        <div className="mb-8">
          {!isAdmin ? (
            <form onSubmit={handleAdminLogin} className="flex items-center gap-2">
              <input
                type="password"
                placeholder="Admin secret"
                value={adminInput}
                onChange={(e) => setAdminInput(e.target.value)}
                className="w-40 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white placeholder-white/20 focus:border-purple-400/40 focus:outline-none transition"
              />
              <button
                type="submit"
                disabled={authLoading || !adminInput}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/60 hover:text-white hover:border-white/20 disabled:opacity-30 transition"
              >
                {authLoading ? "…" : "Unlock"}
              </button>
              {authError && <span className="text-xs text-red-400">{authError}</span>}
            </form>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-purple-300/80 rounded-full border border-purple-400/25 bg-purple-400/10 px-2.5 py-1">
                Admin
              </span>
              <button onClick={handleLock} className="text-xs text-white/25 hover:text-white/50 transition">
                Lock
              </button>
            </div>
          )}
        </div>

        {/* ── Today banner ── */}
        {todayBirthdays.length > 0 && (
          <div className="shimmer-bg mb-6 rounded-xl border border-pink-400/20 px-4 py-2.5">
            <p className="text-sm text-white/80">
              Celebrate{" "}
              <span className="font-semibold text-white">
                {todayBirthdays.map((b) => b.name).join(" & ")}
              </span>
              {" "}— it&apos;s their birthday today
            </p>
          </div>
        )}

        {/* ── Tab nav ── */}
        <nav className="mb-6 flex gap-1 rounded-xl border border-white/8 bg-white/[0.03] p-1">
          {(["upcoming", "everyone"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium capitalize transition-all ${
                view === v
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-white/35 hover:text-white/60"
              }`}
            >
              {v}
            </button>
          ))}
          {isAdmin && (
            <button
              onClick={() => setView("add")}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                view === "add"
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-white/35 hover:text-white/60"
              }`}
            >
              + Add
            </button>
          )}
        </nav>

        {/* ── Upcoming view ── */}
        {view === "upcoming" && (
          <div>
            {loading ? (
              <p className="py-16 text-center text-sm text-white/20">Loading…</p>
            ) : upcoming.length === 0 ? (
              <p className="py-16 text-center text-sm text-white/20">No birthdays yet</p>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="mb-1 text-xs text-white/25 uppercase tracking-widest">Next up</p>
                {upcoming.map((b, i) => (
                  <BirthdayCard
                    key={b.id}
                    b={b}
                    isAdmin={isAdmin}
                    onDelete={handleDelete}
                    index={i}
                  />
                ))}
                {sortedAll.length > 5 && (
                  <button
                    onClick={() => setView("everyone")}
                    className="mt-1 text-center text-xs text-white/25 hover:text-white/50 transition"
                  >
                    +{sortedAll.length - 5} more — see everyone →
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Everyone view ── */}
        {view === "everyone" && (
          <div>
            {/* Search + filter */}
            <div className="mb-4 flex gap-2">
              <input
                type="text"
                placeholder="Search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-purple-400/40 focus:outline-none transition"
              />
              <select
                value={filterRel}
                onChange={(e) => setFilterRel(e.target.value)}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/60 focus:outline-none focus:border-purple-400/40 transition"
              >
                <option value="all">All</option>
                {RELATIONSHIPS.map((r) => (
                  <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <p className="py-16 text-center text-sm text-white/20">Loading…</p>
            ) : filteredAll.length === 0 ? (
              <p className="py-16 text-center text-sm text-white/20">No results</p>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="mb-1 text-xs text-white/25 uppercase tracking-widest">
                  {filteredAll.length} {filteredAll.length === 1 ? "person" : "people"}
                </p>
                {filteredAll.map((b, i) => (
                  <BirthdayCard
                    key={b.id}
                    b={b}
                    isAdmin={isAdmin}
                    onDelete={handleDelete}
                    index={i}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Add view (admin only) ── */}
        {view === "add" && isAdmin && (
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
            {addSuccess ? (
              <div className="py-10 text-center">
                <p
                  className="mb-2 text-2xl font-black"
                  style={{
                    background: "linear-gradient(135deg,#ff9ed8,#c084fc)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Added!
                </p>
                <p className="text-sm text-white/40">
                  They&apos;ll come back around every year.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAdd} className="flex flex-col gap-6">

                {/* Name */}
                <div>
                  <label className="mb-2 block text-xs text-white/35 uppercase tracking-widest">
                    Who are we celebrating?
                  </label>
                  <input
                    type="text"
                    placeholder="Their name…"
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    required
                    className="w-full border-0 border-b border-white/15 bg-transparent pb-2 text-xl font-medium text-white placeholder-white/20 focus:border-purple-400/50 focus:outline-none transition"
                  />
                </div>

                {/* Birthday */}
                <div>
                  <label className="mb-2 block text-xs text-white/35 uppercase tracking-widest">
                    When&apos;s their birthday?
                  </label>
                  <input
                    type="date"
                    value={addBirthday}
                    onChange={(e) => setAddBirthday(e.target.value)}
                    required
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white focus:border-purple-400/40 focus:outline-none transition"
                  />
                </div>

                {/* Relationship chips */}
                <div>
                  <label className="mb-3 block text-xs text-white/35 uppercase tracking-widest">
                    How do you know them?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {RELATIONSHIPS.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setAddRel(r)}
                        className={`rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-all ${
                          addRel === r
                            ? REL_CHIP_ACTIVE[r]
                            : REL_CHIP[r]
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={addSubmitting || !addName || !addBirthday}
                  className="mt-2 w-full rounded-xl py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-30"
                  style={{ background: "linear-gradient(135deg,#ff6eb4,#c084fc)" }}
                >
                  {addSubmitting ? "Adding…" : "Add them →"}
                </button>
              </form>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
