import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { cn } from "@/lib/cn";

export type ScreenProps = {
  children: React.ReactNode;
  /** Wraps content in a ScrollView. Default true. */
  scroll?: boolean;
  /** Pinned below the content (primary action buttons). */
  footer?: React.ReactNode;
  className?: string;
};

/** Standard screen wrapper: safe area + cream background + horizontal padding. */
export function Screen({ children, scroll = true, footer, className }: ScreenProps) {
  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top", "bottom"]}>
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerClassName={cn("px-5 pb-6", className)}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View className={cn("flex-1 px-5", className)}>{children}</View>
      )}
      {footer ? <View className="px-5 pb-2 pt-3">{footer}</View> : null}
    </SafeAreaView>
  );
}
