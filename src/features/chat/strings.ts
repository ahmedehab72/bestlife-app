/** Chat texts. The app UI is English; the chat switches to Arabic when the device language is Arabic. */
type ChatStrings = {
  greeting: string;
  starters: string[];
  quickReplies: string[];
  placeholder: string;
  typing: string;
  newChat: string;
  newChatBody: string;
  cancel: string;
  earlier: string;
  loading: string;
};

const EN: ChatStrings = {
  greeting:
    "Hi! Tell me how you feel or what you want to achieve, and I'll suggest what to do next.",
  starters: [
    "I want to lose weight",
    "I feel tired today",
    "Build muscle",
    "Drink more water",
  ],
  quickReplies: [
    "What's left for today?",
    "Plan my workout",
    "What should I eat?",
    "Am I drinking enough?",
  ],
  placeholder: "Message",
  typing: "Typing…",
  newChat: "New chat",
  newChatBody: "Your previous messages will be deleted.",
  cancel: "Cancel",
  earlier: "Load earlier messages",
  loading: "Loading…",
};

const AR: ChatStrings = {
  greeting: "أهلاً! قولّي حاسس بإيه أو عايز توصل لإيه، وأنا أقترح عليك تعمل إيه.",
  starters: [
    "عايز أخس",
    "حاسس بتعب النهارده",
    "عايز أبني عضل",
    "عايز أشرب مية أكتر",
  ],
  quickReplies: [
    "ناقصني إيه النهارده؟",
    "اعملي خطة تمرين",
    "آكل إيه؟",
    "بشرب مية كفاية؟",
  ],
  placeholder: "اكتب رسالتك",
  typing: "بيكتب…",
  newChat: "شات جديد",
  newChatBody: "هتتمسح الرسائل القديمة.",
  cancel: "إلغاء",
  earlier: "تحميل رسائل أقدم",
  loading: "جاري التحميل…",
};

export function getChatStrings(): ChatStrings {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? "";
    return locale.toLowerCase().startsWith("ar") ? AR : EN;
  } catch {
    return EN;
  }
}
