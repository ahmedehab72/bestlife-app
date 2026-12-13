import { useRouter, type Href } from "expo-router";
import {
  Bell,
  Sparkles,
  CircleHelp,
  Droplet,
  Dumbbell,
  LayoutGrid,
  LogOut,
  Settings,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react-native";
import { Modal, Pressable, View } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInLeft, SlideOutLeft } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";

import { Icon, Logo, Text } from "@/components/ui";
import { haptics } from "@/lib/haptics";
import { useSession } from "@/store/session";
import { useUser } from "@/store/user";

export const useDrawer = create<{ open: boolean; setOpen: (open: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

const ITEMS: { label: string; icon: LucideIcon; href: Href }[] = [
  { label: "AI Assistant", icon: Sparkles, href: "/chat" },
  { label: "Dashboard", icon: LayoutGrid, href: "/dashboard" },
  { label: "My Progress", icon: TrendingUp, href: "/progress" },
  { label: "Training", icon: Dumbbell, href: "/exercise" },
  { label: "Hydration", icon: Droplet, href: "/water" },
  { label: "Notification", icon: Bell, href: "/notifications" },
  { label: "App Settings", icon: Settings, href: "/settings" },
  { label: "Contact Support", icon: CircleHelp, href: "/help" },
];

/** Side menu opened from the Home header. */
export function AppDrawer() {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const open = useDrawer((s) => s.open);
  const setOpen = useDrawer((s) => s.setOpen);
  const name = useUser((s) => s.user?.name);
  const signOut = useSession((s) => s.signOut);

  const go = (href: Href) => {
    haptics.tap();
    setOpen(false);
    router.push(href);
  };

  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={() => setOpen(false)} statusBarTranslucent>
      <View className="flex-1 flex-row">
        <Animated.View
          entering={SlideInLeft.duration(220)}
          exiting={SlideOutLeft.duration(180)}
          style={{ paddingTop: top + 16, paddingBottom: bottom + 16 }}
          className="w-[78%] max-w-[320px] bg-forest px-6"
        >
          <View className="flex-row items-center justify-between">
            <Logo variant="light" size={48} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              onPress={() => setOpen(false)}
              className="size-11 items-center justify-center rounded-full bg-forest-soft active:opacity-70"
            >
              <Icon icon={X} size={20} color="surface" />
            </Pressable>
          </View>
          <Text variant="bodySm" className="mt-4 text-surface/70" numberOfLines={1}>
            {name ?? "Welcome"}
          </Text>

          <View className="mt-6 flex-1 gap-1">
            {ITEMS.map((item) => (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                onPress={() => go(item.href)}
                className="h-12 flex-row items-center gap-4 rounded-2xl px-3 active:bg-forest-soft"
              >
                <Icon icon={item.icon} size={22} color="pink" />
                <Text variant="body" className="text-surface">
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setOpen(false);
              signOut();
            }}
            className="h-12 flex-row items-center gap-4 rounded-2xl px-3 active:bg-forest-soft"
          >
            <Icon icon={LogOut} size={22} color="surface" />
            <Text variant="body" className="text-surface">
              Sign Out
            </Text>
          </Pressable>
        </Animated.View>
        <Animated.View entering={FadeIn} exiting={FadeOut} className="flex-1 bg-forest/50">
          <Pressable accessibilityLabel="Close menu" onPress={() => setOpen(false)} className="flex-1" />
        </Animated.View>
      </View>
    </Modal>
  );
}
