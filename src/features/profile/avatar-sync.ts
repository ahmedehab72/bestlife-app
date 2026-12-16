import { uid as newId } from "@/lib/date";
import { supabase } from "@/lib/supabase";
import { useAvatar, type PickedPhoto } from "@/store/avatar";
import { PHOTO_BUCKET as BUCKET, PHOTO_EXT as EXT, pickPhoto, readBytes, userPhotoUrl } from "@/lib/user-photos";
import { useSession } from "@/store/session";

/** Opens the gallery with a square crop. */
export const pickAvatar = () => pickPhoto({ aspect: [1, 1], folder: "avatar" });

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

export const avatarUrl = userPhotoUrl;
