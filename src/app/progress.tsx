import { useRouter } from "expo-router";
import { Award, Droplet, Dumbbell, Flame, Scale, TrendingUp, Utensils } from "lucide-react-native";
import { View } from "react-native";

import { Header, ListRow, Screen, Text } from "@/components/ui";
import { useStreaks } from "@/store/selectors";

export default function Progress() {
  const router = useRouter();
  const { current } = useStreaks();

  return (
    <Screen className="gap-6">
      <Header title="My Progress" />
      <View className="gap-3">
        <Text variant="h3">Stats</Text>
        <ListRow icon={Droplet} iconTone="water" title="Water" subtitle="Weekly intake and goal days" onPress={() => router.push({ pathname: "/stats/[kind]", params: { kind: "water" } })} />
        <ListRow icon={Utensils} iconTone="food" title="Food" subtitle="Calories and macros" onPress={() => router.push({ pathname: "/stats/[kind]", params: { kind: "food" } })} />
        <ListRow icon={Dumbbell} iconTone="pink" title="Training" subtitle="Minutes, calories burned, workouts" onPress={() => router.push({ pathname: "/stats/[kind]", params: { kind: "train" } })} />
      </View>

      <View className="gap-3">
        <Text variant="h3">Your journey</Text>
        <ListRow icon={Flame} iconTone="pink" title="Streak" value={`${current} ${current === 1 ? "day" : "days"}`} onPress={() => router.push("/streak")} />
        <ListRow icon={Scale} iconTone="sage" title="Weight" subtitle="Current → target" onPress={() => router.push("/weight")} />
        <ListRow icon={Award} iconTone="food" title="Achievements" subtitle="Badges you've unlocked" onPress={() => router.push("/achievements")} />
        <ListRow icon={TrendingUp} iconTone="water" title="Workout history" onPress={() => router.push("/workout-history")} />
      </View>
    </Screen>
  );
}
