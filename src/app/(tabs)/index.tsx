import { useRouter } from "expo-router";
import { Bell, ChevronRight, Menu, Search } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { AppDrawer, useDrawer } from "@/components/app-drawer";
import { ExerciseCard } from "@/components/exercise-card";
import { Photo } from "@/components/photo";
import { Button, Chip, Icon, Input, Text } from "@/components/ui";
import { CATEGORY_IMAGE, EXERCISE_CATEGORIES, EXERCISES } from "@/data/exercises";
import { MEAL_PLANS } from "@/data/meal-plans";
import { totalsFor } from "@/lib/nutrition";
import { useUser } from "@/store/user";
import type { GoalType } from "@/types";
import { SafeAreaView } from "react-native-safe-area-context";

const GOALS: { id: GoalType; label: string }[] = [
  { id: "lose", label: "Lose Weight" },
  { id: "gain", label: "Gain Weight" },
  { id: "maintain", label: "Body Building" },
];

function greetingFor(hour: number) {
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

/** Home: header, search, banner, goal chips, category circles, exercise and meal photo cards. */
export default function Home() {
  const router = useRouter();
  const user = useUser((s) => s.user);
  const setOpen = useDrawer((s) => s.setOpen);
  const [query, setQuery] = useState("");
  const [goal, setGoal] = useState<GoalType>(user?.goal ?? "lose");

  const exercises = useMemo(() => {
    const byGoal = EXERCISES.filter((e) =>
      goal === "lose" ? e.category === "cardio" || e.category === "full-body" : goal === "gain" ? e.category === "gym" : e.category === "gym" || e.category === "stretch",
    );
    return byGoal.slice(0, 8);
  }, [goal]);

  const meals = MEAL_PLANS.filter((p) => p.image);
  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView contentContainerClassName="gap-6 px-5 pb-36 pt-2" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View className="flex-row items-center justify-between">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            onPress={() => setOpen(true)}
            className="size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
          >
            <Icon icon={Menu} size={22} />
          </Pressable>
          <View className="flex-row items-center gap-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={() => router.push("/notifications")}
              className="size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
            >
              <Icon icon={Bell} size={20} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Today"
              onPress={() => router.push("/today")}
              className="size-11 items-center justify-center rounded-full bg-pink"
            >
              <Text variant="h3">{initial}</Text>
            </Pressable>
          </View>
        </View>

        <View className="gap-0.5">
          <Text variant="bodySm" tone="muted">
            Hello, {greetingFor(new Date().getHours())}
          </Text>
          <Text variant="h1" numberOfLines={1}>
            {user?.name ?? "Friend"} !
          </Text>
        </View>

        <Input
          icon={Search}
          placeholder="Search"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          onSubmitEditing={() => router.push({ pathname: "/exercise", params: { q: query.trim() } })}
        />

        <View className="h-[150px] flex-row overflow-hidden rounded-card bg-pink">
          <View className="flex-1 justify-between p-4">
            <Text variant="h3" numberOfLines={3}>
              Fit Young Man Doing Battle Stretch Training
            </Text>
            <Button label="Start Exercise" variant="dark" size="sm" onPress={() => router.push("/exercise")} />
          </View>
          <Photo name="banner-dumbbell" className="h-full w-[42%]" />
        </View>

        <View className="gap-3">
          <Text variant="h3">Select Your Goal</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
            {GOALS.map((g) => (
              <Chip key={g.id} label={g.label} selected={goal === g.id} onPress={() => setGoal(g.id)} />
            ))}
          </ScrollView>
        </View>

        <View className="gap-3">
          <Text variant="h3">Category</Text>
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

        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text variant="h3">Exercises</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push("/exercise")} className="flex-row items-center gap-1 py-2">
              <Text variant="label" tone="accent">
                See All
              </Text>
              <Icon icon={ChevronRight} size={16} color="pink" />
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-4">
            {exercises.map((e) => (
              <ExerciseCard key={e.id} exercise={e} />
            ))}
          </ScrollView>
        </View>

        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text variant="h3">Meal Plans</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push("/meal-plans")} className="flex-row items-center gap-1 py-2">
              <Text variant="label" tone="accent">
                See All
              </Text>
              <Icon icon={ChevronRight} size={16} color="pink" />
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-4">
            {meals.map((m) => (
              <Pressable
                key={m.id}
                accessibilityRole="button"
                onPress={() => router.push("/meal-plans")}
                className="w-[200px] gap-2 active:opacity-80"
              >
                <Photo name={m.image ?? ""} className="h-[130px] w-full rounded-[20px] bg-line" />
                <Text variant="label" numberOfLines={2}>
                  {m.name}
                </Text>
                <Text variant="caption" tone="muted">
                  {totalsFor(m.items).calories} Kcal
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
      <AppDrawer />
    </SafeAreaView>
  );
}
