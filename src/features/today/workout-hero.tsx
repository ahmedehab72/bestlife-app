import { useRouter } from "expo-router";
import { CheckCircle2, Clock, Flame, Play } from "lucide-react-native";
import { View } from "react-native";

import { Button, Card, Icon, Text } from "@/components/ui";
import { useExercises } from "@/lib/catalog";
import { useDayLog } from "@/store/selectors";
import { useUser } from "@/store/user";

/** Dark hero card: today's suggested workout, or a "done" state once one is logged. */
export function WorkoutHero() {
  const router = useRouter();
  const level = useUser((s) => s.user?.level ?? "beginner");
  const exercises = useExercises();
  const day = useDayLog();

  const done = day.workouts.map((w) => w.exerciseId);
  const suggested =
    exercises.find((e) => e.level === level && !done.includes(e.id)) ?? exercises.find((e) => !done.includes(e.id));

  if (day.workouts.length > 0 && !suggested) {
    return (
      <Card tone="dark" className="flex-row items-center gap-3">
        <Icon icon={CheckCircle2} size={28} color="sage" />
        <Text variant="h3" tone="inverse">
          All workouts done today!
        </Text>
      </Card>
    );
  }
  if (!suggested) return null;

  const start = () => router.push({ pathname: "/workout/[id]", params: { id: suggested.id } });

  return (
    <Card tone="dark" className="gap-4 p-5">
      <Text variant="caption" className="text-pink-soft">
        {day.workouts.length > 0 ? "Next up" : "Today's workout"}
      </Text>
      <View className="gap-1">
        <Text variant="h2" tone="inverse">
          {suggested.name}
        </Text>
        <Text variant="bodySm" className="text-surface/70">
          {suggested.description}
        </Text>
      </View>
      <View className="flex-row gap-4">
        <View className="flex-row items-center gap-1.5">
          <Icon icon={Clock} size={16} color="surface" />
          <Text variant="label" tone="inverse">
            {suggested.durationMin} min
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Icon icon={Flame} size={16} color="surface" />
          <Text variant="label" tone="inverse">
            {suggested.kcal} kcal
          </Text>
        </View>
      </View>
      <Button label="Start" icon={Play} block onPress={start} />
    </Card>
  );
}
