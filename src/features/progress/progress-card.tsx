import { useRouter } from "expo-router";
import { Camera, ChevronRight, TrendingDown, TrendingUp } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { Button, Card, Icon, ProgressBar, Text } from "@/components/ui";
import { daysSince, formatShortDate } from "@/lib/date";
import { useUnits } from "@/store/settings";

import { CheckinPhoto } from "./checkin-photo";
import { useJourney } from "./use-journey";
import { MiniTrend } from "./mini-trend";

/** Home card: before/after photos, weight change and goal progress. Opens the full journey. */
export function ProgressCard() {
  const router = useRouter();
  const { weight } = useUnits();
  const j = useJourney();
  const open = () => router.push("/journey");
  const add = () => router.push("/add-checkin");

  const hasHistory = j.entries.length > 0;
  const ago = j.lastDate ? daysSince(j.lastDate) : null;
  const lost = j.change < 0;

  return (
    <View className="gap-3">
      <Pressable accessibilityRole="button" onPress={open} className="flex-row items-center justify-between">
        <Text variant="h3">Your journey</Text>
        <View className="flex-row items-center gap-1 py-2">
          <Text variant="label" tone="accent">
            See all
          </Text>
          <Icon icon={ChevronRight} size={16} color="pink" />
        </View>
      </Pressable>

      <Card className="gap-4 p-4">
        <Pressable accessibilityRole="button" accessibilityLabel="Open your progress" onPress={open} className="flex-row gap-3 active:opacity-90">
          <View className="gap-2">
            <View className="flex-row items-center gap-2">
              <View className="items-center gap-1">
                <CheckinPhoto checkin={j.firstPhoto} className="h-[112px] w-[84px] rounded-2xl" />
                <Text variant="caption" tone="muted">
                  {j.firstPhoto ? formatShortDate(j.firstPhoto.date) : "Start"}
                </Text>
              </View>
              <View className="items-center gap-1">
                <CheckinPhoto checkin={j.latestPhoto ?? j.firstPhoto} className="h-[112px] w-[84px] rounded-2xl" />
                <Text variant="caption" tone="muted">
                  {j.latestPhoto ? formatShortDate(j.latestPhoto.date) : "Now"}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-1 justify-between">
            <View>
              <Text variant="number">{weight(j.current)}</Text>
              {j.change !== 0 ? (
                <View className="flex-row items-center gap-1">
                  <Icon icon={lost ? TrendingDown : TrendingUp} size={16} color={lost ? "sage" : "pink"} />
                  <Text variant="label" tone={lost ? "default" : "accent"}>
                    {weight(Math.abs(j.change))} {lost ? "lost" : "gained"}
                  </Text>
                </View>
              ) : (
                <Text variant="bodySm" tone="muted">
                  Starting weight
                </Text>
              )}
            </View>
            <MiniTrend values={j.series} />
          </View>
        </Pressable>

        <View className="gap-1.5">
          <ProgressBar progress={j.toGoal} color="pink" />
          <Text variant="caption" tone="muted" className="normal-case tracking-normal">
            {Math.round(j.toGoal * 100)}% of the way to {weight(j.target)}
            {hasHistory && ago != null ? ` · last check-in ${ago === 0 ? "today" : `${ago} d ago`}` : ""}
          </Text>
        </View>

        <Button label={hasHistory ? "Add photo & weight" : "Start your journey"} icon={Camera} size="md" block onPress={add} />
      </Card>
    </View>
  );
}
