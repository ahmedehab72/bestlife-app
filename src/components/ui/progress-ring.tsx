import { useEffect } from "react";
import { View } from "react-native";
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { useColor, type ColorToken } from "@/lib/use-color";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type RingSpec = {
  /** 0 → 1 (values above 1 are clamped). */
  progress: number;
  color: ColorToken;
};

export type ProgressRingProps = {
  /** One ring, or several concentric rings (outermost first). */
  rings: RingSpec[];
  size?: number;
  strokeWidth?: number;
  gap?: number;
  children?: React.ReactNode;
};

export function ProgressRing({ rings, size = 120, strokeWidth = 12, gap = 6, children }: ProgressRingProps) {
  const track = useColor("line");

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        {rings.map((ring, i) => (
          <Ring
            key={i}
            ring={ring}
            track={track}
            size={size}
            strokeWidth={strokeWidth}
            radius={(size - strokeWidth) / 2 - i * (strokeWidth + gap)}
          />
        ))}
      </Svg>
      {children}
    </View>
  );
}

type RingProps = { ring: RingSpec; track: string; size: number; strokeWidth: number; radius: number };

function Ring({ ring, track, size, strokeWidth, radius }: RingProps) {
  const color = useColor(ring.color);
  const circumference = 2 * Math.PI * radius;
  const value = useSharedValue(0);

  useEffect(() => {
    value.value = withTiming(Math.min(Math.max(ring.progress, 0), 1), { duration: 800, easing: Easing.out(Easing.cubic) });
  }, [ring.progress, value]);

  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: circumference * (1 - value.value) }));
  const c = size / 2;

  return (
    <>
      <Circle cx={c} cy={c} r={radius} stroke={track} strokeWidth={strokeWidth} fill="none" />
      <AnimatedCircle
        cx={c}
        cy={c}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        animatedProps={animatedProps}
        fill="none"
      />
    </>
  );
}
