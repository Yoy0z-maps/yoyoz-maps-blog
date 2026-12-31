import type { AppLocale } from "./appLocale";
import type { AppInfo } from "./apps";

type AppText = Partial<
  Pick<
    AppInfo,
    | "icon"
    | "name"
    | "requirements"
    | "visualFoot"
    | "closing"
    | "hero"
    | "screens"
    | "storeUrl"
    | "playStoreUrl"
  >
> &
  Pick<AppInfo, "headline" | "description" | "features" | "faqs">;

const FINE = "/assets/apps/fine-studio";
const TOOK = "/assets/apps/took";
const play = (hl: string) =>
  `https://play.google.com/store/apps/details?id=com.yoy0zmaps.finestudio&hl=${hl}`;
const appStore = (country: string) =>
  `https://apps.apple.com/${country}/app/id6758371923`;
const fineScreens = (lang: string) =>
  ["tuner", "metronome", "chord", "game"].map(
    (name) => `${FINE}/${lang}/${name}.webp`,
  );
const tookScreens = (lang: string, names: string[]) =>
  names.map((name) => `${TOOK}/${lang}/${name}.webp`);
const TOOK_SCREENS = ["battle", "challenge", "games", "share"];

/** Apps whose pages are translated. Korean is in apps.ts; change both together. */
export const appTranslations: Record<
  string,
  Record<Exclude<AppLocale, "ko">, AppText>
