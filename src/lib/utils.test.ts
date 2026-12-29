import { describe, expect, it } from "vitest";
import { scorePassword } from "@/components/ui";
import { gradeFromPercentage } from "./constants";
import { formatCurrency, formatDate, humanize, initials } from "./utils";

describe("formatting", () => {
  it("shows money in naira", () => {
    expect(formatCurrency(1234567.5)).toBe("₦1,234,567.50");
    expect(formatCurrency("50000")).toBe("₦50,000.00");
    expect(formatCurrency(null)).toBe("₦0.00");
    expect(formatCurrency("abc")).toBe("₦0.00");
  });

  it("shows dates, and a dash when there is none", () => {
    expect(formatDate("2026-01-24T12:00:00Z")).toBe("24 Jan 2026");
    expect(formatDate(null)).toBe("—");
    expect(formatDate("not a date")).toBe("—");
  });

  it("makes initials and readable labels", () => {
    expect(initials("Adaeze Ngozi Okonkwo")).toBe("AO");
    expect(initials("Ada")).toBe("AD");
    expect(initials("")).toBe("?");
    expect(humanize("half_day")).toBe("Half Day");
  });
});

describe("grade preview", () => {
  // The API saves grades with the same scale: see letterGrade in school-management-api.
  it.each([
    [90, "A+"],
    [89.9, "A"],
    [70, "B+"],
    [60, "B"],
    [55, "C+"],
    [54.9, "C"],
    [50, "C"],
    [49.9, "D"],
    [40, "D"],
    [39.9, "F"],
  ])("shows %d%% as %s", (percentage, grade) => {
    expect(gradeFromPercentage(percentage).grade).toBe(grade);
  });
});

describe("password strength", () => {
  it.each([
    ["", 0],
    ["abc", 0],
    ["abcdefgh", 1],
    ["abcdefg1", 2],
    ["Abcdefg1", 3],
    ["Abcdefg1!", 4],
    ["Abcdefghijk1!", 4],
  ])("scores %j as %d", (password, score) => {
    expect(scorePassword(password).score).toBe(score);
  });
});
