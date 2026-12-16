import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

import { uid as newId } from "@/lib/date";
import { supabase } from "@/lib/supabase";
import { useAvatar, type PickedPhoto } from "@/store/avatar";
import { useSession } from "@/store/session";

const BUCKET = "avatars";
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 5 * 1024 * 1024;

/** Opens the gallery with a square crop. Returns null when cancelled, or a message when the photo can't be used. */
export async function pickAvatar(): Promise<PickedPhoto | { error: string } | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.6, allowsEditing: true, aspect: [1, 1] });
  const asset = res.canceled ? null : res.assets[0];
  if (!asset) return null;
  const mime = asset.mimeType ?? "image/jpeg";
  if (!EXT[mime]) return { error: "Choose a JPG, PNG or WebP photo." };
  if (asset.fileSize && asset.fileSize > MAX_BYTES) return { error: "Choose a photo smaller than 5 MB." };
  return { uri: keep(asset.uri, EXT[mime]), mime };
}

/** Copies the picked photo out of the temporary cache so it survives app restarts. */
function keep(uri: string, ext: string): string {
  if (Platform.OS === "web") return uri;
  try {
    const dir = new Directory(Paths.document, "avatar");
    if (!dir.exists) dir.create({ intermediates: true });
    const dest = new File(dir, `${newId()}.${ext}`);
    new File(uri).copy(dest);
    return dest.uri;
  } catch {
    return uri;
  }
}

const readBytes = async (uri: string) =>
  Platform.OS === "web" ? (await fetch(uri)).arrayBuffer() : new File(uri).arrayBuffer();

/** Changes (or with null, removes) the signed-in user's photo: shown right away, uploaded in the background. */
export function setAvatar(photo: PickedPhoto | null) {
  useAvatar.setState({ photo, pending: true });
  void pushAvatar();
}

/** Called when an account signs in: uses the photo picked on its sign-up form, otherwise the server's. */
export function adoptAvatar(email: string, remotePath: string | null | undefined) {
  const s = useAvatar.getState();
  if (s.signUp && s.signUp.email === email.trim().toLowerCase()) {
    const { uri, mime } = s.signUp;
    useAvatar.setState({ photo: { uri, mime }, path: remotePath ?? null, pending: true, signUp: null });
  } else if (!s.pending && remotePath !== undefined && remotePath !== s.path) {
    useAvatar.setState({ photo: null, path: remotePath });
  }
}

let running = false;

/** Sends the latest photo change to the server. Safe to call often; a failed try is repeated at the next app start. */
export async function pushAvatar() {
  if (running) return;
  const { isSignedIn, userId } = useSession.getState();
  const { photo, path: oldPath, pending } = useAvatar.getState();
  if (!isSignedIn || !userId || !pending) return;
  running = true;
  let done = false;
  try {
    let path: string | null = null;
    if (photo) {
      const bytes = await readBytes(photo.uri).catch(() => null);
      if (!bytes) {
        // The file is gone (e.g. a web page reload): nothing left to upload.
        if (useAvatar.getState().photo === photo) useAvatar.setState({ photo: null, pending: false });
        return;
      }
      path = `${userId}/${newId()}.${EXT[photo.mime] ?? "jpg"}`;
      const up = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: photo.mime });
      if (up.error) return;
    }
    const { error } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", userId);
    if (error) {
      if (path) await supabase.storage.from(BUCKET).remove([path]);
      return;
    }
    if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]);
    if (useSession.getState().userId !== userId) return;
    // The user may have picked another photo meanwhile: keep that one pending.
    useAvatar.setState((s) => ({ path, pending: s.photo !== photo }));
    done = true;
  } catch {
    // offline: retried at the next app start
  } finally {
    running = false;
  }
  if (done && useAvatar.getState().pending) void pushAvatar();
}

/** Deletes the photo's file (the account itself was just deleted). Best effort. */
export async function deleteRemoteAvatar() {
  const { path } = useAvatar.getState();
  if (path) await supabase.storage.from(BUCKET).remove([path]).catch(() => {});
}

/** Signed URLs for the private photo, reused until shortly before they expire. */
const URL_SECONDS = 3600;
let signed: { path: string; url: string; until: number } | null = null;
export async function avatarUrl(path: string): Promise<string | null> {
  if (signed?.path === path && signed.until > Date.now()) return signed.url;
  try {
    const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, URL_SECONDS);
    if (!data?.signedUrl) return null;
    signed = { path, url: data.signedUrl, until: Date.now() + (URL_SECONDS - 300) * 1000 };
    return signed.url;
  } catch {
    return null;
  }
}
