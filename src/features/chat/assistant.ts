import type { Href } from "expo-router";

import { supabase } from "@/lib/supabase";

import { getBotReply, type BotReply, type Suggestion } from "./mock-bot";

type RemoteSuggestion = { label: string; route: string; category?: string };

const ROUTE_HREF: Record<string, string> = {
  exercise: "/exercise",
  "meal-plans": "/meal-plans",
  water: "/water",
  "add-drink": "/add-drink",
  "add-food": "/add-food",
  dashboard: "/dashboard",
  progress: "/progress",
  goals: "/goals",
};

function toSuggestion(s: RemoteSuggestion): Suggestion | null {
  const path = ROUTE_HREF[s.route];
  if (!path) return null;
  const href = (s.route === "exercise" && s.category ? { pathname: "/exercise", params: { category: s.category } } : path) as Href;
  return { label: s.label, href };
}

/** Asks the backend assistant; falls back to the offline keyword replies if it can't be reached. */
export async function askAssistant(message: string): Promise<BotReply> {
  try {
    const { data, error } = await supabase.functions.invoke<{ text: string; suggestions: RemoteSuggestion[] }>("chat", {
      body: { message },
    });
    if (error || !data?.text) throw error ?? new Error("empty");
    return {
      text: data.text,
      suggestions: (data.suggestions ?? []).map(toSuggestion).filter((s): s is Suggestion => !!s),
    };
  } catch {
    return getBotReply(message);
  }
}
