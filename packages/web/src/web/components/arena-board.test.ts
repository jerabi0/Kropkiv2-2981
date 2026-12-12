import { describe, expect, test } from "bun:test";
import { sampleCaptureCells } from "./arena-board";

describe("sampleCaptureCells", () => {
  test("conserve toutes les cases quand la capture ne dépasse pas le plafond", () => {
    const cells = Array.from({ length: 24 }, (_, index) => index * 2);
    expect(sampleCaptureCells(cells)).toEqual(cells);
  });

  test("limite les éclats à 24 cases avec un échantillonnage régulier", () => {
    const cells = Array.from({ length: 100 }, (_, index) => index);
    const sampled = sampleCaptureCells(cells);
    const gaps = sampled.slice(1).map((cell, index) => cell - sampled[index]!);

    expect(sampled).toHaveLength(24);
    expect(sampled[0]).toBe(0);
    expect(sampled.at(-1)).toBe(99);
    expect(gaps.every((gap) => gap === 4 || gap === 5)).toBe(true);
  });

  test("gère les limites nulles, négatives et unitaires", () => {
    expect(sampleCaptureCells([1, 2, 3], 0)).toEqual([]);
    expect(sampleCaptureCells([1, 2, 3], -4)).toEqual([]);
    expect(sampleCaptureCells([1, 2, 3], 1)).toEqual([2]);
    expect(sampleCaptureCells([])).toEqual([]);
  });
});
