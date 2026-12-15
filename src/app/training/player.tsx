import { useKeepAwake } from "expo-keep-awake";
import { Redirect, useRouter } from "expo-router";
import { Check, ChevronLeft, ChevronRight, Flag, Plus, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Icon, ProgressBar, Text, useToast } from "@/components/ui";
import { MoveMedia } from "@/features/moves/move-media";
import { Stepper } from "@/features/train/stepper";
import { useMove } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { goHome } from "@/lib/go-home";
import { haptics } from "@/lib/haptics";
import { setsDone, usesWeight, weightStep } from "@/lib/training";
import { kgToUnit, unitToKg } from "@/lib/units";
import { useUnits } from "@/store/settings";
import { useTraining } from "@/store/training";
import type { SetLog } from "@/types";

const clock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

/** Guided gym workout: numbers are filled in already, so logging a set is one tap when it went as planned. */
export default function TrainingPlayer() {
  useKeepAwake();
  const router = useRouter();
  const toast = useToast();
  const active = useTraining((s) => s.active);
  const logs = useTraining((s) => s.logs);
  const setActive = useTraining((s) => s.setActive);
  const updateSet = useTraining((s) => s.updateSet);
  const addSet = useTraining((s) => s.addSet);
  const discard = useTraining((s) => s.discard);
  const finish = useTraining((s) => s.finish);
  const { weightUnit, weight } = useUnits();
  const [now, setNow] = useState(() => Date.now());
  const [leaving, setLeaving] = useState(false);

  const move = active?.moves[active.index];
  const lib = useMove(move?.moveId);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const restUntil = active?.restUntil ?? null;
  const restOver = restUntil !== null && restUntil <= now;
  useEffect(() => {
    if (!restOver) return;
    haptics.success();
    setActive({ restUntil: null });
  }, [restOver, setActive]);

  if (!active || !move) return leaving ? null : <Redirect href="/training" />;

  const weighted = usesWeight(lib?.equipment);
  const step = weightUnit === "lb" ? 5 : weightStep(lib?.equipment);
  const current = move.log.findIndex((s) => !s.done);
  const total = active.moves.reduce((n, m) => n + m.log.length, 0);
  const done = setsDone(active.moves);
  const isFirst = active.index === 0;
  const isLast = active.index === active.moves.length - 1;
  const previous = logs.map((l) => l.moves.find((m) => m.moveId === move.moveId)).find((m) => !!m);
  const setText = (s: SetLog) => `${s.kg ? `${weight(s.kg)} × ` : ""}${s.reps}${move.unit === "sec" ? " s" : ""}`;

  const go = (index: number) => {
    haptics.tap();
    setActive({ index });
  };

  const completeSet = () => {
    const s = move.log[current];
    if (!s.reps) {
      toast.show({ message: move.unit === "sec" ? "Enter the seconds" : "Enter your reps" });
      return;
    }
    if (weighted && !s.kg) {
      toast.show({ message: "Enter the weight you used" });
      return;
    }
    haptics.success();
    updateSet(active.index, current, { done: true });
    setActive({
      restUntil: done + 1 >= total ? null : Date.now() + move.rest * 1000,
      // After the last set of an exercise, show the next one while resting.
      index: current === move.log.length - 1 && !isLast ? active.index + 1 : active.index,
    });
  };

  const save = () => {
    setLeaving(true);
    const id = finish();
    if (id) router.replace({ pathname: "/training/summary/[id]", params: { id } });
    else goHome();
  };
  const askFinish = () => {
    if (done >= total) {
      save();
      return;
    }
    Alert.alert("Finish now?", done ? `${done} of ${total} sets are done. We'll save those.` : "No sets are done yet, so nothing will be saved.", [
      { text: "Keep going", style: "cancel" },
      { text: "Finish", onPress: save },
    ]);
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace("/"));
  const leave = () =>
    Alert.alert("Leave the workout?", "It stays open, so you can continue from Home.", [
      { text: "Stay", style: "cancel" },
      { text: "Leave", onPress: back },
      {
        text: "Delete it",
        style: "destructive",
        onPress: () => {
          setLeaving(true);
          discard();
          back();
        },
      },
    ]);

  const round = "size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F4EEDC" }} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View className="gap-3 px-5 pb-3">
          <View className="h-14 flex-row items-center justify-between">
            <Pressable accessibilityRole="button" accessibilityLabel="Leave workout" onPress={leave} className={round}>
              <Icon icon={X} size={20} />
            </Pressable>
            <View className="items-center">
              <Text variant="label">{active.title}</Text>
              <Text variant="bodySm" tone="muted">
                {clock(Math.max(0, Math.floor((now - active.startedAt) / 1000)))}
              </Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Finish workout" onPress={askFinish} className={round}>
              <Icon icon={Flag} size={18} />
            </Pressable>
          </View>
          <ProgressBar progress={total ? done / total : 0} />
        </View>

        <ScrollView contentContainerClassName="gap-4 px-5 pb-6" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {lib ? (
            <Pressable accessibilityRole="button" accessibilityLabel="How to do it" onPress={() => router.push({ pathname: "/move/[id]", params: { id: move.moveId } })}>
              <MoveMedia key={move.moveId} animate move={lib} className="h-[210px] w-full rounded-[28px]" />
            </Pressable>
          ) : null}

          <View className="flex-row items-center gap-3">
            <Pressable accessibilityRole="button" accessibilityLabel="Previous exercise" disabled={isFirst} onPress={() => go(active.index - 1)} className={cn(round, isFirst && "opacity-30")}>
              <Icon icon={ChevronLeft} size={20} />
            </Pressable>
            <View className="flex-1 items-center">
              <Text variant="bodySm" tone="accent" className="text-center">
                {active.index + 1} of {active.moves.length} · {move.focus}
              </Text>
              <Text variant="h2" className="text-center">
                {move.name}
              </Text>
              {previous || weighted ? (
                <Text variant="bodySm" tone="muted" className="text-center">
                  {previous ? `Last time: ${previous.log.map(setText).join(", ")}` : "First time: stop with about 2 reps still in you"}
                </Text>
              ) : null}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Next exercise" disabled={isLast} onPress={() => go(active.index + 1)} className={cn(round, isLast && "opacity-30")}>
              <Icon icon={ChevronRight} size={20} />
            </Pressable>
          </View>

          <View className="gap-2">
            {move.log.map((s, i) =>
              i === current ? (
                <View key={`${move.moveId}-${i}`} className="gap-3 rounded-card border-[1.5px] border-forest bg-surface p-4">
                  <Text variant="h3">Set {i + 1}</Text>
                  <View className="flex-row gap-3">
                    {weighted ? (
                      <Stepper
                        label={weightUnit}
                        step={step}
                        value={kgToUnit(s.kg, weightUnit)}
                        onChange={(v) => updateSet(active.index, i, { kg: Math.round(unitToKg(v, weightUnit) * 100) / 100 })}
                      />
                    ) : null}
                    <Stepper
                      label={move.unit === "sec" ? "seconds" : "reps"}
                      step={move.unit === "sec" ? 5 : 1}
                      value={s.reps}
                      onChange={(v) => updateSet(active.index, i, { reps: Math.round(v) })}
                    />
                  </View>
                  {/dumbbell/i.test(lib?.equipment ?? "") ? (
                    <Text variant="bodySm" tone="muted" className="text-center">
                      Weight of one dumbbell
                    </Text>
                  ) : null}
                  <Button label="Done" icon={Check} size="md" block onPress={completeSet} />
                </View>
              ) : (
                <Pressable
                  key={`${move.moveId}-${i}`}
                  disabled={!s.done}
                  accessibilityRole="button"
                  accessibilityLabel={s.done ? `Edit set ${i + 1}` : `Set ${i + 1}`}
                  onPress={() => {
                    haptics.tap();
                    updateSet(active.index, i, { done: false });
                  }}
                  className={cn("h-14 flex-row items-center justify-between rounded-card px-4", s.done ? "bg-sage-soft active:opacity-70" : "border border-line bg-surface")}
                >
                  <Text variant="label">Set {i + 1}</Text>
                  <View className="flex-row items-center gap-2">
                    <Text variant="label" tone={s.done ? "default" : "muted"}>
                      {setText(s)}
                    </Text>
                    {s.done ? <Icon icon={Check} size={18} /> : null}
                  </View>
                </Pressable>
              ),
            )}
            <Button label="Add a set" icon={Plus} variant="ghost" size="sm" onPress={() => addSet(active.index)} />
          </View>
        </ScrollView>

        {restUntil !== null && !restOver ? (
          <View className="mx-5 mb-2 flex-row items-center gap-3 rounded-card bg-forest p-4">
            <View className="flex-1">
              <Text variant="bodySm" className="text-surface/80">
                Rest
              </Text>
              <Text variant="h1" tone="inverse">
                {clock(Math.ceil((restUntil - now) / 1000))}
              </Text>
            </View>
            <Button label="+15 s" variant="soft" size="sm" onPress={() => setActive({ restUntil: restUntil + 15_000 })} />
            <Button label="Skip" size="sm" onPress={() => setActive({ restUntil: null })} />
          </View>
        ) : done >= total ? (
          <View className="px-5 pb-2">
            <Button label="Finish workout" icon={Flag} block onPress={save} />
          </View>
        ) : current === -1 && !isLast ? (
          <View className="px-5 pb-2">
            <Button label="Next exercise" icon={ChevronRight} variant="dark" block onPress={() => go(active.index + 1)} />
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
