import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  Camera,
  ImageIcon,
  SendHorizontal,
  SquarePen,
} from "lucide-react-native";
import { useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
  type ScrollViewInstance,
} from "react-native";

import {
  BottomSheet,
  Button,
  Chip,
  Header,
  Icon,
  Text,
  useToast,
} from "@/components/ui";
import { streamAssistant } from "@/features/chat/assistant";
import {
  applyProposals,
  canPlan,
  isPlan,
  describeDetail,
  describeProposal,
  planProposals,
  plannerDays,
  type LogProposal,
} from "@/features/chat/log-actions";
import type { Suggestion } from "@/features/chat/mock-bot";
import { getChatStrings } from "@/features/chat/strings";
import { cn } from "@/lib/cn";
import { haptics } from "@/lib/haptics";
import { SafeAreaView } from "react-native-safe-area-context";

type Message = {
  id: number;
  from: "user" | "bot";
  text: string;
  /** Local uri of a food photo the user sent. */
  image?: string;
  suggestions?: Suggestion[];
  /** Things the assistant offers to log; saved only after the user confirms. */
  log?: LogProposal[];
  logState?: "pending" | "planning" | "saved" | "planned" | "dismissed";
};

/** Chat assistant (UI only for now): suggests things to do based on what you write. */
export default function Chat() {
  const router = useRouter();
  const toast = useToast();
  const [photoSheet, setPhotoSheet] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const nextId = useRef(2);
  const [text, setText] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [typing, setTyping] = useState(false);
  const t = useMemo(() => getChatStrings(), []);
  // Only messages after this moment are used as context by the assistant, so "New chat" really starts fresh.
  const since = useRef(new Date().toISOString());
  const [messages, setMessages] = useState<Message[]>(() => [
    { id: 1, from: "bot", text: t.greeting },
  ]);

  const setLogState = (id: number, logState: Message["logState"]) =>
    setMessages((m) => m.map((x) => (x.id === id ? { ...x, logState } : x)));

  const confirmLog = (msg: Message) => {
    if (!msg.log || msg.logState !== "pending") return;
    applyProposals(msg.log);
    haptics.success();
    setLogState(msg.id, "saved");
    toast.show({ message: "Added to today's log" });
  };

  /** Takes or picks a meal photo and sends it (with whatever is typed as the caption). */
  const pickPhoto = async (fromCamera: boolean) => {
    setPhotoSheet(false);
    haptics.tap();
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast.show({
        message: fromCamera
          ? "Allow camera access to photograph your meal"
          : "Allow photo access to choose a picture",
      });
      return;
    }
    // Low quality on purpose: plenty for recognising food, keeps the upload small and fast.
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ["images"],
      quality: 0.35,
      base64: true,
    };
    const res = fromCamera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
    const asset = res.canceled ? undefined : res.assets[0];
    if (!asset?.base64) return;
    if (asset.base64.length > 4_000_000) {
      toast.show({ message: "That photo is too large. Try a smaller one." });
      return;
    }
    void send(text, {
      uri: asset.uri,
      mime: asset.mimeType ?? "image/jpeg",
      data: asset.base64,
    });
  };

  const confirmPlan = (msg: Message, date?: string, label = "") => {
    if (!msg.log || (msg.logState !== "planning" && msg.logState !== "pending"))
      return;
    const n = planProposals(msg.log, date);
    if (!n) return;
    haptics.success();
    setLogState(msg.id, "planned");
    toast.show({
      message: label
        ? `Added to your planner · ${label}`
        : "Added to your planner",
    });
  };

  const newChat = () => {
    if (typing) return;
    haptics.tap();
    since.current = new Date().toISOString();
    setText("");
    setMessages([{ id: nextId.current++, from: "bot", text: t.greeting }]);
  };

  const send = async (
    raw: string,
    photo?: { uri: string; mime: string; data: string },
  ) => {
    const value = raw.trim();
    if ((!value && !photo) || typing) return;
    haptics.tap();
    setMessages((m) => [
      ...m,
      { id: nextId.current++, from: "user", text: value, image: photo?.uri },
    ]);
    setText("");
    setTyping(true);
    const botId = nextId.current++;
    setMessages((m) => [...m, { id: botId, from: "bot", text: "" }]);
    const reply = await streamAssistant(
      value,
      (chunk) =>
        setMessages((m) =>
          m.map((x) => (x.id === botId ? { ...x, text: x.text + chunk } : x)),
        ),
      since.current,
      photo ? { mime: photo.mime, data: photo.data } : undefined,
    );
    // An empty final text means the stream broke midway: keep what already arrived.
    setMessages((m) =>
      m.map((x) =>
        x.id === botId
          ? {
              ...x,
              text: reply.text || x.text,
              suggestions: reply.suggestions,
              log: reply.log?.length ? reply.log : undefined,
              logState: reply.log?.length ? "pending" : undefined,
            }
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
          <Header
            title="AI Assistant"
            right={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.newChat}
                onPress={newChat}
                disabled={typing || messages.length <= 1}
                className={cn(
                  "size-11 items-center justify-center",
                  (typing || messages.length <= 1) && "opacity-40",
                )}
              >
                <Icon icon={SquarePen} size={22} />
              </Pressable>
            }
          />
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
            .filter((m) => m.text || m.image)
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
                    "gap-2 rounded-3xl px-4 py-3",
                    m.from === "user"
                      ? "rounded-br-lg bg-forest"
                      : "rounded-bl-lg border border-line bg-surface",
                  )}
                >
                  {m.image ? (
                    <Image
                      source={{ uri: m.image }}
                      style={{ width: 200, height: 200, borderRadius: 16 }}
                      contentFit="cover"
                    />
                  ) : null}
                  {m.text ? (
                    <Text
                      className={m.from === "user" ? "text-surface" : undefined}
                    >
                      {m.text}
                    </Text>
                  ) : null}
                </View>
                {m.log && m.logState ? (
                  <View className="gap-3 rounded-3xl border border-line bg-surface p-4">
                    <Text variant="caption" tone="muted">
                      {m.logState === "saved"
                        ? "Logged"
                        : m.logState === "planned"
                          ? "Added to your planner"
                          : m.logState === "dismissed"
                            ? "Not logged"
                            : m.logState === "planning"
                              ? "Which day?"
                              : isPlan(m.log)
                                ? "Add to your planner? (estimates)"
                                : "Log this? (estimates)"}
                    </Text>
                    {m.log.map((p, i) => (
                      <View key={i}>
                        <Text variant="label">{describeProposal(p)}</Text>
                        {describeDetail(p) ? (
                          <Text variant="bodySm" tone="muted">
                            {describeDetail(p)}
                          </Text>
                        ) : null}
                      </View>
                    ))}
                    {m.logState === "pending" ? (
                      <View className="flex-row flex-wrap gap-2">
                        {isPlan(m.log) ? (
                          <Button
                            label="Add to planner"
                            size="sm"
                            onPress={() => confirmPlan(m)}
                          />
                        ) : (
                          <Button
                            label="Log it"
                            size="sm"
                            onPress={() => confirmLog(m)}
                          />
                        )}
                        {canPlan(m.log) ? (
                          <Button
                            label={isPlan(m.log) ? "Other day" : "Plan it"}
                            size="sm"
                            variant="secondary"
                            onPress={() => setLogState(m.id, "planning")}
                          />
                        ) : null}
                        <Button
                          label="No thanks"
                          size="sm"
                          variant="ghost"
                          onPress={() => setLogState(m.id, "dismissed")}
                        />
                      </View>
                    ) : null}
                    {m.logState === "planning" ? (
                      <View className="gap-3">
                        <View className="flex-row flex-wrap gap-2">
                          {plannerDays().map((d) => (
                            <Chip
                              key={d.date}
                              label={d.label}
                              onPress={() => confirmPlan(m, d.date, d.label)}
                            />
                          ))}
                        </View>
                        {m.log.some((p) => p.kind === "drink") ? (
                          <Text variant="bodySm" tone="muted">
                            Only food goes on the planner; drinks are skipped.
                          </Text>
                        ) : null}
                        <Button
                          label="Back"
                          size="sm"
                          variant="ghost"
                          onPress={() => setLogState(m.id, "pending")}
                        />
                      </View>
                    ) : null}
                  </View>
                ) : null}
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
              <Text tone="muted">{t.typing}</Text>
            </View>
          ) : null}
          {messages.length === 1 ? (
            <View className="mt-2 flex-row flex-wrap gap-2">
              {t.starters.map((s) => (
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
            {t.quickReplies.map((q) => (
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add a photo of your meal"
            onPress={() => {
              haptics.tap();
              setPhotoSheet(true);
            }}
            disabled={typing}
            className={cn(
              "size-12 items-center justify-center rounded-full border border-line bg-surface active:opacity-80",
              typing && "opacity-40",
            )}
          >
            <Icon icon={Camera} size={20} />
          </Pressable>
          <TextInput
            value={text}
            underlineColorAndroid="transparent"
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            onChangeText={setText}
            placeholder={t.placeholder}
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
        <BottomSheet
          visible={photoSheet}
          onClose={() => setPhotoSheet(false)}
          title="Log a meal from a photo"
        >
          <View className="gap-3">
            <Button
              label="Take a photo"
              icon={Camera}
              variant="dark"
              block
              onPress={() => void pickPhoto(true)}
            />
            <Button
              label="Choose from library"
              icon={ImageIcon}
              variant="secondary"
              block
              onPress={() => void pickPhoto(false)}
            />
            <Text variant="bodySm" tone="muted" className="text-center">
              The photo is sent to our AI to estimate calories. Estimates can be
              off, so you confirm before anything is saved.
            </Text>
          </View>
        </BottomSheet>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
