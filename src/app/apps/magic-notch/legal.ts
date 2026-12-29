import type { LegalDocument } from "@/components/apps/LegalSections";

// Describes release 1.4.0 and its plugins (capture, windowsnap, compress, menubartidy, memo, keepawake, stopwatch,
// systemmonitor, buddy, battery, convert, keyclean, workspace, proximity, eventsounds). magic is retired in 1.3.
// Plugins are released separately from the app: update this when either one adds a network request,
// a permission or stored data.
export const privacyPolicy: LegalDocument = {
  title: "개인정보처리방침",
  summary:
    "Magic Notch는 이용자의 개인정보를 수집하지 않습니다. 계정, 광고, 사용 통계 수집이 없으며, 앱과 플러그인이 다루는 데이터는 이용자의 Mac 안에만 저장됩니다.",
  announcedAt: "2026년 12월 23일",
  effectiveAt: "2026년 12월 23일",
  sections: [
    {
      title: "1. 수집하는 개인정보",
      paragraphs: [
        "개발자는 앱과 플러그인을 통해 어떤 개인정보도 수집하거나 전송받지 않습니다. 앱의 데이터를 받는 개발자 서버도 없습니다.",
      ],
    },
    {
      title: "2. Mac 안에 저장되는 데이터",
      paragraphs: [
        "아래 데이터는 기능 제공을 위해 이용자의 Mac에만 저장되며, 개발자는 볼 수 없습니다. 재생 중인 곡의 정보와 앨범 아트는 macOS의 지금 재생 중에서 읽어 노치에 보여 주기만 하고 저장하지 않습니다.",
      ],
      bullets: [
        "클립보드 기록: 복사한 텍스트·이미지·파일 정보와 이미지에서 인식한 글자. 설정에서 켜면 macOS로 찍은 스크린샷도 함께 넣습니다(기본 꺼짐). AES-256-GCM으로 암호화해 저장하고, 암호화 키는 macOS 키체인에 보관합니다.",
        "파일 트레이: 올려 둔 파일의 위치. 파일 자체를 복사하거나 옮기지 않습니다.",
        "캡처와 화면 녹화(캡처 플러그인): 이용자가 지정한 폴더에 일반 파일로 저장합니다. 기본 폴더는 데스크탑입니다. 캡처한 이미지는 기본 설정에서 클립보드에도 복사되므로 클립보드 기록에 남을 수 있습니다.",
        "메모(메모 플러그인): 이용자가 적은 메모와 작성·수정 시각. ~/Library/Application Support/MagicNotch/Memo 폴더에 이용자 계정만 읽을 수 있는 파일로 저장하며, 암호화하지 않으므로 비밀번호 같은 민감한 내용은 적지 않기를 권합니다. 텍스트 파일로 내보내면 이용자가 고른 위치에 저장됩니다.",
        "파일 변환(파일 변환 플러그인): 바꾼 파일을 원본 옆이나 이용자가 고른 폴더에 새로 만듭니다. 원본은 바꾸지 않고, 사진의 위치 정보는 기본 설정에서 지웁니다.",
        "시스템 모니터, 메뉴 막대 친구, 배터리 플러그인이 읽는 사용량·배터리 정보는 화면에 보여 주기만 하고 저장하지 않습니다.",
        "설정: 화면 모양, 앱 언어, 단축키, 제외한 앱, 위쪽 막대에 넣은 앱, 메뉴 막대 정리에서 고른 숨길 앱, 잠자기 방지의 앱 조건, 작업 공간의 앱 배치, iPhone 근접 감지에 등록한 iPhone 등 앱과 플러그인의 설정값",
        "이벤트 사운드 플러그인에서 macOS 기본 충전음 끄기를 켜면 macOS의 충전음 설정(com.apple.PowerChime)을 바꿉니다. 이 설정을 끄거나 플러그인을 끄면 되돌립니다.",
      ],
    },
    {
      title: "3. 클립보드 기록의 보호",
      paragraphs: [
        "비밀번호 관리자가 숨김으로 표시한 항목과 API 키·개인 키로 보이는 내용은 기본 설정에서 저장하지 않습니다. 모든 민감한 내용을 자동으로 구분할 수는 없으므로, 필요하면 설정에서 특정 앱을 제외하거나 메뉴 막대에서 기록을 일시정지해 주세요.",
      ],
    },
    {
      title: "4. macOS 권한",
      paragraphs: [
        "각 권한은 해당 기능에만 사용하며, 시스템 설정에서 언제든지 철회할 수 있습니다. 화면 기록, 마이크, 음성 인식, 카메라, 블루투스는 플러그인에서만 사용합니다.",
      ],
      bullets: [
        "손쉬운 사용: 앞에 있는 앱에 붙여넣기, 볼륨·밝기를 노치에 표시, 창 정렬, 작업 공간의 창 배치, 메뉴 막대 정리의 아이콘 위치 읽기(macOS 27), 캡처의 자동 스크롤과 녹화 중 키 입력 표시, 키보드 청소 중 키 입력 막기. 키 입력 표시는 기본으로 꺼져 있으며, 켜면 누른 키가 녹화 영상에 담깁니다. 키보드 청소는 누른 키를 막기만 하고 기록하지 않습니다.",
        "자동화: 작업 공간의 창 배치. macOS의 지금 재생 중을 읽을 수 없을 때만 Music·Spotify의 재생 정보와 앨범 아트 읽기, 재생 조작",
        "화면 기록: 캡처 플러그인의 화면 캡처와 녹화, 글자 인식, 색상 추출. 글자 인식은 Mac 안에서 처리합니다.",
        "마이크: 화면 녹화에 마이크 소리 넣기(캡처), 메모 받아쓰기(메모), 박수 감지를 위한 소리 크기 확인(작업 공간). 받아쓰기와 박수 감지는 소리를 녹음하거나 저장하지 않습니다.",
        "음성 인식: 메모 받아쓰기. 말한 내용은 Mac 안에서 글자로 바꾸며, 소리나 글자를 보내지 않습니다.",
        "카메라: 화면 녹화에 웹캠 화면 넣기(캡처), 손 제스처를 위한 손 위치 확인(작업 공간). 손 제스처는 영상을 저장하지 않습니다.",
        "블루투스: 등록한 iPhone이 가까이 있는지 확인(iPhone 근접 감지). 주변 기기의 신호 세기만 확인하고, 등록한 iPhone 말고는 기기 정보를 저장하지 않으며 위치도 저장하지 않습니다.",
        "파일 및 폴더: macOS 스크린샷을 클립보드 기록에 넣기로 하면 스크린샷 저장 폴더(기본은 데스크탑)를 읽습니다. 스크린샷 파일만 열고 다른 파일은 열지 않습니다.",
      ],
    },
    {
      title: "5. 네트워크 연결",
      paragraphs: [
        "앱은 아래 경우에만 외부 서버에 연결합니다. 이때 일반적인 인터넷 연결과 마찬가지로 IP 주소와 앱 버전 같은 접속 정보가 해당 사업자에게 전달될 수 있으며, 각 사업자의 방침에 따라 처리됩니다. 클립보드 기록, 파일, 캡처한 내용은 전송하지 않습니다.",
      ],
      bullets: [
        "GitHub: 하루 한 번 새 버전과 플러그인 목록 확인, 플러그인 스토어의 스크린샷 표시, 플러그인과 업데이트 내려받기. 앱의 자동 확인은 설정 → 정보에서, 플러그인 업데이트의 자동 내려받기는 설정 → 플러그인에서 끌 수 있습니다. 플러그인 목록은 자동 내려받기를 꺼도 확인합니다.",
        "Spotify: macOS의 지금 재생 중을 읽을 수 없어 Spotify에서 직접 재생 정보를 읽을 때만 앨범 아트 내려받기. 앨범 아트를 찾기 위해 재생 중인 곡의 ID를 보낼 수 있습니다.",
        "Apple: 메모 받아쓰기를 한 언어로 처음 쓸 때 macOS가 그 언어의 받아쓰기 모델을 Apple에서 내려받습니다. 말한 내용은 보내지 않습니다.",
      ],
      links: [
        {
          label: "GitHub 개인정보 보호 안내",
          url: "https://docs.github.com/ko/site-policy/privacy-policies/github-general-privacy-statement",
        },
        {
          label: "Apple 개인정보 처리방침",
          url: "https://www.apple.com/kr/legal/privacy/kr/",
        },
        {
          label: "Spotify 개인정보 처리방침",
          url: "https://www.spotify.com/kr-ko/legal/privacy-policy/",
        },
      ],
    },
    {
      title: "6. 데이터 삭제",
      paragraphs: [
        "앱을 휴지통으로 옮겨도 저장된 데이터는 Mac에 남습니다. 모두 지우려면 앱을 종료한 뒤 아래 항목을 삭제해 주세요. GitHub README의 삭제 항목에 있는 명령을 터미널에서 실행하면 한 번에 지워집니다. 캡처와 녹화 파일은 저장한 폴더에서 직접 지워 주세요.",
      ],
      bullets: [
        "~/Library/Application Support/MagicNotch 폴더: 클립보드 기록, 파일 트레이, 메모, 설치한 플러그인",
        "macOS 기본 충전음: 이벤트 사운드에서 꺼 두었다면 앱을 지우기 전에 그 설정을 끄거나, 터미널에서 defaults delete com.apple.PowerChime ChimeOnAllHardware 실행",
        "앱과 플러그인 설정: 터미널에서 defaults delete app.magicnotch.MagicNotch 실행",
        "키체인 접근의 “Magic Notch 클립보드 암호화 키” 항목",
        "권한 기록: 터미널에서 tccutil reset All app.magicnotch.MagicNotch 실행",
        "~/Library/Caches, ~/Library/HTTPStorages, ~/Library/WebKit에서 이름이 app.magicnotch.MagicNotch로 시작하는 항목: 외부 서버에 연결할 때 macOS가 보관한 임시 파일과 쿠키",
      ],
    },
    {
      title: "7. 문의와 피드백",
      paragraphs: [
        "이용자가 직접 이메일이나 웹사이트의 피드백 양식을 보내는 경우에만, 보낸 내용과 이메일 주소(선택), 첨부한 스크린샷, 브라우저 정보를 받아 답변과 오류 확인에 사용합니다. 피드백 양식의 내용은 Discord를 통해 개발자에게 전달됩니다. 보낸 내용의 삭제를 원하면 아래 이메일로 요청해 주세요.",
      ],
    },
    {
      title: "8. 방침의 변경",
      paragraphs: [
        "기능이 바뀌어 처리하는 데이터나 외부 연결이 달라지면 이 페이지를 수정하고 시행일을 갱신합니다.",
      ],
    },
  ],
};
