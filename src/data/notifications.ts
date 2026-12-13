export type AppNotification = { id: string; title: string; body: string; hoursAgo: number };

/** Mock in-app notification feed (offsets are relative to "now"). */
export const NOTIFICATIONS: AppNotification[] = [
  { id: "n1", title: "Time for water", body: "Have a glass — your body will thank you.", hoursAgo: 1 },
  { id: "n2", title: "Workout time", body: "Your workout is waiting. Let's move!", hoursAgo: 4 },
  { id: "n3", title: "Log your lunch", body: "Take a moment to log your meal.", hoursAgo: 8 },
  { id: "n4", title: "Streak safe", body: "You kept your streak alive yesterday. Keep going!", hoursAgo: 30 },
  { id: "n5", title: "New badge", body: "You unlocked a new achievement.", hoursAgo: 52 },
  { id: "n6", title: "Weekly summary", body: "See how your week went in Progress.", hoursAgo: 120 },
];
