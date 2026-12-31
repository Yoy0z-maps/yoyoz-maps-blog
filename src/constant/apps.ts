export type AppInfo = {
  slug: string;
  /** Not released yet, so it is left out of menus. */
  unlisted?: boolean;
  name: string;
  /** Used on the English legal pages. */
  nameEn?: string;
  eyebrow: string;
  headline: string;
  description: string;
  accent: string;
  soft: string;
  icon: string;
  storeUrl: string | null;
  playStoreUrl?: string;
  /** Direct download of a Mac app that is not on the App Store. Its screenshots are landscape. */
  macUrl?: string;
  /** Shown under the download buttons in place of the iPhone / Android line. */
  requirements?: string;
  repoUrl?: string;
  /** The intro page is also the support page; /support leads to it. */
  supportOnPage?: boolean;
  /** Page with the open source notices, when they are not listed in `licenses`. */
  licensesUrl?: string;
  /** Replaces the line under the top picture. */
  visualFoot?: string;
  /** Replaces the heading of the last box. */
  closing?: string;
  /** Overview picture at the top of the page (25:24, transparent). Without it, the first screenshot is shown. */
  hero?: { src: string; alt: string };
  screens: string[];
  screenLabels: string[];
  features: string[][];
  /** Add-ons that are installed separately, inside the app. The pictures are 8:5. */
  plugins?: { name: string; description: string; image: string }[];
  faqs: string[][];
  privacy: string | null;
  terms?: string | null;
  /** Open source used in the app. `text` is the full license, copied as is. */
  licenses?: {
    name: string;
    description: string;
    copyright: string;
    license: string;
    url: string;
    text: string;
  }[];
};

