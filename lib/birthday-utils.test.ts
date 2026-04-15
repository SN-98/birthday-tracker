import {
  daysUntilBirthday,
  daysOnEarth,
  nextMilestone,
  getZodiacSign,
  isBirthdayToday,
} from "./birthday-utils";

// Pin "today" to 2026-04-16 for all date-sensitive tests.
const TODAY = new Date("2026-04-16T00:00:00.000");

beforeEach(() => {
  jest.useFakeTimers({ now: TODAY });
});

afterEach(() => {
  jest.useRealTimers();
});

// ---------------------------------------------------------------------------
// daysUntilBirthday
// ---------------------------------------------------------------------------
describe("daysUntilBirthday", () => {
  it("returns 0 when birthday is today", () => {
    const birthday = new Date("1990-04-16");
    expect(daysUntilBirthday(birthday)).toBe(0);
  });

  it("returns 1 when birthday is tomorrow", () => {
    const birthday = new Date("1990-04-17");
    expect(daysUntilBirthday(birthday)).toBe(1);
  });

  it("returns correct days for a future birthday later this year", () => {
    // Dec 25 is 253 days from Apr 16
    const birthday = new Date("1985-12-25");
    expect(daysUntilBirthday(birthday)).toBe(253);
  });

  it("wraps to next year when birthday already passed this year", () => {
    // Jan 1 already passed in 2026; next is Jan 1 2027 = 260 days away
    const birthday = new Date("2000-01-01");
    expect(daysUntilBirthday(birthday)).toBe(260);
  });

  it("returns the correct count for yesterday (wraps to next year)", () => {
    // Apr 15 just passed → 364 or 365 days until next Apr 15
    const birthday = new Date("1990-04-15");
    const days = daysUntilBirthday(birthday);
    expect(days).toBeGreaterThanOrEqual(364);
    expect(days).toBeLessThanOrEqual(365);
  });
});

// ---------------------------------------------------------------------------
// daysOnEarth
// ---------------------------------------------------------------------------
describe("daysOnEarth", () => {
  it("returns 0 when born today", () => {
    expect(daysOnEarth(TODAY)).toBe(0);
  });

  it("returns 1 when born yesterday", () => {
    const yesterday = new Date("2026-04-15");
    expect(daysOnEarth(yesterday)).toBe(1);
  });

  it("returns 1000 when born exactly 1000 days ago", () => {
    // 1000 days before 2026-04-16 = 2023-07-21
    const birthday = new Date("2023-07-21");
    expect(daysOnEarth(birthday)).toBe(1000);
  });

  it("returns the correct count for a multi-year birthday", () => {
    // 2026-04-16 - 1990-04-16 = 36 years = 13149 days (9 leap years between 1990–2026)
    const birthday = new Date("1990-04-16");
    expect(daysOnEarth(birthday)).toBe(13149);
  });

  it("ignores the time component of the birthday", () => {
    const birthdayMidnight = new Date("2026-04-15T00:00:00");
    const birthdayNoon = new Date("2026-04-15T12:00:00");
    expect(daysOnEarth(birthdayMidnight)).toBe(daysOnEarth(birthdayNoon));
  });
});

