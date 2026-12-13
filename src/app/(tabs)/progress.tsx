import { TabPlaceholder } from "@/components/tab-placeholder";
import { Text } from "@/components/ui";
import { useStreak } from "@/store/selectors";

export default function Progress() {
  const streak = useStreak();
  return (
    <TabPlaceholder title="Progress" step="09">
      <Text variant="label">Streak: {streak} days</Text>
    </TabPlaceholder>
  );
}