> = {
  "fine-studio": {
    en: {
      headline: "Good practice starts\nat your fingertips.",
      description:
        "Get in tune, lock in your timing and learn new chords. Everything you need when you pick up your guitar, in one practice partner.",
      features: [
        [
          "Start in tune",
          "Check each string with standard or chromatic tuning and a live pitch gauge. You can see at a glance whether you're sharp or flat.",
        ],
        [
          "Find your tempo",
          "Set the tempo, time signature, subdivisions and accents. Tap tempo, sound and vibration, and circle or pendulum views keep you focused.",
        ],
        [
          "Learn chords, then play them",
          "Look up chords and see how to finger them. Save your favorites and pick up new ones with the identify and play games.",
        ],
      ],
      faqs: [
        [
          "The tuner doesn't pick up any sound.",
          "Allow microphone access for Fine Studio in your device settings. It works best in a quiet place, playing one string at a time.",
        ],
        [
          "What's the difference between Standard and Chromatic?",
          "Standard checks each string against standard guitar tuning. Chromatic shows every semitone, so you can use it for other tunings.",
        ],
        [
          "I can't hear the metronome.",
          "Check the metronome's sound option, your device volume, and any connected earphones or Bluetooth audio. Vibration and accents have their own settings.",
        ],
        [
          "I can't find a chord.",
          "Type the chord name, such as Am7, Cdim7 or G/B, and check the capitalization. Tap the star on a chord's page to save it to your favorites.",
        ],
      ],
      storeUrl: appStore("us"),
      playStoreUrl: play("en"),
      hero: {
        src: `${FINE}/en/hero.webp`,
        alt: "Fine Studio's tuner, metronome and chord library",
      },
      screens: fineScreens("en"),
    },
    ja: {
      headline: "いい練習は、\nその指先から。",
      description:
        "音を合わせ、リズムをつかみ、新しいコードに出会う。ギターを手にしたとき必要な道具をひとつにまとめた、あなたの練習パートナーです。",
      features: [
        [
          "正確な音から始める",
          "スタンダードとクロマチックのチューニング、リアルタイムのゲージで各弦の音を確認できます。高いか低いかがひと目でわかります。",
        ],
        [
          "自分のテンポを見つける",
          "テンポ、拍子、細分化、アクセントを調整できます。タップテンポ、音と振動、サークルと振り子の表示で練習に集中できます。",
        ],
        [
          "コードを覚えて、弾く",
          "コードを検索して押さえ方を確認。お気に入りに保存したり、「当てる」「弾く」ゲームで新しいコードを身につけたりできます。",
        ],
      ],
      faqs: [
        [
          "チューナーが音を認識しません。",
          "端末の設定でFine Studioのマイクへのアクセスを許可してください。静かな場所で、1本ずつ弦を鳴らすと確認しやすくなります。",
        ],
        [
          "スタンダードとクロマチックは何が違いますか？",
          "スタンダードは、ギターの標準チューニングを弦ごとに確認するモードです。クロマチックは半音単位で音を確認できるので、ほかのチューニングに合わせるときに使えます。",
        ],
        [
          "メトロノームの音が聞こえません。",
          "メトロノームのサウンド設定、端末の音量、接続中のイヤホンやBluetoothオーディオを確認してください。振動とアクセントは別に設定できます。",
        ],
        [
          "探しているコードが見つかりません。",
          "Am7、Cdim7、G/Bのようにコード名を入力してみてください。大文字と小文字もご確認ください。見つけたコードは、詳細画面の星をタップするとお気に入りに保存できます。",
        ],
      ],
      storeUrl: appStore("jp"),
      playStoreUrl: play("ja"),
      hero: {
        src: `${FINE}/ja/hero.webp`,
        alt: "Fine Studioのチューナー、メトロノーム、コードライブラリの画面",
      },
      screens: fineScreens("ja"),
    },
    "zh-Hans": {
      headline: "好的练习，\n从指尖开始。",
      description:
        "调准音高，稳住节奏，认识新的和弦。拿起吉他时需要的工具都在这里，做你的练习搭档。",
      features: [
        [
          "从准确的音高开始",
          "支持标准和半音阶调音，用实时音高仪表检查每根弦。音高了还是低了，一眼就能看出来。",
        ],
        [
          "找到自己的速度",
          "速度、拍号、细分和重音都可以调整。还有手动测速、声音和振动，以及圆形和摆锤两种显示，让你专心练习。",
        ],
        [
          "认识和弦，再弹出来",
          "搜索和弦，查看指法。收藏常用的和弦，再用“识别”和“演奏”两种游戏学会新和弦。",
        ],
      ],
      faqs: [
        [
          "调音器识别不到声音。",
          "请在设备设置中允许 Fine Studio 使用麦克风。尽量减少周围的噪音，一次只弹一根弦，会更容易看清音高。",
        ],
        [
          "标准模式和半音阶模式有什么区别？",
          "标准模式按吉他的标准调弦逐弦检查。半音阶模式可以查看每个半音，适合调成其他调弦方式时使用。",
        ],
        [
          "听不到节拍器的声音。",
          "请检查节拍器的声音选项、设备音量，以及已连接的耳机或蓝牙音频。振动和重音可以单独设置。",
        ],
        [
          "搜索不到想找的和弦。",
          "请试着输入 Am7、Cdim7、G/B 这样的和弦名称，并检查大小写。找到后，点击详情页的星标即可收藏。",
        ],
      ],
      storeUrl: appStore("cn"),
      playStoreUrl: play("zh-CN"),
      hero: {
        src: `${FINE}/zh/hero.webp`,
        alt: "Fine Studio 的调音器、节拍器和和弦库界面",
      },
      screens: fineScreens("zh"),
    },
    "zh-Hant": {
      headline: "好的練習，\n從指尖開始。",
      description:
        "調準音高、抓穩節奏、認識新的和弦。拿起吉他時需要的工具都在這裡，當你的練習夥伴。",
      features: [
        [
          "從準確的音高開始",
          "支援標準與半音階調音，用即時音高儀表檢查每一條弦。音太高還是太低，一眼就看得出來。",
        ],
        [
          "找到自己的速度",
          "速度、拍號、細分和重音都能調整。還有點拍測速、聲音與震動，以及圓形和擺錘兩種顯示方式，讓你專心練習。",
        ],
        [
          "認識和弦，再彈出來",
          "搜尋和弦、查看指法。把常用的和弦加入最愛，再用辨識和彈奏兩種遊戲學會新和弦。",
        ],
      ],
      faqs: [
        [
          "調音器偵測不到聲音。",
          "請在裝置設定中允許 Fine Studio 使用麥克風。盡量減少周圍的噪音，一次只彈一條弦，會更容易看清楚音高。",
        ],
        [
          "標準模式和半音階模式有什麼不同？",
          "標準模式會依吉他的標準調弦逐弦檢查。半音階模式可以查看每個半音，適合調成其他調弦時使用。",
        ],
        [
          "聽不到節拍器的聲音。",
          "請檢查節拍器的聲音選項、裝置音量，以及已連接的耳機或藍牙音訊。震動和重音可以分開設定。",
        ],
        [
          "找不到想要的和弦。",
          "請試著輸入 Am7、Cdim7、G/B 這樣的和弦名稱，並確認大小寫。找到後，點一下詳細頁面的星星就能加入最愛。",
        ],
      ],
      storeUrl: appStore("tw"),
      playStoreUrl: play("zh-TW"),
      hero: {
        src: `${FINE}/zh/hero.webp`,
        alt: "Fine Studio 的調音器、節拍器與和弦庫畫面",
      },
      screens: fineScreens("zh"),
    },
  },
  took: {
    en: {
      name: "Took!",
      icon: `${TOOK}/icon-en.png`,
      headline: "A drawing relay\nyou play with friends.",
      description:
        "Look at your friend's drawing, guess what it is, and draw it again. By the last person, a lion might be a sunflower. A minute or two a day is all it takes to play together.",
      requirements: "We're getting it ready for iPhone and Android.",
      visualFoot: "It started as a lion.",
      closing: "Pick up a pencil with your friends.",
      features: [
        [
          "See only the drawing before yours",
          "Only the first person knows the prompt. Everyone else guesses from the last drawing and draws it again, and the last person names it. Then you flip through the sketchbook to see where it all went wrong.",
        ],
        [
          "Three games to pick from",
          "Vote for the best take on one prompt in Drawing Battle, add just four seconds each in the 4-Second Challenge, or spot who never saw the prompt in the Liar Game.",
        ],
        [
          "Friend running late? Poke!",
          "Play whenever you have a moment. If a turn is taking a while, send a Poke. Finished drawings collect on your page, and the home screen widget shows how the relay is going.",
        ],
      ],
      faqs: [
        [
          "How many people do we need?",
          "The relay starts with two. The 4-Second Challenge also needs two, Drawing Battle needs three, and the Liar Game needs four.",
        ],
        [
          "How do I invite friends?",
          "Create a group, then send the invite code or link from the group's settings. Friends can enter the code in the app to join. You can be in more than one group.",
        ],
        [
          "When does the next prompt open?",
          "At 9:00 a.m. the day after you finish the relay, in your group's local time. Until then you stay on the same prompt, so poke whoever's turn it is or sit out for the day.",
        ],
        [
          "Can we play in different languages?",
          "Yes. Took! supports Korean, English, Japanese, and Simplified and Traditional Chinese. Everyone sees the prompt in their own language, even in the same group.",
        ],
        [
          "I'm not getting notifications.",
          "Check that notifications for Took! are on in your phone's settings, and that they're on in the group's settings too. Each group has its own switch.",
        ],
        [
          "Someone posted something inappropriate.",
          "You can report drawings, stories, comments and people in the app. What you report is hidden from you right away, and we don't tell the other person who reported it. You can also block someone from their page.",
        ],
        [
          "I don't want my drawings or answers sent to Took AI.",
          "Ask your group's host to turn off Took AI, or email us to withdraw your consent. After that, Took AI skips the rounds you draw in and your answers aren't sent. You can keep using the app as usual.",
        ],
        [
          "I want to delete my account.",
          "Go to My Page, open Settings at the top right, and choose Delete account. If you can't use the app, email us with your nickname and how you signed in.",
        ],
      ],
      hero: {
        src: `${TOOK}/hero.webp`,
        alt: "Three sketchbook pages: a sleepy lion becomes a sun, then a flower",
      },
      screens: tookScreens("en", ["liar", "home"]),
    },
    ja: {
      name: "Took!",
      icon: `${TOOK}/icon-en.png`,
      headline: "友だちとつなぐ\nお絵かきリレー。",
      description:
        "前の人の絵を見て、何の絵か想像して、もう一度描く。最後の人に届くころには、ライオンがひまわりになっているかも。1日1、2分で、みんなで遊べます。",
      requirements: "iPhoneとAndroid向けに準備中です。",
      visualFoot: "はじまりは、ライオンでした。",
      closing: "友だちと、描きはじめよう。",
      features: [
        [
          "見えるのは、前の人の絵だけ",
          "お題を知っているのは最初の人だけ。次の人は前の絵から想像して描き直し、最後の人が答えます。終わったらスケッチブックをめくって、どこで変わったのか確かめましょう。",
        ],
        [
          "選べる3つのゲーム",
          "同じお題で描いて投票する「お絵かきバトル」、4秒ずつ描き足す「4秒チャレンジ」、お題を知らないひとりを探す「ライアーゲーム」。",
        ],
        [
          "待ちきれないときは、つんっ！",
          "集まらなくても、好きな時間に自分の番を。なかなか進まないときは、つんっ！とつついて知らせましょう。描いた絵はマイページにたまり、ホーム画面のウィジェットでも様子がわかります。",
        ],
      ],
      faqs: [
        [
          "何人から遊べますか？",
          "リレーは2人から始められます。4秒チャレンジも2人、お絵かきバトルは3人、ライアーゲームは4人から遊べます。",
        ],
        [
          "友だちはどうやって招待しますか？",
          "グループを作り、グループの設定から招待コードやリンクを送ってください。友だちはアプリでコードを入力すると参加できます。複数のグループに入ることもできます。",
        ],
        [
          "次のお題はいつ始まりますか？",
          "リレーが完成した翌日の午前9時に始まります。時刻はグループの現地時間です。完成するまでは同じお題が続くので、順番の人をつついたり、その日はお休みしたりできます。",
        ],
        [
          "違う言語の友だちとも遊べますか？",
          "はい。韓国語、英語、日本語、中国語（簡体字・繁体字）に対応しています。同じグループでも、お題はそれぞれの言語で表示されます。",
        ],
        [
          "通知が届きません。",
          "スマートフォンの設定でTook!の通知がオンになっているか、グループの設定でも通知がオンになっているかをご確認ください。通知はグループごとに切り替えられます。",
        ],
        [
          "不適切な絵やコメントを見つけました。",
          "絵、ストーリー、コメント、ユーザーはアプリ内で通報できます。通報したものは自分の画面からすぐに見えなくなり、だれが通報したかは相手に知らされません。相手のページからブロックすることもできます。",
        ],
        [
          "Took AIに絵や答えを送りたくありません。",
          "グループのホストにTook AIをオフにしてもらうか、メールで同意を取り消せます。取り消したあとは、自分が描いた回にTook AIは参加せず、自分の答えも送られません。アプリはそのまま使えます。",
        ],
        [
          "アカウントを削除したいです。",
          "マイページ右上の設定にある「アカウント削除」から削除できます。アプリが使えない場合は、ログイン方法とニックネームを書いてメールでご連絡ください。",
        ],
      ],
      hero: {
        src: `${TOOK}/hero.webp`,
        alt: "眠そうなライオンが太陽に、そして花に変わっていく3枚のスケッチブック",
      },
      screens: tookScreens("ja", TOOK_SCREENS),
    },
    "zh-Hans": {
      name: "Took!",
      icon: `${TOOK}/icon-en.png`,
      headline: "和朋友一起玩的\n画画接力。",
      description:
        "看看上一个人的画，猜猜画的是什么，再画一遍。传到最后一个人，狮子也许已经变成了向日葵。每天一两分钟，就能和朋友一起玩。",
      requirements: "正在为 iPhone 和 Android 做准备。",
      visualFoot: "一开始，它是一只狮子。",
      closing: "叫上朋友，一起动笔吧。",
      features: [
        [
          "只能看到上一个人的画",
          "只有第一个人知道题目。后面的人看着上一幅画边猜边重画，由最后一个人说出答案。结束后翻开速写本，看看是从哪里开始跑偏的。",
        ],
        [
          "三种游戏随你选",
          "“画画对决”画同一个题目再投票，“4秒挑战”每人接着画4秒，“谁是卧底”找出那个没看到题目的人。",
        ],
        [
          "等不及了？戳一下！",
          "不用约时间，有空就画。轮到的人迟迟没动静，就戳一下提醒他。画完的作品会收进“我的”页面，主屏幕小组件也能看到接力的进展。",
        ],
      ],
      faqs: [
        [
          "几个人可以玩？",
          "接力两个人就能开始。4秒挑战也是两个人起，画画对决三个人起，谁是卧底四个人起。",
        ],
        [
          "怎么邀请朋友？",
          "创建小组后，在小组设置里发送邀请码或链接。朋友在应用里输入邀请码就能加入。一个人可以加入多个小组。",
        ],
        [
          "下一个题目什么时候开始？",
          "接力完成后的第二天上午9点，按小组所在地的时间计算。没完成之前会一直是同一个题目，可以戳一下轮到的人，也可以选择今天不参加。",
        ],
        [
          "可以和说不同语言的朋友一起玩吗？",
          "可以。支持韩语、英语、日语、简体中文和繁体中文。即使在同一个小组，每个人看到的题目也是自己的语言。",
        ],
        [
          "收不到通知。",
          "请确认手机设置中已开启 Took! 的通知，并且小组设置里的通知也是开启的。每个小组可以单独开关。",
        ],
        [
          "看到了不合适的内容。",
          "画、快拍、评论和用户都可以在应用里举报。举报后你会立刻看不到该内容，对方也不会知道是谁举报的。你也可以在对方的页面里拉黑。",
        ],
        [
          "不想把画或答案发给 Took AI。",
          "可以请组长关闭小组的 Took AI，或者发邮件撤回同意。撤回后，你参与画画的那几局 Took AI 不会加入，你的答案也不会发送，应用可以照常使用。时区为中国大陆、香港或澳门的小组不提供 Took AI。",
        ],
        [
          "想注销账号。",
          "在“我的”页面右上角的设置中选择“注销账号”。如果无法使用应用，请发邮件告诉我们你的登录方式和昵称。",
        ],
      ],
      hero: {
        src: `${TOOK}/hero.webp`,
        alt: "三页速写本：犯困的狮子变成太阳，又变成一朵花",
      },
      screens: tookScreens("zh-Hans", TOOK_SCREENS),
    },
    "zh-Hant": {
      name: "Took!",
      icon: `${TOOK}/icon-en.png`,
      headline: "跟朋友一起玩的\n畫畫接力。",
      description:
        "看看上一個人的畫，猜猜畫的是什麼，再畫一次。傳到最後一個人，獅子說不定已經變成向日葵了。每天一兩分鐘，就能跟朋友一起玩。",
      requirements: "正在為 iPhone 和 Android 做準備。",
      visualFoot: "一開始，牠是一隻獅子。",
      closing: "找朋友一起動筆吧。",
      features: [
        [
          "只看得到上一個人的畫",
          "只有第一個人知道題目。後面的人看著上一幅畫邊猜邊重畫，由最後一個人說出答案。結束後翻開素描本，看看是從哪裡開始走樣的。",
        ],
        [
          "三種遊戲任你選",
          "「畫畫對決」畫同一個題目再投票，「4秒挑戰」每人接著畫4秒，「誰是臥底」找出那個沒看到題目的人。",
        ],
        [
          "等不及了？戳一下！",
          "不用約時間，有空就畫。輪到的人遲遲沒動靜，就戳一下提醒他。畫好的作品會收進「我的頁面」，主畫面小工具也看得到接力的進度。",
        ],
      ],
      faqs: [
        [
          "幾個人可以玩？",
          "接力兩個人就能開始。4秒挑戰也是兩個人起，畫畫對決三個人起，誰是臥底四個人起。",
        ],
        [
          "要怎麼邀請朋友？",
          "建立群組後，在群組設定裡傳送邀請碼或連結。朋友在 App 裡輸入邀請碼就能加入。一個人可以加入多個群組。",
        ],
        [
          "下一個題目什麼時候開始？",
          "接力完成後的隔天早上9點，依群組所在地的時間計算。還沒完成之前都會是同一個題目，可以戳一下輪到的人，也可以選擇今天不參加。",
        ],
        [
          "可以跟說不同語言的朋友一起玩嗎？",
          "可以。支援韓文、英文、日文、簡體中文和繁體中文。就算在同一個群組，每個人看到的題目也會是自己的語言。",
        ],
        [
          "收不到通知。",
          "請確認手機設定中已開啟 Took! 的通知，而且群組設定裡的通知也是開啟的。每個群組可以分開設定。",
        ],
        [
          "看到不恰當的內容。",
          "畫、限時動態、留言和使用者都可以在 App 裡檢舉。檢舉後你會馬上看不到該內容，對方也不會知道是誰檢舉的。你也可以在對方的頁面封鎖對方。",
        ],
        [
          "不想把畫或答案傳給 Took AI。",
          "可以請群主關閉群組的 Took AI，或寄信撤回同意。撤回後，你有參與畫畫的那幾局 Took AI 不會加入，你的答案也不會傳送，App 可以照常使用。時區為中國大陸、香港或澳門的群組不提供 Took AI。",
        ],
        [
          "想刪除帳號。",
          "在「我的頁面」右上角的設定中選擇「刪除帳號」。如果無法使用 App，請寄信告訴我們你的登入方式和暱稱。",
        ],
      ],
      hero: {
        src: `${TOOK}/hero.webp`,
        alt: "三頁素描本：想睡覺的獅子變成太陽，又變成一朵花",
      },
      screens: tookScreens("zh-Hant", TOOK_SCREENS),
    },
  },
};
