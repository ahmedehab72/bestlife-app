import { Alert } from "react-native";

import { useToast } from "@/components/ui";
import { deleteRemoteAvatar } from "@/features/profile/avatar-sync";
import { supabase } from "@/lib/supabase";

/** Returns a function that asks for confirmation, then permanently deletes the account. */
export function useConfirmDeleteAccount() {
  const toast = useToast();

  return () =>
    Alert.alert(
      "Delete your account?",
      "This permanently deletes your profile, goals and all your logs. It can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase.rpc("delete_my_account");
            if (error) {
              toast.show({ message: "Couldn't delete. Check your connection and try again." });
              return;
            }
            await deleteRemoteAvatar();
            await supabase.auth.signOut({ scope: "local" });
          },
        },
      ],
    );
}
