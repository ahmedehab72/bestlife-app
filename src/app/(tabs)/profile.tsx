import { TabPlaceholder } from "@/components/tab-placeholder";
import { Button } from "@/components/ui";
import { useDailyLog } from "@/store/daily-log";
import { useGoals } from "@/store/goals";
import { useSession } from "@/store/session";
import { useUser } from "@/store/user";

export default function Profile() {
  const signOut = useSession((s) => s.signOut);

  const logOut = () => {
    signOut();
    useUser.getState().clear();
    useGoals.getState().clear();
    useDailyLog.getState().reset();
  };

  return (
    <TabPlaceholder title="Profile" step="10">
      <Button label="Sign out (dev)" variant="secondary" block onPress={logOut} />
    </TabPlaceholder>
  );
}
