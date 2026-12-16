import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

import { uid } from "@/lib/date";
import { supabase } from "@/lib/supabase";
import type { PickedPhoto } from "@/store/avatar";

/** Private bucket for the user's own photos (profile picture, meal photos): each user writes only under their own folder. */
export const PHOTO_BUCKET = "avatars";
export const PHOTO_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 5 * 1024 * 1024;

/** Opens the gallery with a crop. Returns null when cancelled, or a message when the photo can't be used. */
export async function pickPhoto(opts: { aspect: [number, number]; folder: string }): Promise<PickedPhoto | { error: string } | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.6, allowsEditing: true, aspect: opts.aspect });
  const asset = res.canceled ? null : res.assets[0];
  if (!asset) return null;
  const mime = asset.mimeType ?? "image/jpeg";
  if (!PHOTO_EXT[mime]) return { error: "Choose a JPG, PNG or WebP photo." };
  if (asset.fileSize && asset.fileSize > MAX_BYTES) return { error: "Choose a photo smaller than 5 MB." };
  return { uri: keep(asset.uri, PHOTO_EXT[mime], opts.folder), mime };
}

/** Copies the picked photo out of the temporary cache so it survives app restarts. */
function keep(uri: string, ext: string, folder: string): string {
  if (Platform.OS === "web") return uri;
  try {
    const dir = new Directory(Paths.document, folder);
    if (!dir.exists) dir.create({ intermediates: true });
    const dest = new File(dir, `${uid()}.${ext}`);
    new File(uri).copy(dest);
    return dest.uri;
  } catch {
    return uri;
  }
}

export const readBytes = async (uri: string) =>
  Platform.OS === "web" ? (await fetch(uri)).arrayBuffer() : new File(uri).arrayBuffer();

/** Signed URLs for the private photos, reused until shortly before they expire. */
const URL_SECONDS = 3600;
const signed = new Map<string, { url: string; until: number }>();
export async function userPhotoUrl(path: string): Promise<string | null> {
  const hit = signed.get(path);
  if (hit && hit.until > Date.now()) return hit.url;
  try {
    const { data } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrl(path, URL_SECONDS);
    if (!data?.signedUrl) return null;
    signed.set(path, { url: data.signedUrl, until: Date.now() + (URL_SECONDS - 300) * 1000 });
    return data.signedUrl;
  } catch {
    return null;
  }
}
