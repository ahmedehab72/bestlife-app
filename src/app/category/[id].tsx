import { useLocalSearchParams } from "expo-router";
import { Dumbbell } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { WorkoutCard } from "@/components/workout-card";
import { Chip, EmptyState, Header, Screen } from "@/components/ui";
import { EXERCISE_CATEGORIES, MUSCLE_GROUPS } from "@/data/exercises";
import { useExercises } from "@/lib/catalog";
import type { MuscleGroup } from "@/types";

export default function Category() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercises = useExercises();
  const [muscle, setMuscle] = useState<MuscleGroup | null>(null);

  const category = EXERCISE_CATEGORIES.find((c) => c.id === id);
  const inCategory = exercises.filter((e) => e.category === id);
  const hasMuscles = inCategory.some((e) => e.muscle);
  const list = muscle ? inCategory.filter((e) => e.muscle === muscle) : inCategory;

  return (
    <Screen className="gap-4">
      <Header title={category?.label ?? "Workouts"} />
      {hasMuscles ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          <Chip label="All" selected={muscle === null} onPress={() => setMuscle(null)} />
          {MUSCLE_GROUPS.map((m) => (
            <Chip key={m.id} label={m.label} selected={muscle === m.id} onPress={() => setMuscle(m.id)} />
          ))}
        </ScrollView>
      ) : null}
      {list.length === 0 ? (
        <EmptyState icon={Dumbbell} title="No workouts here yet" />
      ) : (
        <View className="gap-3">
          {list.map((e) => (
            <WorkoutCard key={e.id} exercise={e} />
          ))}
        </View>
      )}
    </Screen>
  );
}
