import type { Href } from "expo-router";

import type { LogProposal } from "./log-actions";

export type Suggestion = { label: string; href: Href };
export type BotReply = {
  text: string;
  suggestions: Suggestion[];
  log?: LogProposal[];
};

/**
 * Placeholder "brain" for the chat UI: picks a canned reply from keywords.
 * Replace `getBotReply` with a backend call later (same return shape).
 */
export function getBotReply(input: string): BotReply {
  const t = input.toLowerCase();
  const has = (...words: string[]) => words.some((w) => t.includes(w));

  if (has("water", "thirst", "drink", "مية", "عطش")) {
    return {
      text: "Staying hydrated helps energy and recovery. Want to log a glass now?",
      suggestions: [
        { label: "Log a drink", href: "/add-drink" },
        { label: "Hydration", href: "/water" },
      ],
    };
  }
  if (has("lose", "weight", "fat", "diet", "تخسيس", "وزن")) {
    return {
      text: "For weight loss, mix cardio with a calorie target you can stick to. Here are two places to start.",
      suggestions: [
        {
          label: "Cardio workouts",
          href: { pathname: "/exercise", params: { category: "cardio" } },
        },
        { label: "Meal plans", href: "/meal-plans" },
      ],
    };
  }
  if (has("muscle", "gain", "strength", "gym", "عضل")) {
    return {
      text: "To build muscle, train each group twice a week and eat enough protein.",
      suggestions: [
        {
          label: "Gym workouts",
          href: { pathname: "/exercise", params: { category: "gym" } },
        },
        { label: "Protein goal", href: "/goals" },
      ],
    };
  }
  if (has("tired", "sore", "stretch", "relax", "sleep", "تعب")) {
    return {
      text: "A light stretch or yoga session can help you recover. Keep it easy today.",
      suggestions: [
        {
          label: "Stretching",
          href: { pathname: "/exercise", params: { category: "stretch" } },
        },
        {
          label: "Yoga",
          href: { pathname: "/exercise", params: { category: "yoga" } },
        },
      ],
    };
  }
  if (has("eat", "food", "meal", "hungry", "calorie", "أكل")) {
    return {
      text: "Let's keep meals balanced. You can add a suggested plan or log what you ate.",
      suggestions: [
        { label: "Meal plans", href: "/meal-plans" },
        { label: "Log food", href: "/add-food" },
      ],
    };
  }
  return {
    text: 'I can suggest workouts, meals or hydration based on what you tell me. Try: "I want to lose weight" or "I feel tired".',
    suggestions: [
      { label: "Browse exercises", href: "/exercise" },
      { label: "Today's progress", href: "/dashboard" },
    ],
  };
}
