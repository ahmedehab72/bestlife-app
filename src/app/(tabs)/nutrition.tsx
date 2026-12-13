import { Screen, SegmentedControl, Text } from "@/components/ui";
import { FoodHome } from "@/features/food/food-home";
import { useNutritionSection } from "@/features/food/nutrition-section";
import { WaterHome } from "@/features/water/water-home";

/** One tab, two sections: a segmented control switches between Water and Food. */
export default function Nutrition() {
  const section = useNutritionSection((s) => s.section);
  const setSection = useNutritionSection((s) => s.setSection);

  return (
    <Screen className="gap-5 pb-32 pt-4">
      <Text variant="h1">Nutrition</Text>
      <SegmentedControl
        options={[
          { value: "water", label: "Water" },
          { value: "food", label: "Food" },
        ]}
        value={section}
        onChange={setSection}
      />
      {section === "water" ? <WaterHome /> : <FoodHome />}
    </Screen>
  );
}
