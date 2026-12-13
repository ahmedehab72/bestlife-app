import { TabPlaceholder } from "@/components/tab-placeholder";
import { Button } from "@/components/ui";
import { useSession } from "@/store/session";

export default function Profile() {
  const signOut = useSession((s) => s.signOut);

  return (
    <TabPlaceholder title="Profile" step="10">
      <Button label="Sign out (dev)" variant="secondary" block onPress={signOut} />
    </TabPlaceholder>
  );
}
