import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

import { cn } from "@/lib/cn";

import { Button } from "./button";
import { Icon } from "./icon";
import { Text } from "./text";

export type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
};

export function EmptyState({ icon, title, description, actionLabel, onAction, className }: EmptyStateProps) {
  return (
    <View className={cn("items-center gap-3 px-6 py-10", className)}>
      <View className="size-20 items-center justify-center rounded-full bg-pink-soft">
        <Icon icon={icon} size={32} color="pink" />
      </View>
      <Text variant="h2" className="text-center">
        {title}
      </Text>
      {description ? (
        <Text variant="body" tone="muted" className="text-center">
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} size="md" onPress={onAction} className="mt-2" /> : null}
    </View>
  );
}
