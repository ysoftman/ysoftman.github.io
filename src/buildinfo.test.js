import { expect, test } from "bun:test";
import {
  commitUrl,
  formatIsoDate,
  formatLocalDateTime,
  shortHash,
} from "./buildinfo.js";

const REPO = "https://github.com/ysoftman/ysoftman.github.io";
const HASH = "e362f4cf60c12b8273e2ca231d52cc9ccfe25a3d";

test("shortHash keeps 7 chars", () => {
  expect(shortHash(HASH)).toBe("e362f4c");
  expect(shortHash("dev")).toBe("dev");
});

test("commitUrl builds GitHub commit link", () => {
  expect(commitUrl(REPO, HASH)).toBe(`${REPO}/commit/${HASH}`);
  expect(commitUrl(`${REPO}.git`, HASH)).toBe(`${REPO}/commit/${HASH}`);
  expect(commitUrl(`${REPO}/`, HASH)).toBe(`${REPO}/commit/${HASH}`);
});

test("commitUrl returns null for non-hash values", () => {
  expect(commitUrl(REPO, "dev")).toBeNull();
  expect(commitUrl(REPO, "unknown")).toBeNull();
  expect(commitUrl(REPO, "")).toBeNull();
});

test("formatIsoDate keeps wall time and drops offset", () => {
  expect(formatIsoDate("2026-12-07T22:09:21+09:00")).toBe(
    "2026-12-07 22:09:21",
  );
  expect(formatIsoDate("2026-12-07T13:09:21Z")).toBe("2026-12-07 13:09:21");
  expect(formatIsoDate("dev")).toBe("dev");
  expect(formatIsoDate("unknown")).toBe("unknown");
});

test("formatLocalDateTime pads fields", () => {
  expect(formatLocalDateTime(new Date(2026, 11, 13, 0, 53, 10))).toBe(
    "2026-12-13 00:53:10",
  );
  expect(formatLocalDateTime(new Date(2026, 0, 2, 3, 4, 5))).toBe(
    "2026-01-02 03:04:05",
  );
});
