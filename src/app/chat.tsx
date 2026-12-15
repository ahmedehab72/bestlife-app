import { useRouter } from "expo-router";
import { SendHorizontal } from "lucide-react-native";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
  type ScrollViewInstance,
} from "react-native";

import { Chip, Header, Icon, Text } from "@/components/ui";
import { streamAssistant } from "@/features/chat/assistant";
import type { Suggestion } from "@/features/chat/mock-bot";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import { SafeAreaView } from "react-native-safe-area-context";

type Message = {
  id: number;
  from: "user" | "bot";
  text: string;
  suggestions?: Suggestion[];
};

const STARTERS = [
  "I want to lose weight",
  "I feel tired today",
  "Build muscle",
  "Drink more water",
];
/** Always-available shortcuts above the input; they use the assistant's knowledge of today's numbers. */
const QUICK_REPLIES = [
  "What's left for today?",
  "Plan my workout",
  "What should I eat?",
  "Am I drinking enough?",
];

/** Chat assistant (UI only for now): suggests things to do based on what you write. */
export default function Chat() {
  const router = useRouter();
  const scroll = useRef<ScrollViewInstance>(null);
  const nextId = useRef(2);
  const [text, setText] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      from: "bot",
      text: "Hi! Tell me how you feel or what you want to achieve, and I'll suggest what to do next.",
    },
  ]);

  const send = async (raw: string) => {
    const value = raw.trim();
    if (!value || typing) return;
    haptics.tap();
    setMessages((m) => [
      ...m,
      { id: nextId.current++, from: "user", text: value },
    ]);
    setText("");
    setTyping(true);
    const botId = nextId.current++;
    setMessages((m) => [...m, { id: botId, from: "bot", text: "" }]);
    const reply = await streamAssistant(value, (chunk) =>
      setMessages((m) =>
        m.map((x) => (x.id === botId ? { ...x, text: x.text + chunk } : x)),
      ),
    );
    // An empty final text means the stream broke midway: keep what already arrived.
    setMessages((m) =>
      m.map((x) =>
        x.id === botId
          ? { ...x, text: reply.text || x.text, suggestions: reply.suggestions }
          : x,
      ),
    );
    setTyping(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      className="bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <SafeAreaView
        style={{ flex: 1 }}
        edges={["top", "bottom", "left", "right"]}
      >
        <View className="px-5">
          <Header title="AI Assistant" />
        </View>
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          onContentSizeChange={() =>
            scroll.current?.scrollToEnd({ animated: true })
          }
          contentContainerClassName="gap-3 px-5 pb-4 pt-2"
          keyboardShouldPersistTaps="handled"
        >
          {messages
            .filter((m) => m.text)
            .map((m) => (
              <View
                key={m.id}
                className={cn(
                  "max-w-[85%] gap-2",
                  m.from === "user" ? "self-end" : "self-start",
                )}
              >
                <View
                  className={cn(
                    "rounded-3xl px-4 py-3",
                    m.from === "user"
                      ? "rounded-br-lg bg-forest"
                      : "rounded-bl-lg border border-line bg-surface",
                  )}
                >
                  <Text
                    className={m.from === "user" ? "text-surface" : undefined}
                  >
                    {m.text}
                  </Text>
                </View>
                {m.suggestions ? (
                  <View className="flex-row flex-wrap gap-2">
                    {m.suggestions.map((s) => (
                      <Chip
                        key={s.label}
                        label={s.label}
                        onPress={() => router.push(s.href)}
                      />
                    ))}
                  </View>
                ) : null}
              </View>
            ))}
          {typing && !messages[messages.length - 1]?.text ? (
            <View className="self-start rounded-3xl rounded-bl-lg border border-line bg-surface px-4 py-3">
              <Text tone="muted">Typing…</Text>
            </View>
          ) : null}
          {messages.length === 1 ? (
            <View className="mt-2 flex-row flex-wrap gap-2">
              {STARTERS.map((s) => (
                <Chip key={s} label={s} onPress={() => send(s)} />
              ))}
            </View>
          ) : null}
        </ScrollView>

        {messages.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0 }}
            contentContainerClassName="gap-2 px-5 pb-2 pt-2"
          >
            {QUICK_REPLIES.map((q) => (
              <Chip
                key={q}
                label={q}
                disabled={typing}
                onPress={() => send(q)}
              />
            ))}
          </ScrollView>
        ) : null}
        <View className="flex-row items-center gap-2 border-t border-line bg-background px-5 py-2">
          <TextInput
            value={text}
            underlineColorAndroid="transparent"
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            onChangeText={setText}
            placeholder="Message"
            placeholderTextColor="#5c6b60"
            onSubmitEditing={() => send(text)}
            returnKeyType="send"
            className={cn(
              "h-12 flex-1 rounded-full border bg-surface px-5 text-base text-forest",
              inputFocused ? "border-forest" : "border-line",
            )}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            onPress={() => send(text)}
            disabled={!text.trim() || typing}
            className={cn(
              "size-12 items-center justify-center rounded-full bg-pink active:opacity-80",
              !text.trim() && "opacity-40",
            )}
          >
            <Icon icon={SendHorizontal} size={20} />
          </Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
