import { Eye, EyeOff, Lock } from "lucide-react-native";
import { useState } from "react";
import { Pressable } from "react-native";

import { Icon, Input, type InputProps } from "@/components/ui";

/** Password field with a show/hide toggle. */
export function PasswordInput(props: InputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      icon={Lock}
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      secureTextEntry={!visible}
      trailing={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? "Hide password" : "Show password"}
          hitSlop={12}
          onPress={() => setVisible((v) => !v)}
        >
          <Icon icon={visible ? EyeOff : Eye} size={20} color="muted" />
        </Pressable>
      }
    />
  );
}
