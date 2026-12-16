import { create } from "zustand";
import { persist } from "zustand/middleware";

import { persistOptions } from "./storage";

export type PickedPhoto = { uri: string; mime: string };

type AvatarState = {
  /** The photo's file on this device. */
  photo: PickedPhoto | null;
  /** The account's copy in the private `avatars` bucket. */
  path: string | null;
  /** The last change (new photo or removal) hasn't reached the server yet. */
  pending: boolean;
  /** Photo picked on the sign-up form, kept until that account signs in (e.g. after confirming the email). */
  signUp: (PickedPhoto & { email: string }) | null;
};

const EMPTY = { photo: null, path: null, pending: false };

export const useAvatar = create<AvatarState>()(
  persist((): AvatarState => ({ ...EMPTY, signUp: null }), persistOptions("avatar")),
);

/** Another account signed in: forget the photo, but keep the one picked while signing up. */
export const resetAvatar = () => useAvatar.setState(EMPTY);
