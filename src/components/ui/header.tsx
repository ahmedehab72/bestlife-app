import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";

import { Icon } from "./icon";
import { Text } from "./text";

export type HeaderProps = {
  title?: string;
  /** Hides the back button (e.g. on root tabs). */
  hideBack?: boolean;
  onBack?: () => void;
  /** Element rendered at the end (action button, "Skip" link…). */
  right?: React.ReactNode;
  className?: string;
};

export function Header({ title, hideBack, onBack, right, className }: HeaderProps) {
  const router = useRouter();

  return (
    <View className={cn("h-14 flex-row items-center justify-between", className)}>
      <View className="w-11">
        {hideBack ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={onBack ?? (() => router.back())}
            className="size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
          >
            <Icon icon={ChevronLeft} size={22} />
          </Pressable>
        )}
      </View>
      {title ? (
        <Text variant="h3" numberOfLines={1} className="flex-1 text-center">
          {title}
        </Text>
      ) : (
        <View className="flex-1" />
      )}
      <View className="min-w-11 items-end">{right}</View>
    </View>
  );
}
