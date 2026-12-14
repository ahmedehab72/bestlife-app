import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "./text";

export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  avoidKeyboard?: boolean;
  children: React.ReactNode;
};

export function BottomSheet({ visible, onClose, title, avoidKeyboard = false, children }: BottomSheetProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        enabled={avoidKeyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end"
      >
        <Animated.View entering={FadeIn} exiting={FadeOut} className="absolute inset-0 bg-forest/50">
          <Pressable accessibilityLabel="Close" onPress={onClose} className="flex-1" />
        </Animated.View>
        <Animated.View
          entering={SlideInDown.springify().damping(20)}
          exiting={SlideOutDown}
          style={{ paddingBottom: bottom + 16 }}
          className="rounded-t-[32px] bg-background px-5 pt-3"
        >
          <View className="mb-4 h-1 w-10 self-center rounded-full bg-line" />
          {title ? (
            <Text variant="h2" className="mb-4">
              {title}
            </Text>
          ) : null}
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
