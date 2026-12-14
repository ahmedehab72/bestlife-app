import { useLocalSearchParams, useRouter } from "expo-router";
import { Dumbbell, Search } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { WorkoutCard } from "@/components/workout-card";
import { Chip, EmptyState, Header, Input, Screen, SegmentedControl, Text } from "@/components/ui";
import { EXERCISE_CATEGORIES, MUSCLE_GROUPS } from "@/data/exercises";
import { MoveMedia } from "@/features/moves/move-media";
import { useExercises, useMoves } from "@/lib/catalog";
import { haptics } from "@/lib/haptics";
import type { MuscleGroup } from "@/types";

type Tab = "exercises" | "workouts";
const TABS = [
  { value: "exercises", label: "Exercises" },
  { value: "workouts", label: "Workouts" },
] as const;

/** One category: every single exercise (with its GIF) and the ready-made workout plans. */
export default function Category() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const workouts = useExercises();
  const moves = useMoves();
  const [tab, setTab] = useState<Tab>("exercises");
  const [muscle, setMuscle] = useState<MuscleGroup | null>(null);
  const [query, setQuery] = useState("");

  const category = EXERCISE_CATEGORIES.find((c) => c.id === id);
  const plans = workouts.filter((e) => e.category === id && (!muscle || e.muscle === muscle));
  const inCategory = useMemo(() => moves.filter((m) => m.category === id), [moves, id]);
  const muscles = MUSCLE_GROUPS.filter((g) => (tab === "exercises" ? inCategory : workouts.filter((e) => e.category === id)).some((x) => x.muscle === g.id));
  const q = query.trim().toLowerCase();
  const list = inCategory.filter(
    (m) => (!muscle || m.muscle === muscle) && (!q || [m.name, ...m.primaryMuscles, m.equipment].some((f) => f.toLowerCase().includes(q))),
  );

  return (
    <Screen className="gap-4">
      <Header title={category?.label ?? "Workouts"} />
      <SegmentedControl options={TABS} value={tab} onChange={setTab} />
      {tab === "exercises" ? <Input icon={Search} placeholder="Search exercises" value={query} onChangeText={setQuery} returnKeyType="search" /> : null}
      {muscles.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          <Chip label="All" selected={muscle === null} onPress={() => setMuscle(null)} />
          {muscles.map((m) => (
            <Chip key={m.id} label={m.label} selected={muscle === m.id} onPress={() => setMuscle(m.id)} />
          ))}
        </ScrollView>
      ) : null}

      {tab === "workouts" ? (
        plans.length === 0 ? (
          <EmptyState icon={Dumbbell} title="No workouts here yet" />
        ) : (
          <View className="gap-3">
            {plans.map((e) => (
              <WorkoutCard key={e.id} exercise={e} />
            ))}
          </View>
        )
      ) : list.length === 0 ? (
        <EmptyState icon={Dumbbell} title="No exercises here yet" description="New exercises are added regularly." />
      ) : (
        <View className="gap-3">
          {list.map((m) => (
            <Pressable
              key={m.id}
              accessibilityRole="button"
              accessibilityLabel={m.name}
              onPress={() => {
                haptics.tap();
                router.push({ pathname: "/move/[id]", params: { id: m.id } });
              }}
              className="flex-row items-center gap-3 rounded-card border border-line bg-surface p-3 active:bg-line/30"
            >
              <MoveMedia move={m} className="size-[84px] rounded-2xl" />
              <View className="flex-1 gap-1">
                <Text variant="label" numberOfLines={2}>
                  {m.name}
                </Text>
                <Text variant="caption" tone="muted" numberOfLines={1} className="normal-case tracking-normal">
                  {m.primaryMuscles.join(", ") || m.equipment}
                </Text>
                <Text variant="caption" tone="muted">
                  {m.level}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}
