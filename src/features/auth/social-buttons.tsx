import { Pressable, View } from "react-native";

import { Text, useToast } from "@/components/ui";
import { haptics } from "@/lib/haptics";

/** Google / Facebook buttons — visual only in the MVP (see docs/plan/00). */
export function SocialButtons() {
  const toast = useToast();
  const items = [
    { label: "Google", mark: "G" },
    { label: "Facebook", mark: "f" },
  ];

  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-3">
        <View className="h-px flex-1 bg-line" />
        <Text variant="bodySm" tone="muted">
          or continue with
        </Text>
        <View className="h-px flex-1 bg-line" />
      </View>
      <View className="flex-row gap-3">
        {items.map((i) => (
          <Pressable
            key={i.label}
            accessibilityRole="button"
            accessibilityLabel={`Continue with ${i.label}`}
            onPress={() => {
              haptics.tap();
              toast.show({ message: `${i.label} sign-in is coming soon` });
            }}
            className="h-14 flex-1 flex-row items-center justify-center gap-2 rounded-full border border-line bg-surface active:opacity-70"
          >
            <Text variant="h3">{i.mark}</Text>
            <Text variant="label">{i.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
