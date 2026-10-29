import type { ShellLabels } from "@/components/apps/AppShell";
import type { FeedbackCategory, FeedbackLocale } from "./feedback";

type FeedbackCopy = {
  shell: ShellLabels;
  language: string;
  ogLocale: string;
  metaTitle: (app: string) => string;
  metaDescription: (app: string) => string;
  back: (app: string) => string;
  title: (app: string) => string;
  lead: string;
  categoryLegend: string;
  // [label, placeholder hint]
  categories: Record<FeedbackCategory, [string, string]>;
  ratingLegend: (app: string) => string;
  // Kept to about four characters so all five options fit on one row at phone width.
  ratings: string[];
  optional: string;
  required: string;
  message: string;
  email: string;
  screenshots: string;
  addScreenshot: string;
  screenshotHint: (max: number) => string;
  removeScreenshot: (n: number) => string;
  tooShort: (min: number) => string;
  tooManyScreenshots: (max: number) => string;
  errors: {
    invalid: string;
    rateLimited: string;
    failed: string;
    tooLarge: string;
    imageFailed: string;
  };
  submit: string;
  sending: string;
  doneTitle: string;
  doneBody: (app: string) => string;
  doneEmail: string;
  again: string;
  viewApp: (app: string) => string;
  asideTitle: string;
  notes: string[];
  attached: string;
  meta: {
    app: string;
    screen: string;
    inApp: string;
    web: string;
    version: string;
    os: string;
    device: string;
    language: string;
  };
  faq: string;
};

