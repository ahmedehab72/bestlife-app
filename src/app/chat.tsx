import { useRouter } from "expo-router";
import { SendHorizontal } from "lucide-react-native";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from "react-native";

import { Chip, Header, Icon, Text } from "@/components/ui";
import { getBotReply, type Suggestion } from "@/features/chat/mock-bot";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import { SafeAreaView } from "react-native-safe-area-context";

type Message = { id: number; from: "user" | "bot"; text: string; suggestions?: Suggestion[] };

const STARTERS = ["I want to lose weight", "I feel tired today", "Build muscle", "Drink more water"];

/** Chat assistant (UI only for now): suggests things to do based on what you write. */
export default function Chat() {
  const router = useRouter();
  const scroll = useRef<ScrollViewInstance>(null);
  const nextId = useRef(2);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, from: "bot", text: "Hi! Tell me how you feel or what you want to achieve, and I'll suggest what to do next." },
  ]);

  const send = (raw: string) => {
    const value = raw.trim();
    if (!value) return;
    haptics.tap();
    const reply = getBotReply(value);
    setMessages((m) => [
      ...m,
      { id: nextId.current++, from: "user", text: value },
      { id: nextId.current++, from: "bot", text: reply.text, suggestions: reply.suggestions },
    ]);
    setText("");
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="px-5">
        <Header title="AI Assistant" />
      </View>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          ref={scroll}
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
          contentContainerClassName="gap-3 px-5 pb-4 pt-2"
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((m) => (
            <View key={m.id} className={cn("max-w-[85%] gap-2", m.from === "user" ? "self-end" : "self-start")}>
              <View className={cn("rounded-3xl px-4 py-3", m.from === "user" ? "rounded-br-lg bg-forest" : "rounded-bl-lg border border-line bg-surface")}>
                <Text className={m.from === "user" ? "text-surface" : undefined}>{m.text}</Text>
              </View>
              {m.suggestions ? (
                <View className="flex-row flex-wrap gap-2">
                  {m.suggestions.map((s) => (
                    <Chip key={s.label} label={s.label} onPress={() => router.push(s.href)} />
                  ))}
                </View>
              ) : null}
            </View>
          ))}
          {messages.length === 1 ? (
            <View className="mt-2 flex-row flex-wrap gap-2">
              {STARTERS.map((s) => (
                <Chip key={s} label={s} onPress={() => send(s)} />
              ))}
            </View>
          ) : null}
        </ScrollView>

        <View className="flex-row items-center gap-2 px-5 pb-2 pt-2">
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message"
            placeholderTextColor="#5c6b60"
            onSubmitEditing={() => send(text)}
            returnKeyType="send"
            className="h-12 flex-1 rounded-full border border-line bg-surface px-5 text-base text-forest"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            onPress={() => send(text)}
            disabled={!text.trim()}
            className={cn("size-12 items-center justify-center rounded-full bg-pink active:opacity-80", !text.trim() && "opacity-40")}
          >
            <Icon icon={SendHorizontal} size={20} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
