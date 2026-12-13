import { Droplet, Flame, Footprints, Leaf, Search, Utensils } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import {
  BottomSheet,
  Button,
  Card,
  Checkbox,
  Chip,
  EmptyState,
  Header,
  Input,
  ListRow,
  Logo,
  NumPad,
  OTPInput,
  ProgressBar,
  ProgressRing,
  QuickAddTile,
  Radio,
  Screen,
  SegmentedControl,
  SelectionCard,
  StatTile,
  Text,
  Toggle,
  WheelPicker,
  useToast,
} from "@/components/ui";

const AGES = Array.from({ length: 80 }, (_, i) => i + 13);
const RANGES = [
  { value: "today", label: "Today" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
] as const;

/** Dev-only gallery to review every design-system component in one place. */
export default function ComponentsGallery() {
  const toast = useToast();
  const [range, setRange] = useState<(typeof RANGES)[number]["value"]>("today");
  const [chip, setChip] = useState(true);
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState(true);
  const [toggle, setToggle] = useState(true);
  const [selected, setSelected] = useState("lose");
  const [age, setAge] = useState(25);
  const [code, setCode] = useState("42");
  const [sheet, setSheet] = useState(false);
  const [glass, setGlass] = useState(250);

  return (
    <Screen className="gap-8 pt-2">
      <Header title="Components" />

      <Section title="Brand">
        <View className="flex-row items-center gap-4">
          <Logo size={72} />
          <Text variant="display">
            Best<Text variant="display" className="font-display-italic text-pink">Life</Text>
          </Text>
        </View>
      </Section>

      <Section title="Typography">
        <Text variant="h1">Stay calm, but make it strong.</Text>
        <Text variant="h2">Heading two</Text>
        <Text variant="h3">Heading three</Text>
        <Text variant="body">Body — Log every sip, meal and workout in one place.</Text>
        <Text variant="bodySm" tone="muted">Body small, muted</Text>
        <Text variant="caption" tone="muted">Caption label</Text>
      </Section>

      <Section title="Buttons">
        <Button label="Get started" block onPress={() => toast.show({ message: "Pressed!" })} />
        <Button label="Dark button" variant="dark" block />
        <Button label="Secondary" variant="secondary" block />
        <Button label="Soft with icon" variant="soft" icon={Leaf} block />
        <Button label="Loading" loading block />
        <Button label="Disabled" disabled block />
        <View className="flex-row gap-2">
          <Button label="Small" size="sm" />
          <Button label="Ghost" size="sm" variant="ghost" />
        </View>
      </Section>

      <Section title="Inputs">
        <Input label="Search" icon={Search} placeholder="Search foods" />
        <Input label="Email" placeholder="you@bestlife.app" error="Enter a valid email" />
      </Section>

      <Section title="Chips, segmented, controls">
        <View className="flex-row gap-2">
          <Chip label="Yoga" selected={chip} onPress={() => setChip((v) => !v)} />
          <Chip label="Cardio" />
          <Chip label="Gym" />
        </View>
        <SegmentedControl options={RANGES} value={range} onChange={setRange} />
        <Checkbox checked={checked} onChange={setChecked} label="I agree to the Terms and Privacy Policy" />
        <Radio checked={radio} onChange={setRadio} label="Recommended goal" />
        <Toggle checked={toggle} onChange={setToggle} label="Smart reminders" />
      </Section>

      <Section title="Selection cards">
        <SelectionCard
          title="Lose weight"
          description="Burn more than you eat"
          icon={Flame}
          selected={selected === "lose"}
          onPress={() => setSelected("lose")}
        />
        <SelectionCard
          title="Stay healthy"
          description="Keep a balanced routine"
          icon={Leaf}
          selected={selected === "stay"}
          onPress={() => setSelected("stay")}
        />
      </Section>

      <Section title="Progress">
        <View className="flex-row items-center gap-6">
          <ProgressRing
            size={140}
            strokeWidth={12}
            rings={[
              { progress: 0.7, color: "pink" },
              { progress: 0.55, color: "water" },
              { progress: 0.4, color: "food" },
            ]}
          >
            <Text variant="h2">1,240</Text>
            <Text variant="caption" tone="muted">kcal</Text>
          </ProgressRing>
          <View className="flex-1 gap-3">
            <ProgressBar progress={0.7} />
            <ProgressBar progress={0.55} color="water" />
            <ProgressBar progress={0.4} color="food" />
          </View>
        </View>
        <View className="flex-row gap-3">
          <StatTile className="flex-1" label="Water" value="1,650" unit="ml" icon={Droplet} tone="water" progress={0.69} />
          <StatTile className="flex-1" label="Steps" value="6,420" icon={Footprints} tone="sage" progress={0.64} />
        </View>
      </Section>

      <Section title="Quick add + list rows">
        <View className="flex-row gap-2">
          {[150, 250, 500].map((ml) => (
            <QuickAddTile key={ml} label={`${ml} ml`} caption={ml === 150 ? "Cup" : ml === 250 ? "Glass" : "Bottle"} icon={Droplet} selected={glass === ml} onPress={() => setGlass(ml)} />
          ))}
        </View>
        <Card>
          <ListRow icon={Droplet} iconTone="water" title="Water" subtitle="07:10 · Morning glass" value="300 ml" />
          <ListRow icon={Utensils} iconTone="food" title="Breakfast" subtitle="08:30 · Oats & banana" value="320 kcal" onPress={() => {}} />
        </Card>
        <Card tone="dark" className="gap-2">
          <Text variant="caption" tone="inverse" className="opacity-70">Up next</Text>
          <Text variant="h2" tone="inverse">Full body stretch</Text>
          <Button label="Start" size="sm" className="self-start" />
        </Card>
      </Section>

      <Section title="NumPad + OTP">
        <OTPInput value={code} />
        <NumPad hideDecimal onDigit={(d) => setCode((c) => (c.length < 4 ? c + d : c))} onBackspace={() => setCode((c) => c.slice(0, -1))} />
      </Section>

      <Section title="Wheel picker">
        <WheelPicker values={AGES} value={age} onChange={setAge} suffix="years" />
      </Section>

      <Section title="Sheet, toast, empty state">
        <View className="flex-row gap-2">
          <Button label="Open sheet" size="md" variant="secondary" onPress={() => setSheet(true)} />
          <Button
            label="Toast"
            size="md"
            variant="dark"
            onPress={() => toast.show({ message: "250 ml added", actionLabel: "Undo" })}
          />
        </View>
        <EmptyState icon={Leaf} title="Nothing logged yet" description="Add your first drink or meal to start the day." actionLabel="Add now" onAction={() => {}} />
      </Section>

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Add a drink">
        <Text variant="body" tone="muted" className="mb-4">Bottom sheet content goes here.</Text>
        <Button label="Done" block onPress={() => setSheet(false)} />
      </BottomSheet>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <Text variant="caption" tone="muted">
        {title}
      </Text>
      {children}
    </View>
  );
}
