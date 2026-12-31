import type { ShellLabels } from "@/components/apps/AppShell";
import type { AppLocale } from "./appLocale";
import { feedbackCopy } from "./feedbackCopy";

type AppCopy = {
  ogLocale: string;
  shell: ShellLabels;
  language: string;
  supportTitle: (app: string) => string;
  supportMeta: (app: string) => string;
  supportLead: string;
  back: (app: string) => string;
  download: (app: string, store: string) => string;
  comingSoon: string;
  more: string;
  onBoth: string;
  onIphone: string;
  soon: string;
  visualFoot: string;
  features: string;
  gallery: (app: string) => string;
  galleryReleased: string;
  galleryPreview: string;
  galleryHint: string;
  openScreen: (app: string, n: number) => string;
  screenAlt: (app: string, n: number) => string;
  helpTitle: string;
  helpLead: string;
  contact: string;
  contactLead: [string, string];
  email: string;
  feedback: string;
  contactNote: string;
  mailSubject: (app: string) => string;
  mailBody: (app: string) => string;
  closing: (app: string) => string;
  /** Between two sentences. Japanese and Chinese have no space there. */
  space: string;
};

/** 오늘의 문장 → true. Latin names count as false. */
const endsInConsonant = (word: string) =>
  /[가-힣]$/.test(word) && (word.charCodeAt(word.length - 1) - 0xac00) % 28 > 0;

