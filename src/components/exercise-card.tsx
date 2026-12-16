import { useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Icon, Text, useToast } from "@/components/ui";
import { exerciseImage } from "@/data/exercises";
import { haptics } from "@/lib/haptics";
import { usePrefs } from "@/store/prefs";
import type { Exercise } from "@/types";

import { Photo } from "./photo";

const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;

/** Photo card used in the Home carousel: heart to favorite, level and duration underneath. */
export function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const router = useRouter();
  const toast = useToast();
  const favorite = usePrefs((s) => s.favoriteExercises.includes(exercise.id));
  const toggle = usePrefs((s) => s.toggleFavoriteExercise);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={exercise.name}
      onPress={() => {
        haptics.tap();
        router.push({ pathname: "/workout/[id]", params: { id: exercise.id } });
      }}
      className="w-[200px] gap-2 active:opacity-80"
    >
      <View>
        <Photo name={exerciseImage(exercise)} className="h-[130px] w-full rounded-[20px] bg-line" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favorite ? "Remove from favorites" : "Add to favorites"}
          onPress={() => {
            haptics.select();
            toggle(exercise.id);
            toast.show({ message: favorite ? `${exercise.name} removed from favorites` : `${exercise.name} added to favorites` });
          }}
          hitSlop={8}
          className="absolute right-2 top-2 size-8 items-center justify-center rounded-full bg-surface/90"
        >
          <Icon icon={Heart} size={16} color={favorite ? "pink" : "forest"} />
        </Pressable>
      </View>
      <Text variant="label" numberOfLines={2}>
        {exercise.name}
      </Text>
      <Text variant="caption" tone="muted">
        {LEVEL_LABEL[exercise.level]} | {exercise.durationMin} Min
      </Text>
    </Pressable>
  );
}
