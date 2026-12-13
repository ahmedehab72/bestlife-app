import type { Tabs } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import { Dumbbell, House, TrendingUp, User, Utensils } from "lucide-react-native";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, Text } from "@/components/ui";
import { haptics } from "@/lib/haptics";

const TABS: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: "Home", icon: House },
  "meal-plans": { label: "Meal Plans", icon: Utensils },
  exercise: { label: "Exercise", icon: Dumbbell },
  progress: { label: "Progress", icon: TrendingUp },
  profile: { label: "Profile", icon: User },
};

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

/** Forest-green floating bar: icon over label, hot-pink for the active tab (Home · Meal Plans · Exercise · Profile). */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{ paddingBottom: Math.max(bottom, 12) }}
      className="absolute inset-x-0 bottom-0 px-4"
    >
      <View className="h-[72px] flex-row items-center rounded-[28px] bg-forest px-2">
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
              className="h-full flex-1 items-center justify-center gap-1"
            >
              <Icon icon={tab.icon} size={24} color={focused ? "pink" : "surface"} />
              <Text variant="caption" className={focused ? "normal-case tracking-normal text-pink-soft" : "normal-case tracking-normal text-surface/70"}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