// ---------------------------------------------------------------------------
// nextMilestone
// ---------------------------------------------------------------------------
describe("nextMilestone", () => {
  it("label includes the milestone number with comma formatting", () => {
    const birthday = new Date("1990-04-16"); // 13149 days old today
    const result = nextMilestone(birthday);
    expect(result.label).toBe("14,000 days on earth!");
  });

  it("returns the correct number of days until the milestone", () => {
    // 13149 days old → next milestone is 14000 → 851 days away
    const birthday = new Date("1990-04-16");
    expect(nextMilestone(birthday).days).toBe(851);
  });

  it("milestone date is birthday + milestone days", () => {
    const birthday = new Date("1990-04-16");
    const { date, days } = nextMilestone(birthday);
    const expected = new Date(
      new Date("1990-04-16T00:00:00").getTime() + 14000 * 86_400_000
    );
    expect(date.getTime()).toBe(expected.getTime());
  });

  it("when born exactly on a milestone (1000 days ago), next milestone is 2000", () => {
    // 1000 days before today (2026-04-16) = 2023-07-21
    const birthday = new Date("2023-07-21");
    const result = nextMilestone(birthday);
    expect(result.label).toBe("2,000 days on earth!");
    expect(result.days).toBe(1000);
  });

  it("when 1 day past a milestone, next milestone is 999 days away", () => {
    // 1001 days before today = 2023-07-20
    const birthday = new Date("2023-07-20");
    const result = nextMilestone(birthday);
    expect(result.days).toBe(999);
    expect(result.label).toBe("2,000 days on earth!");
  });

  it("when 1 day before a milestone, next milestone is 1 day away", () => {
    // 999 days before today = 2023-07-22
    const birthday = new Date("2023-07-22");
    const result = nextMilestone(birthday);
    expect(result.days).toBe(1);
    expect(result.label).toBe("1,000 days on earth!");
  });
});

// ---------------------------------------------------------------------------
// getZodiacSign
// ---------------------------------------------------------------------------
describe("getZodiacSign", () => {
  const cases: Array<[string, string, string]> = [
    ["1990-03-21", "Aries", "♈"],
    ["1990-04-19", "Aries", "♈"],
    ["1990-04-20", "Taurus", "♉"],
    ["1990-05-20", "Taurus", "♉"],
    ["1990-05-21", "Gemini", "♊"],
    ["1990-06-20", "Gemini", "♊"],
    ["1990-06-21", "Cancer", "♋"],
    ["1990-07-22", "Cancer", "♋"],
    ["1990-07-23", "Leo", "♌"],
    ["1990-08-22", "Leo", "♌"],
    ["1990-08-23", "Virgo", "♍"],
    ["1990-09-22", "Virgo", "♍"],
    ["1990-09-23", "Libra", "♎"],
    ["1990-10-22", "Libra", "♎"],
    ["1990-10-23", "Scorpio", "♏"],
    ["1990-11-21", "Scorpio", "♏"],
    ["1990-11-22", "Sagittarius", "♐"],
    ["1990-12-21", "Sagittarius", "♐"],
    ["1990-12-22", "Capricorn", "♑"],
    ["1990-01-19", "Capricorn", "♑"],
    ["1990-01-20", "Aquarius", "♒"],
    ["1990-02-18", "Aquarius", "♒"],
    ["1990-02-19", "Pisces", "♓"],
    ["1990-03-20", "Pisces", "♓"],
  ];

  test.each(cases)("%s → %s %s", (dateStr, sign, emoji) => {
    const result = getZodiacSign(new Date(dateStr));
    expect(result.sign).toBe(sign);
    expect(result.emoji).toBe(emoji);
  });

  it("returns exactly 3 traits", () => {
    const result = getZodiacSign(new Date("1990-06-15")); // Gemini
    expect(result.traits).toHaveLength(3);
  });

  it("includes a dateRange string", () => {
    const result = getZodiacSign(new Date("1990-06-15"));
    expect(typeof result.dateRange).toBe("string");
    expect(result.dateRange.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// isBirthdayToday
// ---------------------------------------------------------------------------
describe("isBirthdayToday", () => {
  it("returns true when month and day match today (2026-04-16)", () => {
    expect(isBirthdayToday(new Date("1990-04-16"))).toBe(true);
  });

  it("returns false when month matches but day does not", () => {
    expect(isBirthdayToday(new Date("1990-04-15"))).toBe(false);
    expect(isBirthdayToday(new Date("1990-04-17"))).toBe(false);
  });

  it("returns false when day matches but month does not", () => {
    expect(isBirthdayToday(new Date("1990-03-16"))).toBe(false);
    expect(isBirthdayToday(new Date("1990-05-16"))).toBe(false);
  });

  it("ignores the birth year", () => {
    expect(isBirthdayToday(new Date("2025-04-16"))).toBe(true);
    expect(isBirthdayToday(new Date("1850-04-16"))).toBe(true);
  });
});