export const feedbackCopy: Record<FeedbackLocale, FeedbackCopy> = {
  ko: {
    shell: {
      skip: "본문으로 바로가기",
      nav: "앱 탐색",
      about: "앱 소개",
      support: "고객 지원",
      feedback: "피드백 보내기",
      privacy: "개인정보처리방침",
      terms: "이용약관",
    },
    language: "언어",
    ogLocale: "ko_KR",
    metaTitle: (app) => `${app} — 피드백 보내기`,
    metaDescription: (app) =>
      `${app}에 대한 오류 제보, 기능 제안과 사용 후기를 개발자에게 바로 전해주세요.`,
    back: (app) => `← ${app} 소개로 돌아가기`,
    title: (app) => `${app}에 대한 의견을 들려주세요`,
    lead: "불편했던 점, 바라는 기능, 좋았던 순간까지. 남겨주신 이야기는 개발자에게 바로 전달되어 앱이 함께 자라는 거름이 돼요.",
    categoryLegend: "어떤 이야기인가요?",
    categories: {
      bug: [
        "오류 제보",
        "어떤 화면에서 무엇을 했을 때 문제가 생겼는지 알려주세요.",
      ],
      idea: [
        "기능 제안",
        "있으면 좋을 기능이나 바뀌었으면 하는 점을 알려주세요.",
      ],
      review: [
        "사용 후기",
        "앱을 쓰면서 좋았던 점, 아쉬웠던 점을 자유롭게 남겨주세요.",
      ],
      other: ["기타 의견", "무엇이든 편하게 남겨주세요."],
    },
    ratingLegend: (app) => `${app}, 어떠셨나요?`,
    ratings: ["별로예요", "아쉬워요", "괜찮아요", "좋아요", "최고예요"],
    optional: "선택",
    required: "필수",
    message: "내용",
    email: "답변 받을 이메일",
    screenshots: "스크린샷",
    addScreenshot: "사진 추가",
    screenshotHint: (max) =>
      `최대 ${max}장 · 개인정보가 보이지 않는지 확인해주세요.`,
    removeScreenshot: (n) => `스크린샷 ${n} 삭제`,
    tooShort: (min) => `내용을 ${min}자 이상 적어주세요.`,
    tooManyScreenshots: (max) =>
      `스크린샷은 최대 ${max}장까지 첨부할 수 있어요.`,
    errors: {
      invalid: "입력한 내용을 다시 확인해주세요.",
      rateLimited: "잠시 후 다시 보내주세요.",
      failed: "전송에 실패했어요. 연결 상태를 확인하고 다시 시도해주세요.",
      tooLarge: "이미지 용량이 너무 커요. 장수를 줄여 다시 시도해주세요.",
      imageFailed: "이미지를 불러오지 못했어요. 다른 사진으로 시도해주세요.",
    },
    submit: "의견 보내기",
    sending: "보내는 중…",
    doneTitle: "소중한 의견, 잘 전해졌어요.",
    doneBody: (app) =>
      `보내주신 이야기는 ${app}의 다음 업데이트를 가꾸는 데 소중히 쓰일게요.`,
    doneEmail: " 답변이 필요한 내용이라면 남겨주신 이메일로 연락드릴게요.",
    again: "다른 의견 보내기",
    viewApp: (app) => `${app} 소개 보기`,
    asideTitle: "이렇게 전해져요",
    notes: [
      "모든 의견은 개발자가 직접 읽어요.",
      "답변이 필요하면 이메일을 함께 남겨주세요.",
      "비밀번호 같은 민감한 정보는 글과 스크린샷에 담지 말아주세요.",
    ],
    attached: "함께 전송되는 정보",
    meta: {
      app: "앱",
      screen: "화면",
      inApp: "앱 내 화면",
      web: "웹 브라우저",
      version: "앱 버전",
      os: "OS",
      device: "기기",
      language: "언어",
    },
    faq: "자주 묻는 질문 보기 ↗",
  },
  en: {
    shell: {
      skip: "Skip to content",
      nav: "Apps",
      about: "About",
      support: "Support",
      feedback: "Send feedback",
      privacy: "Privacy Policy",
      terms: "Terms of Use",
    },
    language: "Language",
    ogLocale: "en_US",
    metaTitle: (app) => `${app} — Send feedback`,
    metaDescription: (app) =>
      `Report a bug, suggest a feature, or tell the developer how ${app} is working for you.`,
    back: (app) => `← Back to ${app}`,
    title: (app) => `Tell us what you think of ${app}`,
    lead: "Rough edges, features you wish for, moments you loved. Your notes go straight to the developer and help the app keep growing.",
    categoryLegend: "What's it about?",
    categories: {
      bug: [
        "Bug report",
        "Tell us which screen you were on and what you did when the problem happened.",
      ],
      idea: [
        "Feature idea",
        "Tell us what you'd like to see added or changed.",
      ],
      review: ["Review", "Share what you liked and what could be better."],
      other: ["Something else", "Anything at all — we're listening."],
    },
    ratingLegend: (app) => `How is ${app} working for you?`,
    ratings: ["Poor", "Meh", "Okay", "Good", "Great"],
    optional: "Optional",
    required: "Required",
    message: "Your feedback",
    email: "Email for a reply",
    screenshots: "Screenshots",
    addScreenshot: "Add photo",
    screenshotHint: (max) =>
      `Up to ${max} · Make sure no personal info is visible.`,
    removeScreenshot: (n) => `Remove screenshot ${n}`,
    tooShort: (min) => `Please write at least ${min} characters.`,
    tooManyScreenshots: (max) => `You can attach up to ${max} screenshots.`,
    errors: {
      invalid: "Please check what you entered and try again.",
      rateLimited: "You've sent a few already. Please try again in a while.",
      failed:
        "Couldn't send your feedback. Check your connection and try again.",
      tooLarge: "The images are too large. Try attaching fewer.",
      imageFailed: "Couldn't read that image. Please try another one.",
    },
    submit: "Send feedback",
    sending: "Sending…",
    doneTitle: "Thank you — your feedback is on its way.",
    doneBody: (app) => `Your notes will help shape the next ${app} update.`,
    doneEmail: " If it needs a reply, we'll get back to you by email.",
    again: "Send more feedback",
    viewApp: (app) => `About ${app}`,
    asideTitle: "Where it goes",
    notes: [
      "The developer reads every message personally.",
      "Leave your email if you'd like a reply.",
      "Please keep passwords and other sensitive details out of your message and screenshots.",
    ],
    attached: "Sent along with your feedback",
    meta: {
      app: "App",
      screen: "Opened in",
      inApp: "The app",
      web: "Web browser",
      version: "App version",
      os: "OS",
      device: "Device",
      language: "Language",
    },
    faq: "FAQ (in Korean) ↗",
  },
  ja: {
    shell: {
      skip: "本文へスキップ",
      nav: "アプリ一覧",
      about: "アプリ紹介",
      support: "サポート",
      feedback: "フィードバック",
      privacy: "プライバシーポリシー",
      terms: "利用規約",
    },
    language: "言語",
    ogLocale: "ja_JP",
    metaTitle: (app) => `${app} — フィードバック`,
    metaDescription: (app) =>
      `${app}の不具合報告、機能のご要望、ご感想を開発者に直接お届けください。`,
    back: (app) => `← ${app}の紹介に戻る`,
    title: (app) => `${app}へのご意見をお聞かせください`,
    lead: "使いにくかった点、欲しい機能、気に入った瞬間まで。いただいたご意見は開発者に直接届き、アプリを育てる力になります。",
    categoryLegend: "どのような内容ですか？",
    categories: {
      bug: [
        "不具合の報告",
        "どの画面で何をしたときに問題が起きたか教えてください。",
      ],
      idea: [
        "機能のご要望",
        "あったら嬉しい機能や、改善してほしい点を教えてください。",
      ],
      review: [
        "使ってみた感想",
        "良かった点、物足りなかった点を自由にお書きください。",
      ],
      other: ["その他", "どんなことでもお気軽にどうぞ。"],
    },
    ratingLegend: (app) => `${app}の使い心地はいかがですか？`,
    ratings: ["不満", "いまいち", "ふつう", "良い", "最高"],
    optional: "任意",
    required: "必須",
    message: "内容",
    email: "返信先メールアドレス",
    screenshots: "スクリーンショット",
    addScreenshot: "写真を追加",
    screenshotHint: (max) =>
      `最大${max}枚・個人情報が写っていないかご確認ください。`,
    removeScreenshot: (n) => `スクリーンショット${n}を削除`,
    tooShort: (min) => `${min}文字以上でご記入ください。`,
    tooManyScreenshots: (max) =>
      `スクリーンショットは最大${max}枚まで添付できます。`,
    errors: {
      invalid: "入力内容をご確認ください。",
      rateLimited: "しばらくしてから、もう一度お送りください。",
      failed: "送信できませんでした。接続を確認して、もう一度お試しください。",
      tooLarge:
        "画像の容量が大きすぎます。枚数を減らしてもう一度お試しください。",
      imageFailed: "画像を読み込めませんでした。別の画像でお試しください。",
    },
    submit: "送信する",
    sending: "送信中…",
    doneTitle: "ご意見をお届けしました。ありがとうございます。",
    doneBody: (app) =>
      `いただいた声は、${app}の次のアップデートに大切に活かします。`,
    doneEmail: " 返信が必要な内容は、ご記入のメールアドレスにご連絡します。",
    again: "別の意見を送る",
    viewApp: (app) => `${app}の紹介を見る`,
    asideTitle: "ご意見の届け方",
    notes: [
      "すべてのご意見は開発者本人が読んでいます。",
      "返信をご希望の場合は、メールアドレスをご記入ください。",
      "パスワードなどの機密情報は、本文やスクリーンショットに含めないでください。",
    ],
    attached: "あわせて送信される情報",
    meta: {
      app: "アプリ",
      screen: "表示環境",
      inApp: "アプリ内",
      web: "Webブラウザ",
      version: "アプリのバージョン",
      os: "OS",
      device: "端末",
      language: "言語",
    },
    faq: "よくある質問（韓国語）↗",
  },
  zh: {
    shell: {
      skip: "跳到正文",
      nav: "应用导航",
      about: "应用介绍",
      support: "客户支持",
      feedback: "意见反馈",
      privacy: "隐私政策",
      terms: "使用条款",
    },
    language: "语言",
    ogLocale: "zh_CN",
    metaTitle: (app) => `${app} — 意见反馈`,
    metaDescription: (app) =>
      `向开发者直接反馈${app}的问题、功能建议和使用感受。`,
    back: (app) => `← 返回${app}介绍`,
    title: (app) => `说说你对${app}的看法`,
    lead: "不顺手的地方、想要的功能、喜欢的瞬间，都可以告诉我们。你的反馈会直接送到开发者手中，让应用一起成长。",
    categoryLegend: "想反馈什么？",
    categories: {
      bug: ["问题反馈", "请告诉我们你在哪个页面、做了什么操作时出现了问题。"],
      idea: ["功能建议", "告诉我们你希望新增或改进的功能。"],
      review: ["使用感受", "自由分享你喜欢的地方和不足之处。"],
      other: ["其他意见", "任何想法都欢迎告诉我们。"],
    },
    ratingLegend: (app) => `${app}用起来怎么样？`,
    ratings: ["很差", "较差", "一般", "不错", "超棒"],
    optional: "选填",
    required: "必填",
    message: "反馈内容",
    email: "接收回复的邮箱",
    screenshots: "截图",
    addScreenshot: "添加图片",
    screenshotHint: (max) => `最多${max}张 · 请确认截图中没有个人信息。`,
    removeScreenshot: (n) => `删除截图${n}`,
    tooShort: (min) => `请至少输入${min}个字。`,
    tooManyScreenshots: (max) => `最多可添加${max}张截图。`,
    errors: {
      invalid: "请检查填写的内容。",
      rateLimited: "提交太频繁了，请稍后再试。",
      failed: "发送失败，请检查网络后重试。",
      tooLarge: "图片太大了，请减少张数后重试。",
      imageFailed: "无法读取该图片，请换一张试试。",
    },
    submit: "提交反馈",
    sending: "发送中…",
    doneTitle: "感谢你的反馈，已成功送达。",
    doneBody: (app) => `你的意见将用于打磨${app}的下一次更新。`,
    doneEmail: " 如需回复，我们会通过你留下的邮箱联系你。",
    again: "继续反馈",
    viewApp: (app) => `查看${app}介绍`,
    asideTitle: "反馈会这样送达",
    notes: [
      "每条反馈都由开发者亲自阅读。",
      "如需回复，请留下你的邮箱。",
      "请不要在内容和截图中包含密码等敏感信息。",
    ],
    attached: "将一并发送的信息",
    meta: {
      app: "应用",
      screen: "打开方式",
      inApp: "应用内",
      web: "网页浏览器",
      version: "应用版本",
      os: "系统",
      device: "设备",
      language: "语言",
    },
    faq: "常见问题（韩语）↗",
  },
};
