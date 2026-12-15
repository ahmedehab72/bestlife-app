import type { Href } from "expo-router";

import { fetch as expoFetch } from "expo/fetch";

import { supabase } from "@/lib/supabase";

import { toProposals } from "./log-actions";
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
  const href = (
    s.route === "exercise" && s.category
      ? { pathname: "/exercise", params: { category: s.category } }
      : path
  ) as Href;
  return { label: s.label, href };
}

/** Asks the backend assistant; falls back to the offline keyword replies if it can't be reached. */
export async function askAssistant(message: string): Promise<BotReply> {
  try {
    const { data, error } = await supabase.functions.invoke<{
      text: string;
      suggestions: RemoteSuggestion[];
    }>("chat", {
      body: { message, tzOffsetMin: new Date().getTimezoneOffset() },
    });
    if (error || !data?.text) throw error ?? new Error("empty");
    return {
      text: data.text,
      suggestions: (data.suggestions ?? [])
        .map(toSuggestion)
        .filter((s): s is Suggestion => !!s),
    };
  } catch {
    return getBotReply(message);
  }
}

/**
 * Streaming version: calls `onDelta` with each new piece of text as the assistant writes it, then resolves
 * with the final reply (text + action chips). Falls back to the offline replies if nothing could be streamed.
 */
export async function streamAssistant(
  message: string,
  onDelta: (chunk: string) => void,
  /** ISO time the current chat started; the assistant ignores older messages. */
  since?: string,
  /** A food photo (base64, already compressed) to analyse. */
  image?: { mime: string; data: string },
): Promise<BotReply> {
  let received = false;
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error("no session");

    const res = await expoFetch(
      `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/chat`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          apikey: process.env.EXPO_PUBLIC_SUPABASE_KEY ?? "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          since,
          image,
          tzOffsetMin: new Date().getTimezoneOffset(),
        }),
      },
    );
    if (!res.ok || !res.body) throw new Error(`status ${res.status}`);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    let streamed = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let nl: number;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        const evt = JSON.parse(line) as {
          t: string;
          text?: string;
          suggestions?: RemoteSuggestion[];
          log?: Record<string, unknown>[];
        };
        if (evt.t === "delta" && evt.text) {
          received = true;
          streamed += evt.text;
          onDelta(evt.text);
        } else if (evt.t === "done" && evt.text) {
          return {
            text: evt.text,
            suggestions: (evt.suggestions ?? [])
              .map(toSuggestion)
              .filter((s): s is Suggestion => !!s),
            log: toProposals(evt.log),
          };
        } else if (evt.t === "error") {
          throw new Error("assistant error");
        }
      }
    }
    // Stream ended without a "done" event: keep whatever arrived.
    if (streamed.trim()) return { text: streamed.trim(), suggestions: [] };
    throw new Error("empty");
  } catch {
    // If part of a reply is already on screen, don't replace it with an unrelated canned answer.
    if (received) return { text: "", suggestions: [] };
    if (image)
      return {
        text: "I couldn't analyse the photo right now. Please try again in a moment.",
        suggestions: [],
      };
    return getBotReply(message);
  }
}