export const appCopy: Record<AppLocale, AppCopy> = {
  ko: {
    ogLocale: "ko_KR",
    shell: feedbackCopy.ko.shell,
    language: "언어",
    supportTitle: (app) => `${app} 고객 지원`,
    supportMeta: (app) => `${app} 사용 안내, 자주 묻는 질문과 이메일 문의.`,
    supportLead: "앱 사용 안내와 문의를 한곳에서 확인하세요.",
    back: (app) => `← ${app} 소개로 돌아가기`,
    download: (app, store) =>
      `${app} — ${store}${store === "macOS" ? "용" : "에서"} 다운로드 (새 탭)`,
    comingSoon: "출시 준비 중",
    more: "더 알아보기 ↓",
    onBoth: "iPhone과 Android에서 만나보세요",
    onIphone: "iPhone에서 만나보세요",
    soon: "곧 iPhone에서 만나요. 아래에서 앱을 미리 살펴보세요.",
    visualFoot: "작은 순간이 쌓이는, 나만의 일상.",
    features: "매일 쓰는 이유, 세 가지.",
    gallery: (app) => `미리 만나는 ${app}`,
    galleryReleased: "앱의 주요 화면을 미리 살펴보세요.",
    galleryPreview:
      "출시를 준비 중인 앱의 미리보기입니다. 실제 출시 화면은 달라질 수 있습니다.",
    galleryHint: "이미지를 선택하면 크게 볼 수 있어요.",
    openScreen: (app, n) => `${app} 스크린샷 ${n} 크게 보기 (새 탭)`,
    screenAlt: (app, n) => `${app} 앱 스크린샷 ${n}`,
    helpTitle: "도움이 필요하신가요?",
    helpLead:
      "자주 묻는 질문에서 답을 찾고, 해결되지 않는 문제는 편하게 알려주세요.",
    contact: "직접 문의하기",
    contactLead: [
      "오류 제보부터 사용 방법, 기능 제안까지.",
      "개발자에게 이메일을 보내주세요.",
    ],
    email: "이메일로 문의하기",
    feedback: "피드백 남기기",
    contactNote:
      "기기 모델, 운영체제·앱 버전과 문제가 발생한 상황을 함께 보내주시면 확인에 도움이 됩니다.",
    mailSubject: (app) => `[${app}] 지원 문의`,
    mailBody: (app) =>
      `앱: ${app}\n기기 모델:\n운영체제 및 버전:\n앱 버전:\n문의 내용:\n\n문제가 발생한 순서와 오류 메시지를 알려주세요. 비밀번호 등 민감한 정보는 보내지 마세요.`,
    closing: (app) =>
      `${app}${endsInConsonant(app) ? "과" : "와"} 함께 시작하세요.`,
    space: " ",
  },
  en: {
    ogLocale: "en_US",
    shell: feedbackCopy.en.shell,
    language: "Language",
    supportTitle: (app) => `${app} Support`,
    supportMeta: (app) => `Help, common questions and contact for ${app}.`,
    supportLead: "Find help with the app and ways to reach us.",
    back: (app) => `← Back to ${app}`,
    download: (app, store) =>
      `Download ${app} ${store === "macOS" ? "for" : "on"} ${store === "macOS" || store === "Google Play" ? store : `the ${store}`} (new tab)`,
    comingSoon: "Coming soon",
    more: "Learn more ↓",
    onBoth: "Available on iPhone and Android",
    onIphone: "Available on iPhone",
    soon: "Coming soon to iPhone. Take an early look below.",
    visualFoot: "Small moments that add up.",
    features: "Three reasons to open it every day.",
    gallery: (app) => `A first look at ${app}`,
    galleryReleased: "Take a look at the main screens.",
    galleryPreview:
      "This is a preview of an app that isn't out yet, so the final screens may differ.",
    galleryHint: "Select an image to see it full size.",
    openScreen: (app, n) => `Open ${app} screenshot ${n} full size (new tab)`,
    screenAlt: (app, n) => `${app} screenshot ${n}`,
    helpTitle: "Need a hand?",
    helpLead:
      "Check the common questions first. If that doesn't solve it, let us know.",
    contact: "Contact us",
    contactLead: [
      "Bug reports, questions, feature ideas.",
      "Your email goes straight to the developer.",
    ],
    email: "Send an email",
    feedback: "Leave feedback",
    contactNote:
      "It helps to include your device model, OS and app version, and what you were doing when the problem happened.",
    mailSubject: (app) => `[${app}] Support request`,
    mailBody: (app) =>
      `App: ${app}\nDevice model:\nOS and version:\nApp version:\nMessage:\n\nPlease describe the steps that led to the problem and any error message. Don't send passwords or other sensitive information.`,
    closing: (app) => `Get started with ${app}.`,
    space: " ",
  },
  ja: {
    ogLocale: "ja_JP",
    shell: feedbackCopy.ja.shell,
    language: "言語",
    supportTitle: (app) => `${app} サポート`,
    supportMeta: (app) => `${app}の使い方、よくある質問、お問い合わせ。`,
    supportLead: "アプリの使い方とお問い合わせ先をまとめています。",
    back: (app) => `← ${app}の紹介に戻る`,
    download: (app, store) =>
      `${app}を${store}${store === "macOS" ? "用に" : "で"}ダウンロード（新しいタブ）`,
    comingSoon: "近日公開",
    more: "くわしく見る ↓",
    onBoth: "iPhoneとAndroidで使えます",
    onIphone: "iPhoneで使えます",
    soon: "まもなくiPhoneに登場します。ひと足先に画面をご覧ください。",
    visualFoot: "小さな時間が、積み重なっていく。",
    features: "毎日使いたくなる、3つの理由。",
    gallery: (app) => `ひと足先に見る${app}`,
    galleryReleased: "アプリの主な画面をご覧ください。",
    galleryPreview:
      "公開準備中のアプリのプレビューです。実際の画面とは異なる場合があります。",
    galleryHint: "画像を選ぶと大きく表示できます。",
    openScreen: (app, n) =>
      `${app}のスクリーンショット${n}を拡大表示（新しいタブ）`,
    screenAlt: (app, n) => `${app}のスクリーンショット${n}`,
    helpTitle: "お困りですか？",
    helpLead:
      "まずはよくある質問をご確認ください。解決しないときは、お気軽にご連絡ください。",
    contact: "お問い合わせ",
    contactLead: [
      "不具合の報告、使い方の質問、機能のご提案など。",
      "開発者に直接メールが届きます。",
    ],
    email: "メールで問い合わせる",
    feedback: "フィードバックを送る",
    contactNote:
      "機種名、OSとアプリのバージョン、問題が起きたときの状況も書いていただけると、確認がスムーズです。",
    mailSubject: (app) => `[${app}] お問い合わせ`,
    mailBody: (app) =>
      `アプリ: ${app}\n機種名:\nOSとバージョン:\nアプリのバージョン:\nお問い合わせ内容:\n\n問題が起きるまでの手順と、表示されたエラーメッセージを教えてください。パスワードなどの大切な情報は書かないでください。`,
    closing: (app) => `${app}を始めよう。`,
    space: "",
  },
  "zh-Hans": {
    ogLocale: "zh_CN",
    shell: feedbackCopy.zh.shell,
    language: "语言",
    supportTitle: (app) => `${app} 客户支持`,
    supportMeta: (app) => `${app} 的使用帮助、常见问题和联系方式。`,
    supportLead: "使用帮助和联系方式都在这里。",
    back: (app) => `← 返回 ${app} 介绍`,
    download: (app, store) => `下载 ${app}（${store}，新标签页）`,
    comingSoon: "即将上线",
    more: "了解更多 ↓",
    onBoth: "支持 iPhone 和 Android",
    onIphone: "支持 iPhone",
    soon: "即将登陆 iPhone，先看看下面的预览吧。",
    visualFoot: "点滴时光，汇成日常。",
    features: "每天都想打开的三个理由。",
    gallery: (app) => `抢先看 ${app}`,
    galleryReleased: "先看看应用的主要界面。",
    galleryPreview: "应用尚未上线，以下为预览，实际界面可能有所不同。",
    galleryHint: "点击图片可查看大图。",
    openScreen: (app, n) => `查看 ${app} 截图 ${n} 的大图（新标签页）`,
    screenAlt: (app, n) => `${app} 应用截图 ${n}`,
    helpTitle: "需要帮助吗？",
    helpLead: "可以先看看常见问题。如果还没解决，欢迎随时联系我们。",
    contact: "联系我们",
    contactLead: [
      "问题反馈、使用疑问、功能建议都可以。",
      "邮件会直接发给开发者。",
    ],
    email: "发送邮件",
    feedback: "留下反馈",
    contactNote:
      "如果能附上设备型号、系统和应用版本，以及出现问题时的情况，会更方便我们排查。",
    mailSubject: (app) => `[${app}] 支持咨询`,
    mailBody: (app) =>
      `应用：${app}\n设备型号：\n系统及版本：\n应用版本：\n咨询内容：\n\n请说明出现问题的步骤和错误提示。请不要发送密码等敏感信息。`,
    closing: (app) => `现在就开始用 ${app} 吧。`,
    space: "",
  },
  "zh-Hant": {
    ogLocale: "zh_TW",
    shell: {
      skip: "跳到主要內容",
      nav: "App 導覽",
      about: "App 介紹",
      support: "客服支援",
      feedback: "意見回饋",
      privacy: "隱私權政策",
      terms: "使用條款",
    },
    language: "語言",
    supportTitle: (app) => `${app} 客服支援`,
    supportMeta: (app) => `${app} 的使用說明、常見問題和聯絡方式。`,
    supportLead: "使用說明和聯絡方式都在這裡。",
    back: (app) => `← 回到 ${app} 介紹`,
    download: (app, store) => `下載 ${app}（${store}，新分頁）`,
    comingSoon: "即將推出",
    more: "了解更多 ↓",
    onBoth: "支援 iPhone 和 Android",
    onIphone: "支援 iPhone",
    soon: "即將在 iPhone 推出，先看看下面的預覽吧。",
    visualFoot: "一點一滴，累積成日常。",
    features: "每天都想打開的三個理由。",
    gallery: (app) => `搶先看 ${app}`,
    galleryReleased: "先看看 App 的主要畫面。",
    galleryPreview: "App 尚未推出，以下為預覽，實際畫面可能會有所不同。",
    galleryHint: "點選圖片可以放大。",
    openScreen: (app, n) => `放大 ${app} 螢幕截圖 ${n}（新分頁）`,
    screenAlt: (app, n) => `${app} 螢幕截圖 ${n}`,
    helpTitle: "需要幫忙嗎？",
    helpLead: "可以先看看常見問題。如果還是沒解決，歡迎跟我們聯絡。",
    contact: "聯絡我們",
    contactLead: [
      "回報問題、詢問用法、提供建議都可以。",
      "信件會直接寄給開發者。",
    ],
    email: "寄送電子郵件",
    feedback: "留下意見",
    contactNote:
      "如果能附上裝置型號、系統和 App 版本，以及發生問題時的情況，會更方便我們確認。",
    mailSubject: (app) => `[${app}] 客服詢問`,
    mailBody: (app) =>
      `App：${app}\n裝置型號：\n系統與版本：\nApp 版本：\n詢問內容：\n\n請說明發生問題的步驟和錯誤訊息。請不要傳送密碼等敏感資訊。`,
    closing: (app) => `現在就開始用 ${app} 吧。`,
    space: "",
  },
};
