import { useRouter } from "expo-router";
import {
  Award,
  Droplet,
  Dumbbell,
  Flame,
  Scale,
  TrendingUp,
  Utensils,
} from "lucide-react-native";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ListRow, Text } from "@/components/ui";
import { useStreaks } from "@/store/selectors";

export default function Progress() {
  const router = useRouter();
  const { current } = useStreaks();

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top"]}>
      <ScrollView
        contentContainerClassName="gap-6 px-5 pb-36 pt-2"
        showsVerticalScrollIndicator={false}
      >
        <Text variant="h1">Progress</Text>
        <View className="gap-3">
          <Text variant="h3">Stats</Text>
          <ListRow
            icon={Droplet}
            iconTone="water"
            title="Water"
            subtitle="Weekly intake and goal days"
            onPress={() =>
              router.push({
                pathname: "/stats/[kind]",
                params: { kind: "water" },
              })
            }
          />
          <ListRow
            icon={Utensils}
            iconTone="food"
            title="Food"
            subtitle="Calories and macros"
            onPress={() =>
              router.push({
                pathname: "/stats/[kind]",
                params: { kind: "food" },
              })
            }
          />
          <ListRow
            icon={Dumbbell}
            iconTone="pink"
            title="Training"
            subtitle="Minutes, calories burned, workouts"
            onPress={() =>
              router.push({
                pathname: "/stats/[kind]",
                params: { kind: "train" },
              })
            }
          />
        </View>

        <View className="gap-3">
          <Text variant="h3">Your journey</Text>
          <ListRow
            icon={Flame}
            iconTone="pink"
            title="Streak"
            value={`${current} ${current === 1 ? "day" : "days"}`}
            onPress={() => router.push("/streak")}
          />
          <ListRow
            icon={Scale}
            iconTone="sage"
            title="Photos & weight"
            subtitle="Check-ins, photos and your change"
            onPress={() => router.push("/journey")}
          />
          <ListRow
            icon={Award}
            iconTone="food"
            title="Achievements"
            subtitle="Badges you've unlocked"
            onPress={() => router.push("/achievements")}
          />
          <ListRow
            icon={TrendingUp}
            iconTone="water"
            title="Workout history"
            onPress={() => router.push("/workout-history")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
