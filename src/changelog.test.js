import { expect, test } from "bun:test";
import {
  compactChangelog,
  groupName,
  latestChangelog,
  splitInlineCode,
  unixDate,
} from "./changelog.js";

test("groupName drops order comment", () => {
  expect(groupName("<!-- 00 -->🚀 Features")).toBe("🚀 Features");
  expect(groupName("Other")).toBe("Other");
});

test("unixDate formats UTC date", () => {
  expect(unixDate(1765603947)).toBe("2025-12-13");
  expect(unixDate(null)).toBeNull();
});

test("compactChangelog groups commits and drops empty releases", () => {
  const context = [
    { version: null, timestamp: null, commits: [] },
    {
      version: "0.2.0",
      timestamp: 1765603947,
      commits: [
        {
          id: "b",
          group: "<!-- 01 -->🐛 Bug Fixes",
          message: "handle error",
          scope: null,
          breaking: false,
        },
        {
          id: "a",
          group: "<!-- 00 -->🚀 Features",
          message: "add page\n\nbody",
          scope: "pageinfo",
          breaking: true,
          extra: "dropped",
        },
      ],
    },
  ];
  expect(compactChangelog(context)).toEqual([
    {
      version: "0.2.0",
      date: "2025-12-13",
      groups: [
        {
          name: "🚀 Features",
          commits: [
            { id: "a", scope: "pageinfo", breaking: true, message: "add page" },
          ],
        },
        {
          name: "🐛 Bug Fixes",
          commits: [
            { id: "b", scope: null, breaking: false, message: "handle error" },
          ],
        },
      ],
    },
  ]);
});

test("splitInlineCode splits backtick code", () => {
  expect(splitInlineCode("use `@theme` in css")).toEqual([
    { code: false, text: "use " },
    { code: true, text: "@theme" },
    { code: false, text: " in css" },
  ]);
  expect(splitInlineCode("no code")).toEqual([
    { code: false, text: "no code" },
  ]);
  expect(splitInlineCode("odd ` tick")).toEqual([
    { code: false, text: "odd ` tick" },
  ]);
});

test("latestChangelog keeps unreleased first, else latest tag", () => {
  const commit = { id: "a", group: "Other", message: "m" };
  const tagged = [
    { version: "0.2.0", timestamp: 1765603947, commits: [commit] },
    { version: "0.1.0", timestamp: 1765603947, commits: [commit] },
  ];
  const unreleased = { version: null, timestamp: null, commits: [commit] };
  const empty = { version: null, timestamp: null, commits: [] };

  expect(
    latestChangelog([unreleased, ...tagged]).map((r) => r.version),
  ).toEqual([null]);
  expect(latestChangelog([empty, ...tagged]).map((r) => r.version)).toEqual([
    "0.2.0",
  ]);
  expect(latestChangelog([empty])).toEqual([]);
});
