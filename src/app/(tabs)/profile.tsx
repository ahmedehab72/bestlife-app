import Constants from "expo-constants";
import { useRouter, type Href } from "expo-router";
import {
  Bell,
  BellRing,
  CalendarDays,
  CircleHelp,
  Droplet,
  Dumbbell,
  Flame,
  KeyRound,
  LayoutGrid,
  LogOut,
  Pencil,
  Settings,
  Target,
  Trash2,
  type LucideIcon,
} from "lucide-react-native";
import { Fragment } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Card, EmptyState, Icon, ListRow, Text, useToast } from "@/components/ui";
import { useConfirmDeleteAccount } from "@/features/auth/delete-account";
import { Avatar } from "@/features/profile/avatar";
import { useSession } from "@/store/session";
import { useUnits } from "@/store/settings";
import { useUser } from "@/store/user";

type Row = { title: string; icon: LucideIcon; tone: "pink" | "water" | "food" | "sage"; href: Href };

/** Everything that used to live in the side menu, grouped. Tabs and the chat button aren't repeated here. */
const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: "My plan",
    rows: [
      { title: "Dashboard", icon: LayoutGrid, tone: "sage", href: "/dashboard" },
      { title: "Gym plan", icon: Dumbbell, tone: "pink", href: "/training" },
      { title: "My Planner", icon: CalendarDays, tone: "food", href: "/planner" },
      { title: "Goals", icon: Target, tone: "sage", href: "/goals" },
      { title: "Hydration", icon: Droplet, tone: "water", href: "/water" },
      { title: "Streak", icon: Flame, tone: "pink", href: "/streak" },
    ],
  },
  {
    title: "Preferences",
    rows: [
      { title: "Reminders", icon: BellRing, tone: "water", href: "/reminders" },
      { title: "Notifications", icon: Bell, tone: "food", href: "/notifications" },
      { title: "Settings", icon: Settings, tone: "sage", href: "/settings" },
      { title: "Change password", icon: KeyRound, tone: "pink", href: "/change-password" },
    ],
  },
  {
    title: "Support",
    rows: [{ title: "Help & support", icon: CircleHelp, tone: "pink", href: "/help" }],
  },
];

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center gap-0.5">
      <Text variant="h3">{value}</Text>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  );
}

export default function Profile() {
  const router = useRouter();
  const toast = useToast();
  const user = useUser((s) => s.user);
  const signOut = useSession((s) => s.signOut);
  const confirmDelete = useConfirmDeleteAccount();
  const { weight } = useUnits();

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background" edges={["top"]}>
      <ScrollView contentContainerClassName="gap-6 px-5 pb-36 pt-2" showsVerticalScrollIndicator={false}>
        <Text variant="h1">Profile</Text>

        {user ? (
          <Card className="gap-4">
            <View className="flex-row items-center gap-4">
              <Avatar name={user.name} letter="h1" className="size-16" />
              <View className="flex-1">
                <Text variant="h2" numberOfLines={1}>
                  {user.name}
                </Text>
                <Text tone="muted">Basic Member</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit profile"
                onPress={() => router.push("/edit-profile")}
                className="size-11 items-center justify-center rounded-full border border-line bg-background active:opacity-70"
              >
                <Icon icon={Pencil} size={20} />
              </Pressable>
            </View>
            <View className="h-px bg-line" />
            <View className="flex-row">
              <Fact label="Weight" value={weight(user.weightKg)} />
              <Fact label="Height" value={`${user.heightCm} cm`} />
              <Fact label="Age" value={String(user.age)} />
            </View>
          </Card>
        ) : (
          <EmptyState icon={Target} title="No profile yet" description="Finish onboarding to see your details." />
        )}

        {GROUPS.map((group) => (
          <View key={group.title} className="gap-2">
            <Text variant="caption" tone="muted">
              {group.title}
            </Text>
            <Card className="px-4 py-1">
              {group.rows.map((row, i) => (
                <Fragment key={row.title}>
                  {i > 0 ? <View className="ml-14 h-px bg-line" /> : null}
                  <ListRow icon={row.icon} iconTone={row.tone} title={row.title} onPress={() => router.push(row.href)} />
                </Fragment>
              ))}
            </Card>
          </View>
        ))}

        <View className="gap-2">
          <Button label="Log out" icon={LogOut} variant="secondary" block onPress={() => {
              void signOut();
              toast.show({ message: "Logged out" });
            }} />
          <Button label="Delete account" icon={Trash2} variant="ghost" block onPress={confirmDelete} />
        </View>
        <Text variant="bodySm" tone="muted" className="text-center">
          BestLife {Constants.expoConfig?.version ?? ""}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
