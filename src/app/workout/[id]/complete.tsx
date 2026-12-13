import { useLocalSearchParams, useRouter } from "expo-router";
import { Clock, Droplet, Flame, PartyPopper } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { Button, Icon, Screen, StatTile, Text, useToast } from "@/components/ui";
import { useExerciseLookup } from "@/lib/catalog";
import { haptics } from "@/lib/haptics";
import { WORKOUT_WATER_ML_PER_HOUR } from "@/lib/goals";
import { useDailyLog } from "@/store/daily-log";

export default function WorkoutComplete() {
  const { id, seconds } = useLocalSearchParams<{ id: string; seconds: string }>();
  const router = useRouter();
  const toast = useToast();
  const addWorkout = useDailyLog((s) => s.addWorkout);
  const [saved, setSaved] = useState(false);
  const getExercise = useExerciseLookup();
  const exercise = getExercise(id);

  const secs = Math.max(0, Number(seconds) || 0);
  const durationMin = Math.max(1, Math.round(secs / 60));
  const kcal = exercise ? Math.round((exercise.kcal * secs) / (exercise.durationMin * 60)) : 0;
  const waterBonus = Math.round((durationMin / 60) * WORKOUT_WATER_ML_PER_HOUR);

  const save = () => {
    if (!exercise || saved) return;
    setSaved(true);
    addWorkout({ exerciseId: exercise.id, durationMin, kcal });
    haptics.success();
    toast.show({ message: "Workout saved to today" });
    router.dismissAll();
  };

  return (
    <Screen
      footer={
        <View className="gap-3">
          <Button label="Save to today" block disabled={saved} onPress={save} />
          <Button label="Discard" variant="ghost" block onPress={() => router.dismissAll()} />
        </View>
      }
    >
      <View className="items-center gap-4 pb-8 pt-12">
        <View className="size-24 items-center justify-center rounded-full bg-pink-soft">
          <Icon icon={PartyPopper} size={44} color="pink" />
        </View>
        <Text variant="h1" className="text-center">
          Nice work!
        </Text>
        <Text tone="muted" className="text-center">
          {exercise?.name ?? "Workout"} complete.
        </Text>
      </View>
      <View className="gap-3">
        <StatTile label="Duration" value={String(durationMin)} unit="min" icon={Clock} tone="sage" />
        <StatTile label="Calories burned" value={String(kcal)} unit="kcal" icon={Flame} tone="pink" />
        <StatTile label="Extra water today" value={`+${waterBonus}`} unit="ml" icon={Droplet} tone="water" />
      </View>
    </Screen>
  );
}
