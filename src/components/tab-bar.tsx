import type { Tabs } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import { CalendarDays, Dumbbell, House, Utensils } from "lucide-react-native";
import { Fragment, type ComponentProps } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Svg, { Path } from "react-native-svg";

import { useColor } from "@/lib/use-color";
import { Icon, Text } from "@/components/ui";
import { WaterNavButton } from "@/features/water/quick-water";
import { haptics } from "@/lib/haptics";

const TABS: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: "Home", icon: House },
  "meal-plans": { label: "My meals", icon: Utensils },
  exercise: { label: "Exercise", icon: Dumbbell },
  calendar: { label: "Schedule", icon: CalendarDays },
};

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

/** Forest-green floating bar: icon over label, hot-pink for the active tab (Home · My meals · Exercise · Schedule). */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const forest = useColor("forest");
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{ paddingBottom: Math.max(bottom, 12) }}
      className="absolute inset-x-0 bottom-0 px-4"
    >
      <View pointerEvents="box-none" style={{ height: 108 }} className="flex-row items-end px-2">
        <View pointerEvents="none" className="absolute inset-x-0 bottom-0 h-[72px] flex-row">
          <View className="flex-1 rounded-l-[28px] bg-forest" />
          <Svg width={88} height={72} viewBox="0 0 88 72">
            <Path fill={forest} d="M0 0 C11 0 8 11 15 21 C29 42 59 42 73 21 C80 11 77 0 88 0 V72 H0 Z" />
          </Svg>
          <View className="flex-1 rounded-r-[28px] bg-forest" />
        </View>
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
            <Fragment key={route.key}>
              {/* The water button sits in the middle of the bar, between My meals and Exercise. */}
              {route.name === "exercise" ? <WaterNavButton /> : null}
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={tab.label}
                onPress={onPress}
                className="h-[72px] flex-1 items-center justify-center gap-1"
              >
                <Icon icon={tab.icon} size={24} color={focused ? "pink" : "surface"} />
                <Text variant="caption" className={focused ? "normal-case tracking-normal text-pink-soft" : "normal-case tracking-normal text-surface/70"}>
                  {tab.label}
                </Text>
              </Pressable>
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}
