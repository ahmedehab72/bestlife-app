import { useRouter } from "expo-router";
import { CalendarDays, History, Search } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { WorkoutCard } from "@/components/workout-card";
import { Chip, EmptyState, Icon, Input, Screen, Text } from "@/components/ui";
import { EXERCISE_CATEGORIES, EXERCISES } from "@/data/exercises";
import { useUser } from "@/store/user";

function IconButton({ icon, label, onPress }: { icon: typeof History; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
    >
      <Icon icon={icon} size={20} />
    </Pressable>
  );
}

export default function Train() {
  const router = useRouter();
  const level = useUser((s) => s.user?.level ?? "beginner");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      q
        ? EXERCISES.filter((e) => [e.name, e.category, e.muscle ?? "", e.description].some((f) => f.toLowerCase().includes(q)))
        : [],
    [q],
  );
  const recommended = EXERCISES.filter((e) => e.level === level).slice(0, 4);
  const popular = [...EXERCISES]
    .filter((e) => !recommended.includes(e))
    .sort((a, b) => b.kcal - a.kcal)
    .slice(0, 4);

  return (
    <Screen className="gap-6 pb-32 pt-4">
      <View className="flex-row items-center justify-between">
        <Text variant="h1">Train</Text>
        <View className="flex-row gap-2">
          <IconButton icon={CalendarDays} label="Schedule" onPress={() => router.push("/schedule")} />
          <IconButton icon={History} label="History" onPress={() => router.push("/workout-history")} />
        </View>
      </View>

      <Input icon={Search} placeholder="Search workouts" value={query} onChangeText={setQuery} returnKeyType="search" />

      {q ? (
        results.length === 0 ? (
          <EmptyState icon={Search} title="No workouts found" description={`Nothing matches "${query.trim()}".`} />
        ) : (
          <View className="gap-3">
            {results.map((e) => (
              <WorkoutCard key={e.id} exercise={e} />
            ))}
          </View>
        )
      ) : (
        <>
          <View className="gap-3">
            <Text variant="h3">Categories</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
              {EXERCISE_CATEGORIES.map((c) => (
                <Chip key={c.id} label={c.label} onPress={() => router.push({ pathname: "/category/[id]", params: { id: c.id } })} />
              ))}
            </ScrollView>
          </View>
          <Section title="Recommended for you" items={recommended} />
          <Section title="Popular" items={popular} />
        </>
      )}
    </Screen>
  );
}

function Section({ title, items }: { title: string; items: typeof EXERCISES }) {
  return (
    <View className="gap-3">
      <Text variant="h3">{title}</Text>
      {items.map((e) => (
        <WorkoutCard key={e.id} exercise={e} />
      ))}
    </View>
  );
}
