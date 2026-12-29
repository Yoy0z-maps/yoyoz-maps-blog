export const LANGUAGES = ["ko", "en", "ja", "zh-Hans", "zh-Hant"] as const;
export type Language = (typeof LANGUAGES)[number];

function known(tag: string): Language | undefined {
  const lower = tag.trim().toLowerCase();
  if (lower.startsWith("zh")) {
    return /hant|tw|hk|mo/.test(lower) ? "zh-Hant" : "zh-Hans";
  }
  return LANGUAGES.find((language) => lower.startsWith(language));
}

// The app adds ?lang= with the sender's language, because link previews are
// fetched by the chat app and say nothing about who will read them.
export function inviteLanguage(
  lang: string | string[] | undefined,
  acceptLanguage: string | null,
): Language {
  const asked = known(String(lang ?? ""));
  if (asked) return asked;
  for (const part of (acceptLanguage ?? "").split(",")) {
    const preferred = known(part.split(";")[0]);
    if (preferred) return preferred;
  }
  return "en";
}

type Copy = {
  title: string;
  description: string;
  code: string;
  open: string;
  copy: string;
  copied: string;
  how: string;
  noApp: string;
};

export const COPY: Record<Language, Copy> = {
  ko: {
    title: "툭!에서 같이 그리자",
    description: "친구가 그림 릴레이 그룹에 초대했어요.",
    code: "초대 코드",
    open: "앱에서 열기",
    copy: "코드 복사하기",
    copied: "복사했어요!",
    how: "앱이 열리지 않으면 코드를 복사해서 툭!의 홈 화면에 넣어 주세요.",
    noApp:
      "툭!은 아직 출시를 준비하고 있어요. 앱이 없으면 조금만 기다려 주세요.",
  },
  en: {
    title: "Come draw with me on Took!",
    description: "A friend invited you to their drawing relay group.",
    code: "Invite code",
    open: "Open in the app",
    copy: "Copy code",
    copied: "Copied!",
    how: "If the app doesn't open, copy the code and enter it on the Took! home screen.",
    noApp:
      "Took! isn't in the app stores yet. If you don't have it, hang tight a little longer.",
  },
  ja: {
    title: "Took!で一緒に描こう",
    description: "友だちがお絵かきリレーのグループに招待しています。",
    code: "招待コード",
    open: "アプリで開く",
    copy: "コードをコピー",
    copied: "コピーしました！",
    how: "アプリが開かないときは、コードをコピーしてTook!のホーム画面で入力してください。",
    noApp:
      "Took!はまだ公開準備中です。アプリをお持ちでない方は、もう少しお待ちください。",
  },
  "zh-Hans": {
    title: "来 Took! 一起画画吧",
    description: "朋友邀请你加入绘画接力小组。",
    code: "邀请码",
    open: "在 App 中打开",
    copy: "复制邀请码",
    copied: "已复制！",
    how: "如果 App 没有打开，请复制邀请码，在 Took! 首页输入。",
    noApp: "Took! 还在准备上架。如果你还没有 App，请再等一等。",
  },
  "zh-Hant": {
    title: "來 Took! 一起畫畫吧",
    description: "朋友邀請你加入畫畫接力群組。",
    code: "邀請碼",
    open: "在 App 中開啟",
    copy: "複製邀請碼",
    copied: "已複製！",
    how: "如果 App 沒有開啟，請複製邀請碼，在 Took! 首頁輸入。",
    noApp: "Took! 還在準備上架。如果你還沒有 App，請再等一下。",
  },
};
