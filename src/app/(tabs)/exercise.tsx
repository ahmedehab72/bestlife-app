import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowRight, CalendarDays, Search } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Photo } from "@/components/photo";
import { Button, Checkbox, Chip, EmptyState, Input, Text } from "@/components/ui";
import { EXERCISE_CATEGORIES, exerciseImage, MUSCLE_GROUPS } from "@/data/exercises";
import { useExercises } from "@/lib/catalog";
import { haptics } from "@/lib/haptics";

const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;

type Filter = { kind: "all" } | { kind: "category"; id: string } | { kind: "muscle"; id: string };

/** Full exercise list: filter, tick the ones you want and move on to scheduling them. */
export default function Exercise() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; q?: string }>();
  const [filter, setFilter] = useState<Filter>(
    params.category && EXERCISE_CATEGORIES.some((c) => c.id === params.category) ? { kind: "category", id: params.category } : { kind: "all" },
  );
  const [query, setQuery] = useState(params.q ?? "");
  const exercises = useExercises();
  const [picked, setPicked] = useState<string[]>([]);

  const q = query.trim().toLowerCase();
  const items = useMemo(
    () =>
      exercises.filter((e) => {
        if (filter.kind === "category" && e.category !== filter.id) return false;
        if (filter.kind === "muscle" && e.muscle !== filter.id) return false;
        return !q || [e.name, e.category, e.muscle ?? ""].some((f) => f.toLowerCase().includes(q));
      }),
    [exercises, filter, q],
  );

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const isOn = (f: Filter) => JSON.stringify(f) === JSON.stringify(filter);

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top"]}>
      <View className="gap-4 px-5 pt-2">
        <View className="flex-row items-center justify-between gap-3">
          <Text variant="h1" className="flex-1">Full Exercise</Text>
          <Button label="Gym plan" icon={CalendarDays} size="sm" variant="secondary" onPress={() => router.push("/training")} />
        </View>
        <Input icon={Search} placeholder="Search" value={query} onChangeText={setQuery} returnKeyType="search" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          <Chip label="All" selected={isOn({ kind: "all" })} onPress={() => setFilter({ kind: "all" })} />
          {EXERCISE_CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} selected={isOn({ kind: "category", id: c.id })} onPress={() => setFilter({ kind: "category", id: c.id })} />
          ))}
          {MUSCLE_GROUPS.map((m) => (
            <Chip key={m.id} label={m.label} selected={isOn({ kind: "muscle", id: m.id })} onPress={() => setFilter({ kind: "muscle", id: m.id })} />
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerClassName="gap-3 px-5 pb-48 pt-4" showsVerticalScrollIndicator={false}>
        {items.length === 0 ? (
          <EmptyState icon={Search} title="No exercises found" description="Try another filter or search." />
        ) : (
          items.map((e) => (
            <View key={e.id} className="flex-row items-center gap-3">
              <Checkbox checked={picked.includes(e.id)} onChange={() => toggle(e.id)} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={e.name}
                onPress={() => {
                  haptics.tap();
                  router.push({ pathname: "/workout/[id]", params: { id: e.id } });
                }}
                className="flex-1 flex-row items-center gap-3 active:opacity-80"
              >
                <Photo name={exerciseImage(e)} className="size-[90px] rounded-2xl bg-line" />
                <View className="flex-1 gap-1">
                  <Text variant="label" numberOfLines={2}>
                    {e.name}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {e.kcal} kcal | {e.durationMin} min
                  </Text>
                  <Text variant="caption" tone="accent">
                    {LEVEL_LABEL[e.level]}
                  </Text>
                </View>
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      <View pointerEvents="box-none" className="absolute inset-x-0 bottom-[96px] px-5">
        <Button
          label={picked.length ? `Next (${picked.length})` : "Next"}
          icon={ArrowRight}
          block
          disabled={picked.length === 0}
          onPress={() => router.push({ pathname: "/schedule", params: { ids: picked.join(",") } })}
        />
      </View>
    </SafeAreaView>
  );
}
