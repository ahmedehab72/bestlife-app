import { TriangleAlert } from "lucide-react-native";
import { View } from "react-native";

import { Button } from "./button";
import { Icon } from "./icon";
import { Text } from "./text";

export type ErrorStateProps = {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Full-area error message with a retry / go-back action. */
export function ErrorState({
  title = "Something went wrong",
  description = "Please try again. If it keeps happening, restart the app.",
  actionLabel = "Try again",
  onAction,
}: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background px-8">
      <View className="size-20 items-center justify-center rounded-full bg-danger-soft">
        <Icon icon={TriangleAlert} size={32} color="danger" />
      </View>
      <Text variant="h2" className="text-center">
        {title}
      </Text>
      <Text tone="muted" className="text-center">
        {description}
      </Text>
      {onAction ? <Button label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}