const chordsDbLicense = `MIT License

Copyright (c) 2016 David Rubert

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

export const apps: AppInfo[] = [
  {
    slug: "rovoca",
    name: "ROVOCA",
    eyebrow: "YOUR WORDS, YOUR WORLD",
    headline: "기억하고 싶은 단어,\n나만의 언어가 되도록.",
    description:
      "새로 만난 단어를 기록하고, 게임으로 다시 만나세요. 단어장부터 사전, 학습 달력까지. 나에게 필요한 어휘를 차곡차곡 쌓는 공간입니다.",
    accent: "#6256d9",
    soft: "#efedff",
    features: [
      [
        "나만의 단어장",
        "단어와 뜻, 설명을 함께 기록하고 주제별 단어장으로 정리하세요. 즐겨찾기로 중요한 어휘를 모아볼 수 있어요.",
      ],
      [
        "외우는 대신, 플레이",
        "행맨과 퀴즈 등 단어 게임으로 내가 저장한 어휘를 복습하세요. 뜻을 가리고 기억을 확인하는 연습도 함께할 수 있어요.",
      ],
      [
        "찾고, 듣고, 돌아보기",
        "사전에서 뜻과 예문, 발음을 확인하고 달력에서 날짜별로 기록한 단어를 다시 찾아보세요.",
      ],
    ],
    faqs: [
      [
        "단어는 어떻게 추가하나요?",
        "홈에서 단어장을 선택하고 단어와 뜻을 입력한 뒤 추가하세요. 설명은 필요할 때 함께 적을 수 있습니다.",
      ],
      [
        "게임이 시작되지 않아요.",
        "게임에 사용할 단어가 충분히 저장되어 있는지 확인해 주세요. 단어장에 단어와 뜻을 추가한 후 다시 시도하세요.",
      ],
      [
        "단어장이나 로그인이 정상적으로 표시되지 않아요.",
        "인터넷 연결을 확인하고 앱을 다시 실행해 주세요. 이전에 사용했던 로그인 계정인지 확인한 후, 문제가 계속되면 기기와 앱 버전, 오류 화면을 이메일로 보내주세요.",
      ],
      [
        "계정을 삭제하고 싶어요.",
        "앱의 프로필에서 회원탈퇴를 선택할 수 있습니다. 계정과 관련 데이터가 삭제되므로 필요한 내용을 먼저 확인해 주세요.",
      ],
    ],
    privacy: "/apps/rovoca/privacy",
    terms: "/apps/rovoca/terms-of-use",
    screenLabels: [
      "나만의 어휘 학습",
      "단어를 기록하는 공간",
      "기록한 단어 다시 보기",
      "게임으로 복습",
      "매일의 학습 기록",
    ],
    icon: "https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/de/90/d7/de90d7a5-ad58-b4d8-5d07-2732b956830c/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/512x512bb.jpg",
    storeUrl: "https://apps.apple.com/kr/app/rovoca/id6748971202?uo=4",
    hero: {
      src: "/assets/apps/rovoca/hero.webp",
      alt: "ROVOCA의 단어장, 퀴즈, 학습 달력 화면",
    },
    screens: [
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/f3/23/ba/f323ba60-1b72-0373-78ee-77aec32dbcfe/6.7__U00281_U0029.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/a6/aa/6d/a6aa6d2c-b6e4-7843-f848-247e2e4a5b91/6.7__U00282_U0029.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/b9/3f/14/b93f1477-bd8e-a91d-7792-9ce6962368fb/6.7__U00283_U0029.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/25/b5/7f/25b57f36-0fbd-7a36-6880-f868d12a385c/6.7__U00284_U0029.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/95/12/f3/9512f386-953b-25ce-ae13-3c8d5a306fb8/6.7__U00285_U0029.png/320x480bb.jpg",
    ],
  },
  {
    slug: "daily-english-sentence",
    name: "오늘의 문장",
    nameEn: "Daily English Sentence",
    eyebrow: "ONE SENTENCE, EVERY DAY",
    headline: "하루 한 문장,\n영어가 일상이 되는 시간.",
    description:
      "오늘의 영어 표현을 만나고, 좋아하는 문장을 저장하세요. 짧은 복습과 학습 기록, 홈 화면 위젯으로 매일의 작은 배움을 이어갑니다.",
    accent: "#245cce",
    soft: "#eaf1ff",
    features: [
      [
        "오늘의 표현 하나",
        "매일의 영어 표현을 자세히 살펴보고 학습을 완료하세요. 한 번에 많은 양보다 꾸준히 이어가는 습관에 집중합니다.",
      ],
      [
        "저장하고, 다시 기억하기",
        "다시 보고 싶은 문장을 보관하고 학습한 표현을 복습하세요. 틀린 표현을 먼저 돌아보며 기억을 다질 수 있어요.",
      ],
      [
        "일상에 놓인 영어",
        "연속 학습과 누적 기록으로 나의 흐름을 확인하세요. iOS 홈 화면과 잠금 화면 위젯에서 표현을 가까이 만나보세요.",
      ],
    ],
    faqs: [
      [
        "인터넷 없이도 사용할 수 있나요?",
        "오늘의 문장은 인터넷 연결이 필요합니다. 로그인한 계정을 기준으로 학습 완료, 저장 문장, 복습 결과를 관리하므로 연결 상태를 확인해 주세요.",
      ],
      [
        "연속 학습 기록은 어떻게 계산되나요?",
        "하루를 완전히 건너뛰면 현재 연속 학습 일수는 0으로 표시됩니다. 이전의 최장 연속 학습 기록은 유지됩니다.",
      ],
      [
        "복습에는 어떤 표현이 나오나요?",
        "학습을 완료한 표현 중 최대 5개가 제공되며, 아직 해결하지 못한 오답을 먼저 복습합니다. 같은 오답을 2회 연속 맞히면 학습을 마친 상태로 바뀝니다.",
      ],
      [
        "위젯은 어떻게 추가하나요?",
        "iPhone 홈 화면을 길게 누르고 위젯 추가에서 오늘의 문장을 찾아보세요. 잠금 화면은 사용자화에서 위젯을 추가할 수 있습니다. 내용이 갱신되지 않으면 인터넷 연결 후 앱을 다시 열어주세요.",
      ],
      [
        "계정을 삭제하고 싶어요.",
        "앱의 설정에서 회원탈퇴하기를 선택하세요. 삭제 전 필요한 학습 기록을 확인하고, 처리가 실패하면 연결 상태를 확인한 뒤 지원 이메일로 문의해 주세요.",
      ],
    ],
    privacy: "/apps/daily-english-sentence/privacy",
    terms: "/apps/daily-english-sentence/terms-of-use",
    screenLabels: [
      "오늘의 표현",
      "저장한 문장 라이브러리",
      "홈 화면과 잠금 화면 위젯",
    ],
    icon: "/assets/apps/daily-english-sentence/icon.png",
    storeUrl: "https://apps.apple.com/kr/app/id6809145944",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.dailyenglish.sentences",
    hero: {
      src: "/assets/apps/daily-english-sentence/hero.webp",
      alt: "오늘의 문장, 말하기 연습, 복습 퀴즈 화면과 위젯",
    },
    screens: [
      "/assets/apps/daily-english-sentence/home.png",
      "/assets/apps/daily-english-sentence/saved.png",
      "/assets/apps/daily-english-sentence/widgets.png",
    ],
  },
  {
    slug: "fine-studio",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.yoy0zmaps.finestudio&hl=ko",
    name: "Fine Studio",
    eyebrow: "FIND YOUR TONE",
    headline: "좋은 연습의 시작,\n당신의 손끝에서.",
    description:
      "음을 맞추고, 박자를 익히고, 새로운 코드를 만나세요. 기타를 든 순간 필요한 도구를 하나에 담은 당신의 연습 파트너입니다.",
    accent: "#227762",
    soft: "#e5f3eb",
    features: [
      [
        "정확한 음정으로 시작",
        "스탠다드와 크로매틱 튜닝, 실시간 음정 게이지로 각 줄의 소리를 확인하세요. 지금 음이 높은지 낮은지 한눈에 볼 수 있어요.",
      ],
      [
        "나만의 템포를 찾기",
        "템포와 박자, 세분화와 악센트를 조절하세요. 탭 템포, 소리와 진동, 원형과 펜듈럼 화면으로 연습에 집중할 수 있어요.",
      ],
      [
        "코드를 알고, 연주하기",
        "코드를 검색하고 운지법을 살펴보세요. 즐겨찾기와 코드 맞추기·연주하기 게임으로 새로운 코드를 익힐 수 있어요.",
      ],
    ],
    faqs: [
      [
        "튜너가 소리를 인식하지 못해요.",
        "기기 설정에서 Fine Studio의 마이크 접근을 허용해 주세요. 주변 소음을 줄이고 한 번에 한 줄씩 연주하면 음정을 확인하기 좋습니다.",
      ],
      [
        "스탠다드와 크로매틱 모드는 무엇이 다른가요?",
        "스탠다드는 기타의 표준 튜닝을 줄별로 확인하는 모드입니다. 크로매틱은 반음 단위의 음을 확인할 수 있어 다른 튜닝을 맞출 때 사용할 수 있습니다.",
      ],
      [
        "메트로놈 소리가 들리지 않아요.",
        "메트로놈의 소리 옵션, 기기 음량, 연결된 이어폰이나 Bluetooth 오디오를 확인해 주세요. 진동과 악센트는 별도로 설정할 수 있습니다.",
      ],
      [
        "찾는 코드가 검색되지 않아요.",
        "Am7, Cdim7, G/B처럼 코드 이름을 입력해 보세요. 대소문자와 표기를 확인하고, 찾은 코드는 상세 화면의 별표를 눌러 즐겨찾기에 저장할 수 있습니다.",
      ],
    ],
    privacy: "/apps/fine-studio/privacy",
    terms: "/apps/fine-studio/terms-of-use",
    licenses: [
      {
        name: "chords-db",
        description: "Guitar chord database",
        copyright: "Copyright (c) 2016 David Rubert",
        license: "MIT License",
        url: "https://github.com/tombatossals/chords-db",
        text: chordsDbLicense,
      },
    ],
    screenLabels: [
      "기타 연습의 시작",
      "정밀 튜너",
      "스마트 메트로놈",
      "기타 코드 라이브러리",
      "코드 학습",
      "연습 도구",
      "나만의 설정",
      "앱 미리보기",
    ],
    icon: "https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/4a/bb/91/4abb912b-06a0-00c3-90fb-aa7f869de013/AppIcon-0-0-1x_U007epad-0-1-85-220.png/512x512bb.jpg",
    storeUrl:
      "https://apps.apple.com/kr/app/fine-studio-%ED%8A%9C%EB%8B%9D%EA%B8%B0-%EB%A9%94%ED%8A%B8%EB%A1%9C%EB%86%88-%EC%BD%94%EB%93%9C%EC%82%AC%EC%A0%84/id6758371923?uo=4",
    hero: {
      src: "/assets/apps/fine-studio/hero.webp",
      alt: "Fine Studio의 튜너, 메트로놈, 코드 사전 화면",
    },
    screens: [
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/8f/d1/0e/8fd10e49-051c-d561-89b7-dea06f1fed00/6.5_U00281_U0029-kr.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/fb/1c/7b/fb1c7b8c-ffff-ce7a-349f-b3bdf37b1825/6.5__U00282_U0029-kr.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/1d/45/48/1d454824-44bc-e627-8d91-43f2500d08fd/6.5_U00283_U0029-kr.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/07/02/03/070203b4-5ceb-b788-b832-e756515c4a39/6.5_U00284_U0029-kr.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/f3/37/c6/f337c6f0-837c-946e-73c0-ffbf5b0838bf/6.5_U00285_U0029-kr.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/0a/d7/41/0ad7411d-0bae-4683-cb1b-31ec5182ffa2/6.5_U00286_U0029-kr.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/bc/15/36/bc153606-5ff1-22c3-0630-fdbc883fd150/6.5_U00287_U0029-kr.png/320x480bb.jpg",
      "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/e6/b9/97/e6b99732-c3a7-7b26-9c0e-26d278cd6d0b/6.5_U00288_U0029-kr.png/320x480bb.jpg",
    ],
  },
  {
    slug: "magic-notch",
    name: "Magic Notch",
    eyebrow: "YOUR NOTCH, AT WORK",
    headline: "맥북 노치를,\n가장 가까운 작업 공간으로.",
    description:
      "늘 보던 노치에 마우스를 올리면 음악, 클립보드 기록, 파일 트레이가 바로 펼쳐집니다. 창 정렬, 화면 캡처, 메모, 잠자기 방지, 시스템 모니터 같은 15가지 기능은 필요한 것만 플러그인으로 더하세요. 무료 오픈 소스 Mac 앱입니다.",
    accent: "#7040d8",
    soft: "#f0eaff",
    features: [
      [
        "복사한 것을 다시 찾기",
        "⇧⌘V로 클립보드 기록을 열고, 이미지 속 글자까지 검색하세요. 고정과 태그로 정리하고 ⌘1–⌘9로 바로 붙여넣을 수 있어요. 원하면 macOS 스크린샷도 기록에 넣을 수 있고, 기록은 Mac 안에 암호화해 저장합니다.",
      ],
      [
        "음악과 상태를 한눈에",
        "Music, Spotify는 물론 브라우저의 YouTube까지, 지금 재생 중인 것을 노치에서 보고 조작하세요. 볼륨과 밝기, AirPods 배터리, Wi-Fi 변화도 노치 옆에 잠깐 나타납니다.",
      ],
      [
        "파일은 잠시 노치에",
        "파일을 노치에 끌어다 놓았다가 필요한 앱으로 옮기세요. 노치가 없는 외장 모니터에서는 다이내믹 아일랜드 모양으로 쓸 수 있어요.",
      ],
    ],
    plugins: [
      {
        name: "캡처",
        description:
          "영역·창·전체 화면은 물론 스크롤되는 긴 페이지까지 찍고, 화살표·번호·흐리게로 바로 편집하세요. 소리와 웹캠을 담는 화면 녹화, 글자 인식(OCR), 색상 추출도 됩니다.",
        image: "/assets/apps/magic-notch/plugin-capture.jpg",
      },
      {
        name: "창 정렬",
        description:
          "창을 화면 가장자리나 모서리로 끌면 절반, 4분의 1 크기로 맞춰집니다. ⌃⌥ + 화살표 같은 단축키로 나란히 놓고, 최대화하거나 다른 디스플레이로 보낼 수도 있어요.",
        image: "/assets/apps/magic-notch/plugin-window-snap.jpg",
      },
      {
        name: "압축",
        description:
          "Windows에서도 이름이 깨지지 않는 zip을 만들고, Windows에서 받은 zip의 한글 이름도 제대로 풉니다. 이미 깨진 이름도 되돌려요.",
        image: "/assets/apps/magic-notch/plugin-compress.jpg",
      },
      {
        name: "메뉴 막대 정리",
        description:
          "잘 안 쓰는 메뉴 막대 아이콘을 화살표 하나로 숨기고 다시 꺼내세요. 숨길 앱은 설정에서 고르면 되고, 정해 둔 시간이 지나면 자동으로 다시 숨깁니다. macOS 27에서도 동작합니다.",
        image: "/assets/apps/magic-notch/plugin-menu-bar-tidy.jpg",
      },
      {
        name: "메모",
        description:
          "노치의 메모 버튼이나 어디서든 ⌃⌥N으로 떠오른 생각을 바로 적거나, 마이크 버튼을 눌러 말로 받아 적으세요. 넓은 입력칸에서 긴 메모도 여러 줄로 보며 쓸 수 있어요. 받아쓰기는 Mac 안에서 처리하고, 메모는 Mac에만 저장됩니다.",
        image: "/assets/apps/magic-notch/plugin-memo.jpg",
      },
      {
        name: "잠자기 방지",
        description:
          "끌 때까지, 15분부터 5시간까지, 또는 고른 앱이 실행 중인 동안 Mac이 잠들지 않게 합니다. 배터리가 정한 값 아래로 내려가면 저절로 꺼져요. 시간과 앱 조건은 노치에서 바로 바꿀 수 있어요.",
        image: "/assets/apps/magic-notch/plugin-keep-awake.jpg",
      },
      {
        name: "스톱워치",
        description:
          "스톱워치, 포모도로, 타이머를 노치에서 쓰세요. 노치를 접어도 시간은 계속 흐르고, 접힌 노치 옆에서 남은 시간을 볼 수 있어요. 집중·휴식 시간과 타이머 시간도 노치에서 바로 정해요.",
        image: "/assets/apps/magic-notch/plugin-stopwatch.jpg",
      },
      {
        name: "시스템 모니터",
        description:
          "CPU·GPU·메모리·네트워크·디스크 사용량과 CPU를 많이 쓰는 앱을 노치에서 봅니다. 핀을 누르면 그 값이 접힌 노치 옆에 보여요. 잰 값은 저장하거나 보내지 않아요.",
        image: "/assets/apps/magic-notch/plugin-system-monitor.jpg",
      },
      {
        name: "메뉴 막대 친구",
        description:
          "고양이, 강아지, 기니피그, 로켓 등 9가지 캐릭터가 CPU가 바쁠수록 메뉴 막대에서 빨리 움직입니다. 원래 있던 마법봉에도 이펙트가 생기고, 원하면 CPU 사용률을 숫자로 함께 볼 수 있어요. Magic Notch 1.4 이상이 필요합니다.",
        image: "/assets/apps/magic-notch/plugin-menu-bar-buddy.jpg",
      },
      {
        name: "배터리",
        description:
          "남은 시간, 전력, 온도, 충전 횟수, 최대 용량을 자세히 보고, 정한 충전량에 닿거나 배터리가 낮거나 뜨거우면 알림을 받으세요. 알림 기준은 노치에서 바로 바꿔요.",
        image: "/assets/apps/magic-notch/plugin-battery.jpg",
      },
      {
        name: "파일 변환",
        description:
          "HEIC·WebP·MOV 같은 Mac 사진과 동영상을 어디서나 열리는 JPG·PNG·MP4·GIF로 바꿉니다. 원본은 그대로 두고 새 파일을 만들어요.",
        image: "/assets/apps/magic-notch/plugin-file-convert.jpg",
      },
      {
        name: "키보드 청소",
        description:
          "키보드를 닦는 동안 키 입력을 모두 막아, 어떤 키가 눌려도 아무 일도 일어나지 않게 합니다. 끝낼 때는 트랙패드로 버튼을 누르고 있으면 돼요.",
        image: "/assets/apps/magic-notch/plugin-keyboard-clean.jpg",
      },
      {
        name: "작업 공간",
        description:
          "박수 두 번, 단축키나 메뉴로 일할 때 쓰는 앱들을 한 번에 열고, 정해 둔 화면과 자리에 놓습니다.",
        image: "/assets/apps/magic-notch/plugin-workspace.jpg",
      },
      {
        name: "iPhone 근접 감지",
        description:
          "등록한 iPhone이 가까이 오면 잠든 화면을 깨우고, 작업 공간 플러그인이 있으면 정해 둔 앱을 엽니다. 블루투스 신호 세기만 들어요.",
        image: "/assets/apps/magic-notch/plugin-iphone-proximity.jpg",
      },
      {
        name: "이벤트 사운드",
        description:
          "충전기 연결·해제, 배터리 부족·완충, Thunderbolt·USB 기기 연결, 잠자기 때 고른 소리를 냅니다. macOS 기본 충전음을 끄고 고른 소리만 낼 수도 있어요.",
        image: "/assets/apps/magic-notch/plugin-event-sounds.jpg",
      },
    ],
    faqs: [
      [
        "어떤 Mac에서 사용할 수 있나요?",
        "macOS 26 Tahoe 이상과 Apple Silicon Mac이 필요합니다. 노치가 있는 맥북에 맞춰 만들었고, 노치가 없는 화면에서는 다이내믹 아일랜드 모양으로 나옵니다.",
      ],
      [
        "어떻게 설치하나요?",
        "내려받은 DMG를 열고 Magic Notch를 응용 프로그램 폴더로 끌어 놓은 뒤 실행하세요. Dock이 아니라 메뉴 막대의 마법봉 아이콘에서 실행되고, 처음 켜면 직접 해 보며 배우는 안내가 나옵니다. Developer ID로 서명하고 Apple 공증을 받은 앱입니다.",
      ],
      [
        "앱 언어를 바꿀 수 있나요?",
        "네. 한국어, 영어, 일본어를 포함한 10개 언어를 지원하고, 1.4부터는 설정 → 일반에서 Mac 언어와 다르게 고를 수 있습니다. 앱을 다시 시작하면 플러그인까지 함께 바뀝니다.",
      ],
      [
        "플러그인은 어떻게 설치하나요?",
        "메뉴 막대 아이콘을 오른쪽 클릭해 플러그인 스토어…에서 소개와 스크린샷을 보고 확장 프로그램 설치를 누르세요. 앱을 업데이트하지 않아도 바로 설치되고, Magic Notch 개발자가 서명한 플러그인만 설치됩니다. 손쉬운 사용이나 화면 기록 권한이 필요한 플러그인은 설치 직후 안내 창에서 바로 허용할 수 있어요. 플러그인마다 단축키는 설정 → 단축키에서 정하거나 바꿀 수 있고, 끄거나 제거할 때는 설정 → 플러그인을 이용하세요. 대부분의 플러그인은 Magic Notch 1.3 이상, 메뉴 막대 친구는 1.4 이상이 필요하니, 스토어에 보이지 않으면 앱을 먼저 업데이트하세요.",
      ],
      [
        "어떤 권한이 필요한가요?",
        "붙여넣기와 볼륨·밝기 표시에는 손쉬운 사용 권한을 사용합니다. 재생 정보는 권한 없이 macOS의 지금 재생 중에서 읽고, 자동화 권한은 그 방법을 쓸 수 없을 때 Music·Spotify에서 읽거나 작업 공간 플러그인이 창을 배치할 때만 씁니다. 화면 기록, 마이크, 음성 인식, 카메라, 블루투스는 설치한 플러그인에서 그 기능을 쓸 때만 요청합니다. macOS 스크린샷을 클립보드 기록에 넣기로 하면 스크린샷 저장 폴더(기본은 데스크탑)를 읽을 수 있게 허용해야 합니다. 손쉬운 사용을 허용하지 않아도 클립보드 항목을 고르면 복사되므로 직접 ⌘V로 붙여넣을 수 있습니다.",
      ],
      [
        "예전 버전에서 업데이트하려면 어떻게 하나요?",
        "0.3.0 이후 버전은 업데이트가 나오면 알아서 알려 주고, 메뉴 막대 아이콘을 오른쪽 클릭해 업데이트 확인…으로 바로 받을 수도 있습니다(1.2 이하에서는 그냥 클릭). 또 업데이트 창의 새 기능 안내는 Mac의 언어 설정에 맞춰 보입니다. 0.1.0이나 0.2.0은 앱을 종료하고 새 DMG의 앱으로 한 번 바꿔 넣어 주세요. 설정과 기록은 그대로 남습니다. 매직 기능이나 매직 플러그인을 쓰고 있었다면, 1.3부터는 쓰던 기능에 맞춰 작업 공간·iPhone 근접 감지·이벤트 사운드 플러그인이 설정 그대로 자동으로 설치됩니다.",
      ],
      [
        "플러그인을 설치한 뒤 문제가 생겼어요.",
        "⌥ 키를 누른 채 Magic Notch를 실행하면 플러그인 없이 시작합니다. 설정 → 플러그인에서 문제가 되는 플러그인을 끄거나 제거한 뒤 다시 실행해 보세요.",
      ],
      [
        "복사한 비밀번호도 저장되나요?",
        "비밀번호 관리자가 숨김으로 표시한 항목과 API 키·개인 키로 보이는 내용은 기본 설정에서 저장하지 않습니다. 다만 일반 텍스트로 복사한 비밀번호는 구분하지 못할 수 있으니, 설정에서 앱을 제외하거나 메뉴 막대에서 기록을 일시정지하세요.",
      ],
      [
        "앱과 데이터를 모두 지우고 싶어요.",
        "앱만 휴지통으로 옮기면 클립보드 기록, 메모, 플러그인, 설정은 Mac에 남아서 다시 설치했을 때 그대로 이어집니다. 모두 지우려면 메뉴 막대에서 Magic Notch를 종료하고 앱을 휴지통으로 옮긴 뒤, GitHub README의 삭제 항목에 있는 명령을 터미널에서 실행하세요. 데이터, 플러그인, 설정, 캐시, 키체인의 암호화 키, 권한 기록이 한 번에 지워지고, 다시 설치하면 처음처럼 환영 화면부터 시작합니다. 캡처한 파일은 저장한 폴더에 그대로 남습니다.",
      ],
    ],
    privacy: "/apps/magic-notch/privacy",
    terms: "/apps/magic-notch/terms-of-use",
    screenLabels: [
      "홈",
      "클립보드 기록",
      "노치 옆 상태 표시",
      "다이내믹 아일랜드와 파일 트레이",
      "음악만 보기",
    ],
    icon: "/assets/apps/magic-notch/icon.png",
    storeUrl: null,
    macUrl:
      "https://github.com/Yoy0z-maps/MagicNotch/releases/latest/download/MagicNotch.dmg",
    repoUrl: "https://github.com/Yoy0z-maps/MagicNotch",
    requirements: "macOS 26 이상 · Apple Silicon Mac 전용 · 무료",
    screens: [
      "/assets/apps/magic-notch/home.jpg",
      "/assets/apps/magic-notch/clipboard.jpg",
      "/assets/apps/magic-notch/activities.jpg",
      "/assets/apps/magic-notch/island-tray.jpg",
      "/assets/apps/magic-notch/music-only.jpg",
    ],
  },
  {
    slug: "took",
    unlisted: true,
    name: "툭!",
    nameEn: "Took!",
    eyebrow: "DRAW, GUESS, NUDGE",
    headline: "친구끼리 이어 그리는\n그림 릴레이.",
    description:
      "앞 친구의 그림을 보고, 짐작해서, 다시 그려요. 마지막 친구에게 닿을 때쯤 사자는 해바라기가 되어 있을지도 몰라요. 하루 1~2분이면 친구들과 함께 놀 수 있어요.",
    requirements: "iPhone과 Android로 준비하고 있어요.",
    visualFoot: "시작은 사자였어요.",
    closing: "친구들과 그리기 시작해요.",
    supportOnPage: true,
    licensesUrl: "https://yoy0z-maps.github.io/Took/licenses/",
    accent: "#c4482a",
    soft: "#fff1e6",
    icon: "/assets/apps/took/icon.png",
    storeUrl: null,
    hero: {
      src: "/assets/apps/took/hero.webp",
      alt: "스케치북을 넘길 때마다 졸린 사자가 해로, 다시 꽃으로 바뀌는 그림 릴레이",
    },
    screens: ["battle", "challenge", "games", "share"].map(
      (name) => `/assets/apps/took/ko/${name}.webp`,
    ),
    screenLabels: ["그림 대결", "4초 챌린지", "게임 고르기", "공유 카드"],
    features: [
      [
        "앞 사람의 그림만 보고",
        "제시어는 첫 사람만 알아요. 다음 사람은 앞 그림을 보고 짐작해서 다시 그리고, 마지막 사람이 정답을 맞혀요. 끝나면 스케치북을 넘기며 어디서 달라졌는지 함께 봐요.",
      ],
      [
        "골라 하는 세 가지 게임",
        "같은 제시어로 겨루고 투표하는 그림 대결, 4초씩 이어 그리는 4초 챌린지, 제시어를 모르는 한 명을 찾는 라이어 게임이 있어요.",
      ],
      [
        "기다리다 지치면, 툭!",
        "약속을 잡지 않아도 각자 편한 때에 그리면 돼요. 차례가 멈춰 있으면 툭! 찔러 알려 주세요. 그린 그림은 마이 페이지에 모이고, 홈 화면 위젯에서도 릴레이를 볼 수 있어요.",
      ],
    ],
    faqs: [
      [
        "몇 명부터 할 수 있나요?",
        "릴레이는 두 명부터 시작할 수 있습니다. 4초 챌린지도 두 명, 그림 대결은 세 명, 라이어 게임은 네 명부터입니다.",
      ],
      [
        "친구는 어떻게 초대하나요?",
        "그룹을 만든 뒤 그룹 설정에서 초대 코드나 링크를 보내 주세요. 친구가 앱에서 코드를 넣으면 들어올 수 있습니다. 한 사람이 여러 그룹에 들어갈 수 있습니다.",
      ],
      [
        "다음 제시어는 언제 열리나요?",
        "릴레이를 완성한 다음 날 오전 9시에 열립니다. 시각은 그룹의 지역 시간입니다. 완성할 때까지는 같은 제시어가 이어지니, 차례인 친구를 툭! 찌르거나 오늘은 불참하기를 눌러 주세요.",
      ],
      [
        "다른 언어를 쓰는 친구와도 할 수 있나요?",
        "네. 한국어, 영어, 일본어, 중국어 간체와 번체를 지원합니다. 같은 그룹에서도 제시어는 각자의 언어로 보입니다.",
      ],
      [
        "알림이 오지 않아요.",
        "휴대폰 설정에서 툭! 알림이 켜져 있는지, 그룹 설정에서도 알림이 켜져 있는지 확인해 주세요. 알림은 그룹마다 켜고 끌 수 있습니다.",
      ],
      [
        "불쾌한 그림이나 댓글을 봤어요.",
        "그림, 스토리, 댓글, 사람을 앱에서 신고할 수 있습니다. 신고한 것은 나에게 바로 가려지고, 누가 신고했는지는 상대에게 알리지 않습니다. 상대의 페이지에서 차단할 수도 있습니다.",
      ],
      [
        "툭AI에 그림이나 답을 보내고 싶지 않아요.",
        "방장에게 그룹의 툭AI를 꺼 달라고 하거나, 이메일로 동의를 거둘 수 있습니다. 거둔 뒤에는 내가 그린 판에 툭AI가 참여하지 않고, 내가 적은 답도 보내지 않습니다. 앱은 그대로 쓸 수 있습니다.",
      ],
      [
        "계정을 삭제하고 싶어요.",
        "앱의 마이 페이지 오른쪽 위 설정에 있는 “계정 삭제”에서 직접 지울 수 있습니다. 앱을 쓸 수 없으면 이메일로 요청해 주세요. 가입할 때 쓴 로그인 방법과 닉네임을 함께 적어 주세요.",
      ],
    ],
    privacy: "/apps/took/privacy",
    terms: "/apps/took/terms-of-use",
  },
];
