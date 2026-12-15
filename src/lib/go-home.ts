import { router } from "expo-router";

/** Close every open screen and land on the Home tab. `dismissTo("/")` does nothing when the tabs sit under the current screen. */
export function goHome() {
  if (router.canDismiss()) router.dismissAll();
  router.navigate("/");
}
