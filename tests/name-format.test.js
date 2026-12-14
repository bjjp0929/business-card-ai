import assert from "node:assert/strict";
import { test } from "node:test";
import { formatRecognizedName } from "../name-format.js";

test("normalizes spacing only in recognized Han and Hangul names", () => {
  const cases = [
    ["김 민 수", "김민수"], ["남 궁  민 수", "남궁민수"], ["남 궁 희", "남궁희"],
    ["이 별", "이별"], ["王 小 明", "王小明"], ["歐 陽 小 明", "歐陽小明"],
    ["章", "章"], ["Jean-Luc O’Neill", "Jean-Luc O’Neill"],
    [" Ana  María Silva ", " Ana  María Silva "],
    ["김 민 수 / Min Su Kim", "김민수"], ["Min Su Kim (김 민 수)", "김민수"],
    ["남 궁 희 Namgung Hui", "남궁희"], ["Min Su Kim｜김 민 수", "김민수"],
    ["왕 小 明", "왕 小 明"]
  ];
  for (const [source, expected] of cases) assert.equal(formatRecognizedName(source), expected, source);
});
