import { Trash2 } from "lucide-react-native";
import { useRef } from "react";
import { View } from "react-native";
import ReanimatedSwipeable, { type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";

import { Icon } from "@/components/ui";
import { haptics } from "@/lib/haptics";

/** Swipe a row left to delete it. */
export function SwipeRow({ onDelete, children }: { onDelete: () => void; children: React.ReactNode }) {
  const ref = useRef<SwipeableMethods>(null);

  return (
    <ReanimatedSwipeable
      ref={ref}
      friction={2}
      rightThreshold={48}
      overshootRight={false}
      onSwipeableOpen={(direction) => {
        if (direction === "left" || direction === "right") {
          haptics.tap();
          onDelete();
          ref.current?.close();
        }
      }}
      renderRightActions={() => (
        <View className="ml-2 w-20 items-center justify-center rounded-card bg-danger">
          <Icon icon={Trash2} size={22} color="surface" />
        </View>
      )}
    >
      {children}
    </ReanimatedSwipeable>
  );
}
