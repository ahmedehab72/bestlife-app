import { useRouter } from "expo-router";
import { Camera, Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react-native";
import { useState } from "react";
import { Alert, Pressable, View, useWindowDimensions } from "react-native";

import { Button, Card, EmptyState, Header, Icon, ProgressBar, Screen, Text, useToast } from "@/components/ui";
import { CheckinPhoto } from "@/features/progress/checkin-photo";
import { deleteRemoteCheckin } from "@/features/progress/checkin-sync";
import { PhotoViewer } from "@/features/progress/photo-viewer";
import { useJourney } from "@/features/progress/use-journey";
import { WeightChart } from "@/features/progress/weight-chart";
import { formatShortDate } from "@/lib/date";
import { useProgress } from "@/store/progress";
import { useUnits } from "@/store/settings";
import type { Checkin } from "@/types";

/** Progress journey: weight curve, goal progress and a timeline of every check-in with photos. */
export default function Journey() {
  const router = useRouter();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const { weight } = useUnits();
  const j = useJourney();
  const [viewing, setViewing] = useState<Checkin | null>(null);
  const lost = j.change < 0;

  const confirmDelete = (c: Checkin) =>
    Alert.alert("Delete check-in?", "The photo and weight entry for this day will be removed.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          useProgress.getState().removeCheckin(c.id);
          void deleteRemoteCheckin(c);
          toast.show({ message: "Check-in deleted" });
        },
      },
    ]);

  return (
    <Screen
      className="gap-6"
      footer={<Button label="Add photo & weight" icon={Camera} block onPress={() => router.push("/add-checkin")} />}
    >
      <Header
        title="Your journey"
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="New check-in" onPress={() => router.push("/add-checkin")} className="size-11 items-center justify-center rounded-full bg-pink active:opacity-80">
            <Icon icon={Plus} size={22} />
          </Pressable>
        }
      />

      <Card tone="dark" className="gap-4 p-5">
        <View className="flex-row items-end justify-between">
          <View>
            <Text variant="caption" className="text-surface/70">
              Current
            </Text>
            <Text variant="h1" tone="inverse">
              {weight(j.current)}
            </Text>
          </View>
          {j.change !== 0 ? (
            <View className="items-end">
              <Text variant="caption" className="text-surface/70">
                Since you started
              </Text>
              <View className="flex-row items-center gap-1.5">
                <Icon icon={lost ? TrendingDown : TrendingUp} size={18} color={lost ? "sage" : "pink"} />
                <Text variant="h2" tone="inverse">
                  {weight(Math.abs(j.change))}
                </Text>
              </View>
            </View>
          ) : null}
        </View>
        <ProgressBar progress={j.toGoal} color="pink" />
        <View className="flex-row justify-between">
          <Text variant="bodySm" className="text-surface/70">
            {Math.round(j.toGoal * 100)}% to your goal
          </Text>
          <Text variant="bodySm" className="text-surface/70">
            Target {weight(j.target)}
          </Text>
        </View>
      </Card>

      {j.series.length > 1 ? (
        <Card>
          <WeightChart values={j.series} target={j.target} width={width - 40 - 32} />
        </Card>
      ) : null}

      {j.firstPhoto && j.latestPhoto ? (
        <Pressable accessibilityRole="button" onPress={() => setViewing(j.latestPhoto ?? null)} className="flex-row gap-3 active:opacity-90">
          {[j.firstPhoto, j.latestPhoto].map((c, i) => (
            <View key={c.id} className="flex-1 gap-1.5">
              <CheckinPhoto checkin={c} className="h-[200px] w-full rounded-3xl" />
              <Text variant="label" className="text-center">
                {i === 0 ? "Before" : "Now"} · {formatShortDate(c.date)}
              </Text>
            </View>
          ))}
        </Pressable>
      ) : null}

      <View className="gap-4">
        <Text variant="h3">Timeline</Text>
        {j.entries.length === 0 ? (
          <EmptyState icon={Camera} title="No check-ins yet" description="Add a photo and your weight to start tracking your change." />
        ) : (
          j.entries.map((c, i) => (
            <View key={c.id} className="flex-row gap-3">
              <View className="items-center">
                <View className="mt-1.5 size-3.5 rounded-full bg-pink" />
                {i < j.entries.length - 1 ? <View className="mt-1 w-0.5 flex-1 bg-line" /> : null}
              </View>
              <Card className="mb-1 flex-1 flex-row gap-3 p-3">
                {c.photoUri || c.photoPath ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="Open photo" onPress={() => setViewing(c)} className="active:opacity-80">
                    <CheckinPhoto checkin={c} className="h-[104px] w-[78px] rounded-2xl" />
                  </Pressable>
                ) : null}
                <View className="flex-1 gap-1">
                  <Text variant="caption" tone="muted">
                    {formatShortDate(c.date)}
                  </Text>
                  {c.kg != null ? (
                    <View className="flex-row items-baseline gap-2">
                      <Text variant="h3">{weight(c.kg)}</Text>
                      {c.delta ? (
                        <Text variant="label" tone={c.delta < 0 ? "default" : "accent"}>
                          {c.delta < 0 ? "▼" : "▲"} {weight(Math.abs(c.delta))}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}
                  {c.note ? (
                    <Text variant="bodySm" tone="muted" numberOfLines={3}>
                      {c.note}
                    </Text>
                  ) : null}
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Delete check-in" onPress={() => confirmDelete(c)} hitSlop={8} className="self-start p-1">
                  <Icon icon={Trash2} size={18} color="muted" />
                </Pressable>
              </Card>
            </View>
          ))
        )}
      </View>

      <PhotoViewer checkin={viewing} first={j.firstPhoto} onClose={() => setViewing(null)} />
    </Screen>
  );
}
