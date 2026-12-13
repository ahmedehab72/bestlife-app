import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Uniwind } from "uniwind";

import { ToastProvider } from "@/components/ui";

/** Every global provider lives here so `_layout.tsx` stays tiny. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // BestLife is light-mode only: never follow the device's dark mode.
    Uniwind.setTheme("light");
  }, []);

  return (
    <GestureHandlerRootView className="flex-1 bg-background">
      <SafeAreaProvider>
        <ToastProvider>
          {children}
          <StatusBar style="dark" />
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
