export const planningApproaches = {
  recorded: {
    label: "Recorded order",
    lanes: [
      ["A", "C"],
      ["B", "D"],
    ],
    meaning: "Start with the recorded sequence for each technician.",
  },
  resequenced: {
    label: "Resequenced",
    lanes: [
      ["C", "A"],
      ["D", "B"],
    ],
    meaning: "Keep the assigned work and compare a different visit order.",
  },
  reshared: {
    label: "Reshared",
    lanes: [
      ["A", "B"],
      ["C", "D"],
    ],
    meaning:
      "Change which technician serves each visit, then consider the sequence.",
  },
} as const;
