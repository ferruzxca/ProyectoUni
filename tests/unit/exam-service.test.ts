import { describe, expect, it } from "vitest";
import { calculateExamScore, resolveAttemptLimit } from "@/src/server/services/exam-service";

describe("exam-service", () => {
  const questions = [
    {
      id: "q1",
      weight: 10,
      options: [
        { id: "a1", isCorrect: true },
        { id: "a2", isCorrect: false },
      ],
    },
    {
      id: "q2",
      weight: 10,
      options: [
        { id: "b1", isCorrect: false },
        { id: "b2", isCorrect: true },
      ],
    },
  ];

  it("calcula score y porcentaje correctamente", () => {
    const result = calculateExamScore(questions, {
      q1: "a1",
      q2: "b1",
    });

    expect(result.score).toBe(50);
    expect(result.percentage).toBe(50);
    expect(result.answerResults[0]?.isCorrect).toBe(true);
    expect(result.answerResults[1]?.isCorrect).toBe(false);
  });

  it("usa override de intentos cuando existe", () => {
    expect(resolveAttemptLimit({ examOverride: 3, defaultAttempts: 1 })).toBe(3);
    expect(resolveAttemptLimit({ examOverride: null, defaultAttempts: 2 })).toBe(2);
  });
});
