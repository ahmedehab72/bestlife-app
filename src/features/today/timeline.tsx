import { Droplet, Dumbbell, Plus, Utensils } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import { EmptyState, ListRow, Text } from "@/components/ui";
import { REMOVED_EXERCISE_NAMES } from "@/data/exercises";
import { getDrinkType, useExerciseLookup } from "@/lib/catalog";
import { useDayLog } from "@/store/selectors";

type Entry = {
  id: string;
  at: string;
  title: string;
  subtitle?: string;
  value: string;
  icon: LucideIcon;
  tone: "water" | "food" | "pink";
};

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

/** Everything logged today (drinks, meals, workouts), newest first. */
export function Timeline({ limit }: { limit?: number }) {
  const router = useRouter();
  const getExercise = useExerciseLookup();
  const day = useDayLog();

  const entries: Entry[] = [
    ...day.drinks.map((d) => ({
      id: d.id,
      at: d.at,
      title: getDrinkType(d.typeId)?.name ?? "Drink",
      value: `${d.amountMl} ml`,
      icon: Droplet,
      tone: "water" as const,
    })),
    ...day.meals.map((m) => ({
      id: m.id,
      at: m.at,
      title: m.type[0].toUpperCase() + m.type.slice(1),
      subtitle: `${m.macros.protein}P · ${m.macros.carbs}C · ${m.macros.fat}F`,
      value: `${m.calories} kcal`,
      icon: Utensils,
      tone: "food" as const,
    })),
    ...day.workouts.map((w) => ({
      id: w.id,
      at: w.at,
      title: getExercise(w.exerciseId)?.name ?? REMOVED_EXERCISE_NAMES[w.exerciseId] ?? "Workout",
      subtitle: `${w.durationMin} min`,
      value: `${w.kcal} kcal`,
      icon: Dumbbell,
      tone: "pink" as const,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const shown = limit ? entries.slice(0, limit) : entries;

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text variant="h3">Today&apos;s log</Text>
        {/* On Home (a short list) this opens the full list, whether or not some entries are hidden. */}
        {limit && entries.length > 0 ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.push("/today")} className="active:opacity-70">
            <Text variant="label" tone="accent">
              See all ({entries.length})
            </Text>
          </Pressable>
        ) : null}
      </View>
      {entries.length === 0 ? (
        <EmptyState
          icon={Plus}
          title="Nothing logged yet"
          description="Add a glass of water to get your day started."
          actionLabel="Add food"
          onAction={() => router.push("/add-food")}
        />
      ) : (
        <View className="gap-2">
          {shown.map((e) => (
            <ListRow
              key={e.id}
              icon={e.icon}
              iconTone={e.tone}
              title={e.title}
              subtitle={e.subtitle ? `${timeLabel(e.at)} · ${e.subtitle}` : timeLabel(e.at)}
              value={e.value}
            />
          ))}
        </View>
      )}
    </View>
  );
}
