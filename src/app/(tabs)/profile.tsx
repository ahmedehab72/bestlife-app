import { useRouter } from "expo-router";
import { Bell, BellRing, CircleHelp, Flame, LogOut, Settings, Target, UserPen } from "lucide-react-native";
import { View } from "react-native";

import { Button, Card, ListRow, Screen, Text } from "@/components/ui";
import { useGoals } from "@/store/goals";
import { useSession } from "@/store/session";
import { useStreaks } from "@/store/selectors";
import { useUnits } from "@/store/settings";
import { useUser } from "@/store/user";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center gap-0.5">
      <Text variant="h3">{value}</Text>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  );
}

export default function Profile() {
  const router = useRouter();
  const user = useUser((s) => s.user);
  const goals = useGoals((s) => s.goals);
  const signOut = useSession((s) => s.signOut);
  const { current } = useStreaks();
  const { weight, vol } = useUnits();

  return (
    <Screen className="gap-6 pb-32 pt-4">
      <View className="items-center gap-3 pt-2">
        <View className="size-24 items-center justify-center rounded-full bg-pink">
          <Text variant="display">{(user?.name ?? "?").trim().charAt(0).toUpperCase()}</Text>
        </View>
        <View className="items-center">
          <Text variant="h1">{user?.name ?? "Your profile"}</Text>
          {user?.email ? <Text tone="muted">{user.email}</Text> : null}
        </View>
      </View>

      {user ? (
        <Card className="flex-row">
          <Fact label="Weight" value={weight(user.weightKg)} />
          <Fact label="Height" value={`${user.heightCm} cm`} />
          <Fact label="Age" value={String(user.age)} />
        </Card>
      ) : null}

      {goals ? (
        <Card tone="dark" className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text variant="h3" tone="inverse">
              Daily goals
            </Text>
            <View className="flex-row items-center gap-1.5">
              <Flame size={16} color="#FF3EA5" />
              <Text variant="label" tone="inverse">
                {current} day streak
              </Text>
            </View>
          </View>
          <View className="flex-row justify-between">
            <Goal label="Calories" value={`${goals.calories}`} />
            <Goal label="Water" value={vol(goals.waterMl)} />
            <Goal label="Steps" value={goals.steps.toLocaleString("en-US")} />
          </View>
        </Card>
      ) : null}

      <View className="gap-3">
        <ListRow icon={UserPen} iconTone="pink" title="Edit profile" onPress={() => router.push("/edit-profile")} />
        <ListRow icon={Target} iconTone="sage" title="Goals" onPress={() => router.push("/goals")} />
        <ListRow icon={BellRing} iconTone="water" title="Reminders" onPress={() => router.push("/reminders")} />
        <ListRow icon={Bell} iconTone="food" title="Notifications" onPress={() => router.push("/notifications")} />
        <ListRow icon={Settings} iconTone="sage" title="Settings" onPress={() => router.push("/settings")} />
        <ListRow icon={CircleHelp} iconTone="pink" title="Help & support" onPress={() => router.push("/help")} />
      </View>

      <Button label="Log out" icon={LogOut} variant="secondary" block onPress={signOut} />
    </Screen>
  );
}

function Goal({ label, value }: { label: string; value: string }) {
  return (
    <View className="items-center">
      <Text variant="h3" tone="inverse">
        {value}
      </Text>
      <Text variant="caption" className="text-surface/70">
        {label}
      </Text>
    </View>
  );
}
