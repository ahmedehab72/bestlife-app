import { useRouter } from "expo-router";
import { Bell, BellRing, CircleHelp, LogOut, Pencil, Settings, Target } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Photo } from "@/components/photo";
import { Button, Card, EmptyState, Icon, ListRow, Text } from "@/components/ui";
import { CATEGORY_IMAGE, EXERCISE_CATEGORIES } from "@/data/exercises";
import { useGoals } from "@/store/goals";
import { useSession } from "@/store/session";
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
  const { weight } = useUnits();

  const macros = goals
    ? [
        { key: "macro-protein", label: "Protein", g: goals.macros.protein },
        { key: "macro-carbs", label: "Carbs", g: goals.macros.carbs },
        { key: "macro-fat", label: "Fat", g: goals.macros.fat },
      ]
    : [];

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top"]}>
      <ScrollView contentContainerClassName="gap-6 px-5 pb-36 pt-2" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center justify-between">
          <Text variant="h1">Profile</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            onPress={() => router.push("/edit-profile")}
            className="size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
          >
            <Icon icon={Pencil} size={20} />
          </Pressable>
        </View>

        <View className="items-center gap-3">
          <View className="size-24 items-center justify-center rounded-full bg-pink">
            <Text variant="display">{(user?.name ?? "?").trim().charAt(0).toUpperCase()}</Text>
          </View>
          <View className="items-center">
            <Text variant="h2">{user?.name ?? "Your profile"}</Text>
            <Text tone="muted">Basic Member</Text>
          </View>
        </View>

        {user ? (
          <Card className="flex-row">
            <Fact label="Weight" value={weight(user.weightKg)} />
            <Fact label="Height" value={`${user.heightCm} cm`} />
            <Fact label="Age" value={String(user.age)} />
          </Card>
        ) : (
          <EmptyState icon={Target} title="No profile yet" description="Finish onboarding to see your details." />
        )}

        <View className="gap-3">
          <Text variant="h3">Goal</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-4">
            {EXERCISE_CATEGORIES.map((c) => (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={c.label}
                onPress={() => router.push({ pathname: "/exercise", params: { category: c.id } })}
                className="items-center gap-2 active:opacity-70"
              >
                <Photo name={CATEGORY_IMAGE[c.id]} className="size-[68px] rounded-full bg-line" />
                <Text variant="caption">{c.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {goals ? (
          <View className="gap-3">
            <Text variant="h3">Macronutrient Goals</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-4">
              {macros.map((m) => (
                <Pressable key={m.key} accessibilityRole="button" onPress={() => router.push("/goals")} className="w-[150px] gap-2 active:opacity-80">
                  <Photo name={m.key} className="h-[110px] w-full rounded-[20px] bg-line" />
                  <Text variant="label">{m.label}</Text>
                  <Text variant="caption" tone="muted">
                    {m.g} g per day
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View className="gap-3">
          <ListRow icon={Target} iconTone="sage" title="Goals" onPress={() => router.push("/goals")} />
          <ListRow icon={BellRing} iconTone="water" title="Reminders" onPress={() => router.push("/reminders")} />
          <ListRow icon={Bell} iconTone="food" title="Notifications" onPress={() => router.push("/notifications")} />
          <ListRow icon={Settings} iconTone="sage" title="Settings" onPress={() => router.push("/settings")} />
          <ListRow icon={CircleHelp} iconTone="pink" title="Help & support" onPress={() => router.push("/help")} />
        </View>

        <Button label="Log out" icon={LogOut} variant="secondary" block onPress={signOut} />
      </ScrollView>
    </SafeAreaView>
  );
}
