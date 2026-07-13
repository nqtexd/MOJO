import { describe, expect, it } from "vitest";
import { businesses } from "../data/businesses";
import { calculateHealthScore } from "./healthScore";

describe("calculateHealthScore", () => {
  it("creates distinct risk profiles from the mock data", () => {
    const scores = businesses.map(calculateHealthScore);

    expect(scores[0].overallScore).toBeGreaterThan(scores[1].overallScore);
    expect(scores[1].overallScore).toBeGreaterThan(scores[2].overallScore);
    expect(scores[2].recommendation.eligible).toBe(false);
    expect(scores[0].strengths.length).toBeGreaterThan(2);
    expect(scores[2].risks.length).toBeGreaterThan(2);
  });

  it("keeps every weighted dimension inside a 0-100 range", () => {
    for (const business of businesses) {
      const score = calculateHealthScore(business);
      for (const dimension of Object.values(score.dimensionScores)) {
        expect(dimension.score).toBeGreaterThanOrEqual(0);
        expect(dimension.score).toBeLessThanOrEqual(100);
      }
    }
  });
});
