function startOfDay(d: Date): Date {
  const out = new Date(d);
  out.setHours(0, 0, 0, 0);
  return out;
}

function todayMidnight(): Date {
  return startOfDay(new Date());
}

// --------------------------------------------------------------------------

/**
 * Returns the number of days until the person's next birthday.
 * Returns 0 if today is their birthday.
 */
export function daysUntilBirthday(birthday: Date): number {
  const now = todayMidnight();
  const next = new Date(now.getFullYear(), birthday.getMonth(), birthday.getDate());
  if (next < now) next.setFullYear(now.getFullYear() + 1);
  return Math.round((next.getTime() - now.getTime()) / 86_400_000);
}

/**
 * Returns how many days old the person is today.
 */
export function daysOnEarth(birthday: Date): number {
  const now = todayMidnight();
  const bday = startOfDay(birthday);
  return Math.floor((now.getTime() - bday.getTime()) / 86_400_000);
}

/**
 * Finds the next round-thousand "days on earth" milestone.
 * Returns how many days until it, the calendar date it falls on, and a label.
 */
export function nextMilestone(birthday: Date): {
  days: number;
  date: Date;
  label: string;
} {
  const current = daysOnEarth(birthday);
  const milestone = Math.ceil((current + 1) / 1000) * 1000;
  const bday = startOfDay(birthday);
  const date = new Date(bday.getTime() + milestone * 86_400_000);
  const daysUntil = milestone - current;
  return {
    days: daysUntil,
    date,
    label: `${milestone.toLocaleString("en-US")} days on earth!`,
  };
}

// --------------------------------------------------------------------------

interface ZodiacSign {
  sign: string;
  emoji: string;
  dateRange: string;
  traits: string[];
}

const ZODIAC: Array<{ month: number; day: number } & ZodiacSign> = [
  {
    month: 1, day: 20, sign: "Aquarius", emoji: "♒",
    dateRange: "Jan 20 – Feb 18",
    traits: ["independent", "progressive", "humanitarian"],
  },
  {
    month: 2, day: 19, sign: "Pisces", emoji: "♓",
    dateRange: "Feb 19 – Mar 20",
    traits: ["intuitive", "compassionate", "artistic"],
  },
  {
    month: 3, day: 21, sign: "Aries", emoji: "♈",
    dateRange: "Mar 21 – Apr 19",
    traits: ["courageous", "determined", "enthusiastic"],
  },
  {
    month: 4, day: 20, sign: "Taurus", emoji: "♉",
    dateRange: "Apr 20 – May 20",
    traits: ["reliable", "patient", "devoted"],
  },
  {
    month: 5, day: 21, sign: "Gemini", emoji: "♊",
    dateRange: "May 21 – Jun 20",
    traits: ["adaptable", "curious", "witty"],
  },
  {
    month: 6, day: 21, sign: "Cancer", emoji: "♋",
    dateRange: "Jun 21 – Jul 22",
    traits: ["tenacious", "imaginative", "loyal"],
  },
  {
    month: 7, day: 23, sign: "Leo", emoji: "♌",
    dateRange: "Jul 23 – Aug 22",
    traits: ["creative", "passionate", "cheerful"],
  },
  {
    month: 8, day: 23, sign: "Virgo", emoji: "♍",
    dateRange: "Aug 23 – Sep 22",
    traits: ["analytical", "kind", "hardworking"],
  },
  {
    month: 9, day: 23, sign: "Libra", emoji: "♎",
    dateRange: "Sep 23 – Oct 22",
    traits: ["diplomatic", "fair-minded", "social"],
  },
  {
    month: 10, day: 23, sign: "Scorpio", emoji: "♏",
    dateRange: "Oct 23 – Nov 21",
    traits: ["resourceful", "brave", "passionate"],
  },
  {
    month: 11, day: 22, sign: "Sagittarius", emoji: "♐",
    dateRange: "Nov 22 – Dec 21",
    traits: ["generous", "idealistic", "adventurous"],
  },
  {
    month: 12, day: 22, sign: "Capricorn", emoji: "♑",
    dateRange: "Dec 22 – Jan 19",
    traits: ["disciplined", "responsible", "ambitious"],
  },
];

/**
 * Returns the Western zodiac sign for a given birthday.
 * Uses a numeric month*100+day comparison to find the correct sign boundary.
 */
export function getZodiacSign(birthday: Date): ZodiacSign {
  const md = (birthday.getMonth() + 1) * 100 + birthday.getDate();
  // Default to Capricorn (covers Jan 1–19, before Aquarius starts Jan 20)
  let result: ZodiacSign = ZODIAC[ZODIAC.length - 1];
  for (const z of ZODIAC) {
    if (md >= z.month * 100 + z.day) result = z;
  }
  return result;
}

/**
 * Returns true if today is the person's birthday (ignores year).
 */
export function isBirthdayToday(birthday: Date): boolean {
  const now = todayMidnight();
  return (
    now.getMonth() === birthday.getMonth() &&
    now.getDate() === birthday.getDate()
  );
}
