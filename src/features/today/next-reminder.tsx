import { Bell } from "lucide-react-native";

import { ListRow } from "@/components/ui";
import { useUser } from "@/store/user";

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Next even-hour water reminder between wake and sleep time (mock — real reminders are step 10). */
export function nextGlassTime(now: Date, wake: string, sleep: string): string | null {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const start = toMinutes(wake);
  const end = toMinutes(sleep);
  const t = Math.ceil(Math.max(nowMin + 1, start) / 120) * 120;
  if (t > end) return null;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:00`;
}

export function NextReminder() {
  const user = useUser((s) => s.user);
  if (!user) return null;
  const time = nextGlassTime(new Date(), user.wakeTime, user.sleepTime);
  if (!time) return null;
  return <ListRow icon={Bell} iconTone="water" title="Next glass" subtitle="Water reminder" value={time} />;
}
