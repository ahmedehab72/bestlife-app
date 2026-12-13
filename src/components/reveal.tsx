import Animated, { FadeInDown } from "react-native-reanimated";

/** Fades a section in and up; `index` staggers siblings. */
export function Reveal({ index = 0, children }: { index?: number; children: React.ReactNode }) {
  return <Animated.View entering={FadeInDown.delay(index * 70).duration(380)}>{children}</Animated.View>;
}
