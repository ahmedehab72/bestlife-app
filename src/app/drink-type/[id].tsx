import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, GlassWater, Lightbulb, Plus } from "lucide-react-native";
import { View } from "react-native";

import { drinkIcon } from "@/components/drink-icons";
import { Photo } from "@/components/photo";
import { Button, Card, EmptyState, Header, Icon, Screen, Text } from "@/components/ui";
import { useDrinkLookup } from "@/lib/catalog";

const CATEGORY_LABEL = { water: "Water", hot: "Hot drinks", cold: "Cold drinks", dairy: "Dairy", juice: "Juice & smoothies", energy: "Energy", other: "Other" } as const;

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <Card tone="water" className="min-w-[46%] flex-1 gap-0.5 p-4">
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="h2">
        {value}
        <Text variant="bodySm" tone="muted">
          {" "}
          {unit}
        </Text>
      </Text>
    </Card>
  );
}

/** About one drink: how well it hydrates, caffeine/calories/sugar, benefits and a tip. */
export default function DrinkTypeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const lookup = useDrinkLookup();
  const type = lookup(id);

  if (!type) {
    return (
      <Screen>
        <Header />
        <EmptyState icon={GlassWater} title="Drink not found" />
      </Screen>
    );
  }

  return (
    <Screen
      footer={<Button label={`Add ${type.name.toLowerCase()}`} icon={Plus} block onPress={() => router.replace({ pathname: "/add-drink", params: { type: type.id } })} />}
    >
      <Header />
      <View className="items-center gap-3 py-2">
        {type.image ? (
          <Photo name={type.image} className="h-[200px] w-full rounded-[28px] bg-line" />
        ) : (
          <View className="size-28 items-center justify-center rounded-full bg-water-soft">
            <Icon icon={drinkIcon(type.icon)} size={52} color="water" />
          </View>
        )}
        <View className="items-center gap-1">
          {type.category ? (
            <Text variant="caption" tone="accent">
              {CATEGORY_LABEL[type.category]}
            </Text>
          ) : null}
          <Text variant="h1" className="text-center">
            {type.name}
          </Text>
        </View>
        {type.description ? (
          <Text tone="muted" className="text-center">
            {type.description}
          </Text>
        ) : null}
      </View>

      <Text variant="h3" className="mb-3 mt-3">
        Per 100 ml
      </Text>
      <View className="flex-row flex-wrap gap-3">
        <Stat label="Hydration" value={`${Math.round(type.hydration * 100)}`} unit="%" />
        <Stat label="Caffeine" value={`${Math.round(type.caffeinePer100ml)}`} unit="mg" />
        <Stat label="Calories" value={`${Math.round(type.kcalPer100ml ?? 0)}`} unit="kcal" />
        <Stat label="Sugar" value={`${Math.round((type.sugarPer100ml ?? 0) * 10) / 10}`} unit="g" />
      </View>

      {type.benefits && type.benefits.length > 0 ? (
        <View className="mt-6 gap-3">
          <Text variant="h3">Good to know</Text>
          {type.benefits.map((b) => (
            <View key={b} className="flex-row items-center gap-3">
              <View className="size-7 items-center justify-center rounded-full bg-sage-soft">
                <Icon icon={Check} size={16} />
              </View>
              <Text className="flex-1">{b}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {type.tip ? (
        <View className="mt-6 flex-row gap-3 rounded-card bg-food-soft p-4">
          <Icon icon={Lightbulb} size={20} />
          <Text className="flex-1">{type.tip}</Text>
        </View>
      ) : null}
    </Screen>
  );
}
