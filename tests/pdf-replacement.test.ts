import { describe, expect, it } from "vitest";
import {
  decidePdfReplacement,
  describePdfReplacementFailure,
} from "@/domain/paper-extraction";

describe("PDF replacement state", () => {
  it("clears the previous file and match when no confirmation is pending", () => {
    expect(decidePdfReplacement({
      fileAttached: true,
      matchAttached: true,
      confirmationPending: false,
    })).toEqual({ allowed: true, clearCurrent: true, status: null });
  });

  it("does not clear anything when there is no current PDF state", () => {
    expect(decidePdfReplacement({
      fileAttached: false,
      matchAttached: false,
      confirmationPending: false,
    })).toEqual({ allowed: true, clearCurrent: false, status: null });
  });

  it("keeps an open confirmation and its PDF bytes untouched", () => {
    const decision = decidePdfReplacement({
      fileAttached: true,
      matchAttached: true,
      confirmationPending: true,
    });

    expect(decision.allowed).toBe(false);
    expect(decision.clearCurrent).toBe(false);
    expect(decision.status).toContain("Save or discard the current confirmation");
    expect(decision.status).toContain("Your extracted questions and references are still here");
  });
});

describe("PDF replacement failure copy", () => {
  it("keeps the existing size error when there was no previous match or draft", () => {
    expect(describePdfReplacementFailure({
      reason: "too-large",
      hadMatch: false,
      hasDraft: false,
    })).toBe("That PDF is over 15 MB — extract the pages you need instead.");
  });

  it("says the old match was cleared and preserves the learner's draft", () => {
    const status = describePdfReplacementFailure({
      reason: "unreadable",
      hadMatch: true,
      hasDraft: true,
    });

    expect(status).toContain("That PDF could not be read");
    expect(status).toContain("The previous PDF selection was cleared");
    expect(status).toContain("Your pasted text is still here");
  });

  it("does not claim a draft exists when the text area is empty", () => {
    const status = describePdfReplacementFailure({
      reason: "unreadable",
      hadMatch: false,
      hasDraft: false,
    });

    expect(status).not.toContain("Your pasted text is still here");
    expect(status).toContain("Paste the text instead");
  });
});
