import { File } from "expo-file-system";

import { supabase } from "@/lib/supabase";
import { useProgress } from "@/store/progress";
import { useSession } from "@/store/session";
import type { Checkin } from "@/types";

const BUCKET = "progress";
const userId = () => {
  const s = useSession.getState();
  return s.isSignedIn && s.onboardingDone ? s.userId : null;
};

let running = false;
let again = false;

/** Uploads any check-in the server doesn't have yet (photo first, then the row). Safe to call often. */
export async function pushCheckins() {
  const uid = userId();
  if (!uid) return;
  if (running) {
    again = true;
    return;
  }
  running = true;
  try {
    for (const c of useProgress.getState().checkins) {
      if (c.synced) continue;
      let photoPath = c.photoPath;
      if (c.photoUri && !photoPath) {
        const path = `${uid}/${c.id}.jpg`;
        const bytes = await new File(c.photoUri).arrayBuffer();
        const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: "image/jpeg", upsert: true });
        if (error) continue;
        photoPath = path;
      }
      const { error } = await supabase.from("progress_checkins").upsert({
        id: c.id, user_id: uid, date: c.date, weight_kg: c.kg ?? null, photo_path: photoPath ?? null, note: c.note,
      });
      if (!error) useProgress.getState().updateCheckin(c.id, { photoPath, synced: true });
    }
  } catch {
    // offline: retried on the next change / app start
  } finally {
    running = false;
    if (again) {
      again = false;
      void pushCheckins();
    }
  }
}

/** Deletes the check-in (and its photo) on the server. */
export async function deleteRemoteCheckin(c: Checkin) {
  const uid = userId();
  if (!uid) return;
  if (c.photoPath) await supabase.storage.from(BUCKET).remove([c.photoPath]);
  await supabase.from("progress_checkins").delete().eq("id", c.id);
}

/** Pulls the account's check-ins (e.g. after reinstalling) and merges them with the local ones. */
export async function pullCheckins() {
  const uid = userId();
  if (!uid) return;
  const { data, error } = await supabase.from("progress_checkins").select("*").eq("user_id", uid).order("date", { ascending: false }).limit(500);
  if (error || !data) return;
  const have = new Set(useProgress.getState().checkins.map((c) => c.id));
  for (const r of data) {
    if (have.has(r.id)) continue;
    useProgress.setState((s) => ({
      checkins: [
        ...s.checkins,
        { id: r.id, date: r.date, ...(r.weight_kg != null ? { kg: Number(r.weight_kg) } : {}), ...(r.photo_path ? { photoPath: r.photo_path } : {}), note: r.note ?? "", synced: true },
      ].sort((a, b) => b.date.localeCompare(a.date)),
    }));
  }
  await pushCheckins();
}

/** Signed URLs for private photos stored only on the server (cached for the session). */
const signed = new Map<string, string>();
export async function signedPhotoUrl(path: string): Promise<string | null> {
  const hit = signed.get(path);
  if (hit) return hit;
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (data?.signedUrl) signed.set(path, data.signedUrl);
  return data?.signedUrl ?? null;
}

/** Starts uploading whenever the check-in list changes. */
export function startCheckinSync() {
  useProgress.subscribe((s, p) => {
    if (s.checkins !== p.checkins && s.checkins.some((c) => !c.synced)) void pushCheckins();
  });
}
