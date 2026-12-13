import { KeyboardAvoidingView, Platform, View } from "react-native";

import { Header, Screen, Text } from "@/components/ui";

type Props = {
  title: React.ReactNode;
  subtitle?: string;
  hideBack?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/** Common layout for the form screens: back button, serif title, subtitle, content. */
export function AuthShell({ title, subtitle, hideBack, footer, children }: Props) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      className="bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Screen footer={footer}>
        <Header hideBack={hideBack} />
        <View className="mb-8 mt-2 gap-2">
          <Text variant="h1">{title}</Text>
          {subtitle ? <Text tone="muted">{subtitle}</Text> : null}
        </View>
        <View className="gap-5">{children}</View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
