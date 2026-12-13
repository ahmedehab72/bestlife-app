import { ChevronDown, Send } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import { Button, Card, Header, Icon, Input, Screen, Text, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/store/session";

type Ticket = { id: string; subject: string; message: string; status: string; reply: string | null; created_at: string };

const FAQ = [
  { q: "How are my daily goals calculated?", a: "Calories use the Mifflin-St Jeor formula with your activity level and goal. Water is about 35 ml per kg plus an activity allowance, and grows by 500 ml for every hour you train." },
  { q: "Do coffee and tea count as water?", a: "Partly. Each drink has a hydration factor — water counts 100%, tea 95%, coffee 80%, juice 85% — so your progress reflects how well each one hydrates." },
  { q: "How does the streak work?", a: "A day counts when you reach 80% of your water goal, keep calories within your limit, and either work out or get most of your steps." },
  { q: "Can I change my goals?", a: "Yes. Open Profile → Goals to adjust any target, or Edit profile to recalculate them from your body data." },
  { q: "How do reminders work?", a: "Turn them on in Reminders. Water reminders only fire between your wake-up time and bedtime." },
  { q: "Is my data backed up?", a: "Yes. Your profile, goals, logs and settings are saved to your account, so you can sign in on another phone and pick up where you left off." },
];

export default function Help() {
  const [open, setOpen] = useState<number | null>(0);
  const toast = useToast();
  const userId = useSession((s) => s.userId);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);

  const loadTickets = useCallback(async () => {
    const { data } = await supabase
      .from("support_messages")
      .select("id, subject, message, status, reply, created_at")
      .order("created_at", { ascending: false })
      .limit(10);
    setTickets((data ?? []) as Ticket[]);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTickets();
  }, [loadTickets]);

  const send = async () => {
    if (!userId) return;
    if (!subject.trim() || !message.trim()) {
      toast.show({ message: "Add a subject and a message" });
      return;
    }
    setSending(true);
    const { error } = await supabase.from("support_messages").insert({ user_id: userId, subject: subject.trim(), message: message.trim() });
    setSending(false);
    if (error) {
      toast.show({ message: "Couldn't send. Check your connection." });
      return;
    }
    setSubject("");
    setMessage("");
    toast.show({ message: "Message sent. We'll reply here." });
    void loadTickets();
  };

  return (
    <Screen className="gap-4">
      <Header title="Help & support" />
      <View className="gap-3">
        {FAQ.map((f, i) => {
          const isOpen = open === i;
          return (
            <Pressable
              key={f.q}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => setOpen(isOpen ? null : i)}
              className="gap-2 rounded-card border border-line bg-surface p-4"
            >
              <View className="flex-row items-center justify-between gap-3">
                <Text variant="label" className="flex-1">
                  {f.q}
                </Text>
                <View className={cn(isOpen && "rotate-180")}>
                  <Icon icon={ChevronDown} size={20} color="muted" />
                </View>
              </View>
              {isOpen ? <Text variant="bodySm" tone="muted">{f.a}</Text> : null}
            </Pressable>
          );
        })}
      </View>

      <View className="mt-2 gap-3">
        <Text variant="h3">Contact support</Text>
        <Input label="Subject" placeholder="What do you need help with?" value={subject} onChangeText={setSubject} maxLength={120} />
        <Input label="Message" placeholder="Tell us more" value={message} onChangeText={setMessage} maxLength={2000} multiline />
        <Button label="Send" icon={Send} block loading={sending} onPress={send} />
      </View>

      {tickets.length > 0 ? (
        <View className="gap-3">
          <Text variant="h3">Your messages</Text>
          {tickets.map((t) => (
            <Card key={t.id} className="gap-2">
              <View className="flex-row items-center justify-between gap-3">
                <Text variant="label" className="flex-1">
                  {t.subject}
                </Text>
                <Text variant="caption" tone={t.status === "resolved" ? "muted" : "accent"}>
                  {t.status === "resolved" ? "Answered" : "Open"}
                </Text>
              </View>
              <Text variant="bodySm" tone="muted">
                {t.message}
              </Text>
              {t.reply ? (
                <View className="rounded-2xl bg-pink-soft p-3">
                  <Text variant="bodySm">{t.reply}</Text>
                </View>
              ) : null}
            </Card>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
