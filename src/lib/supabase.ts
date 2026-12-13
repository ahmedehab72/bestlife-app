import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!url || !key) {
  throw new Error("Missing EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_KEY. Copy .env.example to .env.local.");
}

/**
 * True while expo-router renders web pages on the server (Node has no `window`).
 * AsyncStorage touches `window` on web, so it must not be used there.
 */
const isServerRender = Platform.OS === "web" && typeof window === "undefined";

/** No-op storage for the server render pass: there is never a session to restore there. */
const serverStorage = {
  getItem: async () => null,
  setItem: async () => {},
  removeItem: async () => {},
};

/** Shared Supabase client (publishable key only — row access is enforced by RLS). */
export const supabase = createClient(url, key, {
  auth: {
    storage: isServerRender ? serverStorage : AsyncStorage,
    autoRefreshToken: !isServerRender,
    persistSession: !isServerRender,
    detectSessionInUrl: false,
  },
});

// Only refresh tokens while the app is in the foreground.
if (!isServerRender) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}
