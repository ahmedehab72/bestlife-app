import type { Tabs } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import { BarChart3, Dumbbell, House, User, Utensils } from "lucide-react-native";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, Text } from "@/components/ui";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";

const TABS: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: "Today", icon: House },
  train: { label: "Train", icon: Dumbbell },
  nutrition: { label: "Nutrition", icon: Utensils },
  progress: { label: "Progress", icon: BarChart3 },
  profile: { label: "Profile", icon: User },
};

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

/** Custom floating tab bar: forest green pill, hot-pink active tab. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{ paddingBottom: Math.max(bottom, 12) }}
      className="absolute inset-x-0 bottom-0 px-4"
    >
      <View className="h-[68px] flex-row items-center rounded-full bg-forest px-2">
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;

          const onPress = () => {
            const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              haptics.select();
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              onPress={onPress}
              className="flex-1 items-center justify-center"
            >
              <View
                className={cn(
                  "h-12 items-center justify-center rounded-full",
                  focused ? "flex-row gap-1.5 bg-pink px-4" : "w-12",
                )}
              >
                <Icon icon={tab.icon} size={22} color={focused ? "forest" : "surface"} />
                {focused ? <Text variant="label">{tab.label}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
