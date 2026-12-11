import { describe, expect, it } from "vitest";
import { mapExtractedTopics, topicForExtracted } from "@/domain/paper-topic-mapping";

const topics = [
  { id: "chem.kinetics", title: "Kinetics", keyPoints: ["reaction rate", "collision theory", "activation energy"] },
  { id: "chem.equilibrium", title: "Equilibrium", keyPoints: ["dynamic equilibrium", "le chatelier", "constant"] },
];

const tokenise = (text: string) => new Set(text.toLowerCase().match(/[a-z]+/g) ?? []);

describe("paper topic mapping", () => {
  it("maps a question whose wording matches a real topic", () => {
    const mapping = mapExtractedTopics(topics, tokenise, "Explain how collision theory affects the reaction rate and activation energy.");
    expect(mapping.status).toBe("mapped");
    expect(mapping.topicIds).toEqual(["chem.kinetics"]);
  });

  it("keeps an unmatched question explicitly unclassified instead of stamping the first topic", () => {
    const mapping = mapExtractedTopics(topics, tokenise, "A question about completely unfamiliar content outside the topic tree.");
    expect(mapping.status).toBe("unmatched");
    expect(mapping.topicIds).toEqual([]);
    expect(mapping.reason).toContain("unclassified");
    // The regression: it must never silently become topics[0].
    expect(mapping.topicIds).not.toContain("chem.kinetics");
  });

  it("never offers a fabricated topic to the quality gate", () => {
    const getTopic = (id: string) => topics.find((topic) => topic.id === id) ?? null;
    const mapped = mapExtractedTopics(topics, tokenise, "dynamic equilibrium and le chatelier constant");
    const unmatched = mapExtractedTopics(topics, tokenise, "nothing relevant here");
    expect(topicForExtracted(mapped, getTopic)?.id).toBe("chem.equilibrium");
    expect(topicForExtracted(unmatched, getTopic)).toBeNull();
  });

  it("respects the topic limit and is deterministic", () => {
    const text = "reaction rate collision theory activation energy dynamic equilibrium le chatelier constant";
    const first = mapExtractedTopics(topics, tokenise, text, 1);
    expect(first.topicIds).toHaveLength(1);
    expect(mapExtractedTopics(topics, tokenise, text, 1)).toEqual(first);
  });
});
