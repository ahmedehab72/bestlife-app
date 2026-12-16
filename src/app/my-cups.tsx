import { CupSoda } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { SwipeRow } from "@/components/swipe-row";
import { Button, EmptyState, Header, Input, ListRow, Screen, Text, useToast } from "@/components/ui";
import { usePrefs } from "@/store/prefs";

export default function MyCups() {
  const toast = useToast();
  const cups = usePrefs((s) => s.cups);
  const addCup = usePrefs((s) => s.addCup);
  const removeCup = usePrefs((s) => s.removeCup);

  const [name, setName] = useState("");
  const [ml, setMl] = useState("");
  const amount = Number(ml);
  const valid = name.trim().length > 0 && amount >= 50 && amount <= 3000;

  const add = () => {
    addCup(name.trim(), amount);
    toast.show({ message: `${name.trim()} saved to your cups` });
    setName("");
    setMl("");
  };

  return (
    <Screen className="gap-6">
      <Header title="My cups & bottles" />
      <View className="gap-3">
        <Input label="Name" placeholder="e.g. Gym bottle" value={name} onChangeText={setName} />
        <Input
          label="Size (ml)"
          placeholder="500"
          value={ml}
          keyboardType="number-pad"
          onChangeText={(t) => setMl(t.replace(/[^0-9]/g, "").slice(0, 4))}
        />
        <Button label="Save cup" block disabled={!valid} onPress={add} />
      </View>
      <View className="gap-3">
        <Text variant="h3">Saved</Text>
        {cups.length === 0 ? (
          <EmptyState icon={CupSoda} title="No cups saved" description="Add the sizes you drink from." className="py-4" />
        ) : (
          cups.map((c) => (
            <SwipeRow key={c.id} onDelete={() => {
              removeCup(c.id);
              toast.show({ message: `${c.name} removed` });
            }}>
              <ListRow icon={CupSoda} iconTone="water" title={c.name} value={`${c.ml} ml`} />
            </SwipeRow>
          ))
        )}
        {cups.length > 0 ? (
          <Text variant="bodySm" tone="muted">
            Swipe left to delete. The first three show up as Quick add on the Water screen.
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
