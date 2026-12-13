import { Header, Screen } from "@/components/ui";
import { WaterHome } from "@/features/water/water-home";

export default function Water() {
  return (
    <Screen className="gap-5">
      <Header title="Hydration" />
      <WaterHome />
    </Screen>
  );
}
