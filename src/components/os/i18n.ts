import { useCallback } from "react";
import { useSettings } from "./store/settings";
import type { L3, Lang } from "./types";

export const LANGS: { id: Lang; label: string; short: string; locale: string }[] = [
  { id: "ko", label: "한국어", short: "한", locale: "ko-KR" },
  { id: "en", label: "English (US)", short: "en", locale: "en-US" },
  { id: "zh", label: "中文（简体）", short: "中", locale: "zh-CN" },
];

export const localeOf = (lang: Lang) =>
  LANGS.find((l) => l.id === lang)?.locale ?? "en-US";

type Entry = readonly [ko: string, en: string, zh: string];

const S = {
  // shell
  activities: ["활동", "Activities", "活动"],
  showApps: ["프로그램 표시", "Show Applications", "显示应用程序"],
  typeToSearch: ["검색하려면 입력하세요", "Type to search", "键入以搜索"],
  noWindows: ["열린 창이 없습니다", "No open windows", "没有打开的窗口"],
  noResults: ["결과 없음", "No Results Found", "未找到结果"],
  noNotifications: ["알림 없음", "No Notifications", "没有通知"],
  clear: ["지우기", "Clear", "清除"],
  today: ["오늘", "Today", "今天"],
  nowPlaying: ["지금 재생 중", "Now Playing", "正在播放"],
  inputSource: ["입력 소스", "Input Source", "输入源"],
  // places
  home: ["홈", "Home", "主目录"],
  desktop: ["바탕화면", "Desktop", "桌面"],
  documents: ["문서", "Documents", "文档"],
  downloads: ["다운로드", "Downloads", "下载"],
  musicDir: ["음악", "Music", "音乐"],
  pictures: ["사진", "Pictures", "图片"],
  appsDir: ["앱", "Apps", "应用"],
  projectsDir: ["프로젝트", "Projects", "项目"],
  blogDir: ["블로그", "Blog", "博客"],
  tripDir: ["여행", "Trip", "旅行"],
  screenshotsDir: ["스크린샷", "Screenshots", "截图"],
  trash: ["휴지통", "Trash", "回收站"],
  computer: ["컴퓨터", "Computer", "计算机"],
  otherLocations: ["다른 위치", "Other Locations", "其他位置"],
  // apps
  "app.files": ["파일", "Files", "文件"],
  "app.terminal": ["터미널", "Terminal", "终端"],
  "app.music": ["음악", "Music", "音乐"],
  "app.editor": ["텍스트 편집기", "Text Editor", "文本编辑器"],
  "app.docs": ["문서 뷰어", "Document Viewer", "文档查看器"],
  "app.images": ["이미지 뷰어", "Image Viewer", "图像查看器"],
  "app.browser": ["웹 브라우저", "Web Browser", "网页浏览器"],
  "app.settings": ["설정", "Settings", "设置"],
  "app.chess": ["체스", "Chess", "国际象棋"],
  "app.mines": ["지뢰 찾기", "Mines", "扫雷"],
  // file actions
  open: ["열기", "Open", "打开"],
  newFolder: ["새 폴더", "New Folder", "新建文件夹"],
  newFolderE: ["새 폴더…", "New Folder…", "新建文件夹…"],
  newTextFileE: ["새 텍스트 파일…", "New Text File…", "新建文本文件…"],
  newTextFile: ["새 텍스트 파일", "New Text File", "新建文本文件"],
  defaultFileName: ["새 문서.txt", "Untitled Document.txt", "新建文档.txt"],
  folderName: ["폴더 이름", "Folder name", "文件夹名称"],
  fileName: ["파일 이름", "File name", "文件名"],
  create: ["만들기", "Create", "创建"],
  renameE: ["이름 바꾸기…", "Rename…", "重命名…"],
  rename: ["이름 바꾸기", "Rename", "重命名"],
  cut: ["잘라내기", "Cut", "剪切"],
  copy: ["복사", "Copy", "复制"],
  paste: ["붙여넣기", "Paste", "粘贴"],
  moveToTrash: ["휴지통으로 이동", "Move to Trash", "移到回收站"],
  restore: ["복원", "Restore", "还原"],
  deleteForever: ["영구 삭제", "Delete Permanently", "永久删除"],
  emptyTrash: ["휴지통 비우기", "Empty Trash", "清空回收站"],
  emptyTrashQ: [
    "휴지통의 모든 항목을 영구 삭제할까요?",
    "Empty all items from Trash?",
    "清空回收站中的所有项目？",
  ],
  emptyTrashBody: [
    "휴지통의 모든 항목이 영구적으로 삭제됩니다.",
    "All items in the Trash will be permanently deleted.",
    "回收站中的所有项目将被永久删除。",
  ],
  deleteForeverQ: [
    "‘{name}’ 항목을 영구 삭제할까요?",
    "Permanently delete “{name}”?",
    "永久删除“{name}”？",
  ],
  deleteForeverBody: [
    "항목을 영구 삭제하면 복구할 수 없습니다.",
    "If you delete an item, it will be permanently lost.",
    "如果删除项目，它将永久丢失。",
  ],
  cancel: ["취소", "Cancel", "取消"],
  delete: ["삭제", "Delete", "删除"],
  properties: ["속성", "Properties", "属性"],
  openInTerminal: ["터미널에서 열기", "Open in Terminal", "在终端中打开"],
  showDesktopInFiles: ["바탕화면을 파일에서 보기", "Show Desktop in Files", "在文件中显示桌面"],
  changeBackground: ["배경 바꾸기…", "Change Background…", "更换壁纸…"],
  displaySettings: ["디스플레이 설정", "Display Settings", "显示设置"],
  openTrash: ["휴지통 열기", "Open Trash", "打开回收站"],
  newWindow: ["새 창", "New Window", "新建窗口"],
  quit: ["끝내기", "Quit", "退出"],
  undo: ["실행 취소", "Undo", "撤销"],
  emptyFolder: ["폴더가 비어 있습니다", "Folder is Empty", "文件夹为空"],
  trashIsEmpty: ["휴지통이 비어 있습니다", "Trash is Empty", "回收站为空"],
  loadingPhotos: ["사진을 불러오는 중…", "Loading photos…", "正在加载照片…"],
  loadFailed: ["사진을 불러오지 못했습니다", "Couldn't load photos", "无法加载照片"],
  retry: ["다시 시도", "Retry", "重试"],
  items: ["항목 {n}개", "{n} items", "{n} 个项目"],
  selected: ["‘{name}’ 선택됨", "“{name}” selected", "已选中“{name}”"],
  searchFolder: ["현재 폴더에서 검색", "Search current folder", "在当前文件夹中搜索"],
  gridView: ["아이콘 보기", "Grid View", "网格视图"],
  listView: ["목록 보기", "List View", "列表视图"],
  back: ["뒤로", "Back", "后退"],
  forward: ["앞으로", "Forward", "前进"],
  name: ["이름", "Name", "名称"],
  size: ["크기", "Size", "大小"],
  modified: ["수정한 날짜", "Modified", "修改日期"],
  type: ["종류", "Type", "类型"],
  "kind.folder": ["폴더", "Folder", "文件夹"],
  "kind.text": ["일반 텍스트 문서", "Plain text document", "纯文本文档"],
  "kind.pdf": ["PDF 문서", "PDF document", "PDF 文档"],
  "kind.audio": ["MP3 오디오", "MP3 audio", "MP3 音频"],
  "kind.image": ["JPEG 이미지", "JPEG image", "JPEG 图像"],
  "kind.link": ["웹 링크", "Web link", "网页链接"],
  contents: ["내용", "Contents", "内容"],
  location: ["위치", "Location", "位置"],
  created: ["만든 날짜", "Created", "创建日期"],
  permissions: ["권한", "Permissions", "权限"],
  permRO: ["읽기 전용 · 소유자 root", "Read-only · owner root", "只读 · 所有者 root"],
  permRW: ["읽기 및 쓰기 · 소유자 {user}", "Read and write · owner {user}", "读写 · 所有者 {user}"],
  linkTarget: ["링크 대상", "Link target", "链接目标"],
  errEmptyName: ["이름을 입력하세요.", "Name cannot be empty.", "名称不能为空。"],
  errSlash: [
    "이름에 “/” 문자를 사용할 수 없습니다.",
    "Names cannot contain “/”.",
    "名称不能包含“/”。",
  ],
  errDot: [
    "“.”이나 “..”은 이름으로 사용할 수 없습니다.",
    "“.” and “..” are not valid names.",
    "“.”和“..”不是有效的名称。",
  ],
  errExists: [
    "같은 이름의 항목이 이미 있습니다.",
    "An item with that name already exists.",
    "已存在同名项目。",
  ],
  errIntoSelf: [
    "폴더를 자기 자신 안으로 옮길 수 없습니다.",
    "You cannot move a folder into itself.",
    "无法将文件夹移动到其自身内。",
  ],
  errRemoteCopy: [
    "원격 사진은 복사할 수 없습니다.",
    "Remote photos can't be copied.",
    "无法复制远程照片。",
  ],
  movedToTrash: [
    "‘{name}’ 항목을 휴지통으로 이동했습니다",
    "“{name}” moved to the Trash",
    "已将“{name}”移到回收站",
  ],
  restored: ["‘{name}’ 항목을 복원했습니다", "“{name}” restored", "已还原“{name}”"],
  trashEmptied: ["휴지통을 비웠습니다", "Trash emptied", "回收站已清空"],
  // auth
  authTitle: ["인증이 필요합니다", "Authentication Required", "需要认证"],
  "auth.move": [
    "‘{name}’ 항목을 이동하려면 관리자 권한이 필요합니다.",
    "Moving “{name}” requires administrator privileges.",
    "移动“{name}”需要管理员权限。",
  ],
  "auth.rename": [
    "‘{name}’ 항목의 이름을 바꾸려면 관리자 권한이 필요합니다.",
    "Renaming “{name}” requires administrator privileges.",
    "重命名“{name}”需要管理员权限。",
  ],
  "auth.delete": [
    "‘{name}’ 항목을 삭제하려면 관리자 권한이 필요합니다.",
    "Deleting “{name}” requires administrator privileges.",
    "删除“{name}”需要管理员权限。",
  ],
  "auth.create": [
    "‘{name}’ 폴더를 변경하려면 관리자 권한이 필요합니다.",
    "Changing the contents of “{name}” requires administrator privileges.",
    "更改“{name}”的内容需要管理员权限。",
  ],
  "auth.write": [
    "‘{name}’ 파일을 수정하려면 관리자 권한이 필요합니다.",
    "Modifying “{name}” requires administrator privileges.",
    "修改“{name}”需要管理员权限。",
  ],
  authSub: [
    "블로그의 기본 콘텐츠는 시스템 관리자만 변경할 수 있습니다.",
    "The blog's built-in content can only be changed by the system administrator.",
    "博客的内置内容只能由系统管理员更改。",
  ],
  authAdmin: ["관리자", "Administrator", "管理员"],
  password: ["암호", "Password", "密码"],
  authenticate: ["인증", "Authenticate", "认证"],
  authFailed: [
    "죄송합니다. 인증에 실패했습니다. 다시 시도하세요.",
    "Sorry, that didn't work. Please try again.",
    "抱歉，认证失败。请重试。",
  ],
  authGaveUp: ["인증 실패", "Authentication failed", "认证失败"],
  authGaveUpBody: ["작업이 취소되었습니다.", "The operation was cancelled.", "操作已取消。"],
  // session
  powerOff: ["전원 끄기", "Power Off", "关机"],
  powerOffE: ["전원 끄기…", "Power Off…", "关机…"],
  restart: ["다시 시작", "Restart", "重启"],
  restartE: ["다시 시작…", "Restart…", "重启…"],
  logOut: ["로그아웃", "Log Out", "注销"],
  logOutE: ["로그아웃…", "Log Out…", "注销…"],
  lock: ["화면 잠금", "Lock", "锁屏"],
  suspend: ["일시 중단", "Suspend", "挂起"],
  powerOffMsg: [
    "시스템이 {n}초 후에 자동으로 전원이 꺼집니다.",
    "The system will power off automatically in {n} seconds.",
    "系统将在 {n} 秒后自动关机。",
  ],
  restartMsg: [
    "시스템이 {n}초 후에 자동으로 다시 시작됩니다.",
    "The system will restart automatically in {n} seconds.",
    "系统将在 {n} 秒后自动重启。",
  ],
  logoutMsg: [
    "{user}님은 {n}초 후에 자동으로 로그아웃됩니다.",
    "{user} will be logged out automatically in {n} seconds.",
    "{user} 将在 {n} 秒后自动注销。",
  ],
  backToBlog: [
    "전원을 끄면 블로그 첫 화면으로 돌아갑니다.",
    "Powering off returns you to the blog's home page.",
    "关机后将返回博客首页。",
  ],
  // login
  notListed: ["목록에 없습니까?", "Not listed?", "未列出？"],
  loginHint: [
    "힌트: 오늘 날짜 8자리 (YYYYMMDD)",
    "Hint: today's date, 8 digits (YYYYMMDD)",
    "提示：今天的日期，8 位数字（YYYYMMDD）",
  ],
  lockHint: [
    "클릭하거나 아무 키나 눌러 잠금을 해제하세요",
    "Click or press a key to unlock",
    "点击或按任意键解锁",
  ],
  unlock: ["잠금 해제", "Unlock", "解锁"],
  signIn: ["로그인", "Sign In", "登录"],
  welcomeTitle: ["{os}에 오신 것을 환영합니다", "Welcome to {os}", "欢迎使用 {os}"],
  welcomeBody: [
    "바탕화면의 README.txt를 열어 둘러보기를 시작하세요.",
    "Open README.txt on the desktop to get started.",
    "打开桌面上的 README.txt 开始探索。",
  ],
  // quick settings
  wifi: ["Wi‑Fi", "Wi‑Fi", "Wi‑Fi"],
  bluetooth: ["블루투스", "Bluetooth", "蓝牙"],
  powerMode: ["전원 모드", "Power Mode", "电源模式"],
  "power.saver": ["절전", "Power Saver", "节能"],
  "power.balanced": ["균형", "Balanced", "平衡"],
  "power.performance": ["성능", "Performance", "性能"],
  nightLight: ["야간 모드", "Night Light", "夜灯"],
  darkStyle: ["어두운 스타일", "Dark Style", "深色模式"],
  off: ["끔", "Off", "关闭"],
  volume: ["음량", "Volume", "音量"],
  // editor
  save: ["저장", "Save", "保存"],
  readOnly: ["읽기 전용", "Read-Only", "只读"],
  readOnlyBar: [
    "시스템 파일이라 수정할 수 없습니다. 내용을 복사해 새 파일로 저장해 보세요.",
    "This is a system file and can't be modified. Try copying it into a new file.",
    "这是系统文件，无法修改。可以将内容复制到新文件中。",
  ],
  saveChangesQ: [
    "닫기 전에 ‘{name}’ 문서의 변경 사항을 저장할까요?",
    "Save changes to document “{name}” before closing?",
    "关闭前是否保存对文档“{name}”的更改？",
  ],
  saveChangesBody: [
    "저장하지 않으면 변경 사항이 영구적으로 사라집니다.",
    "If you don't save, changes will be permanently lost.",
    "如果不保存，更改将永久丢失。",
  ],
  dontSave: ["저장하지 않고 닫기", "Close without Saving", "不保存直接关闭"],
  saved: ["저장됨", "Saved", "已保存"],
  lnCol: ["{l}행, {c}열", "Ln {l}, Col {c}", "第 {l} 行，第 {c} 列"],
  plainText: ["일반 텍스트", "Plain Text", "纯文本"],
  fileGone: ["파일을 찾을 수 없습니다", "File not found", "找不到文件"],
  // docs / images
  docUnavailable: ["문서를 열 수 없습니다", "Unable to open document", "无法打开文档"],
  zoomIn: ["확대", "Zoom In", "放大"],
  zoomOut: ["축소", "Zoom Out", "缩小"],
  bestFit: ["창에 맞춤", "Best Fit", "适合窗口"],
  rotate: ["회전", "Rotate", "旋转"],
  previous: ["이전", "Previous", "上一个"],
  next: ["다음", "Next", "下一个"],
  // music
  playlist: ["재생 목록", "Playlist", "播放列表"],
  unknownArtist: ["알 수 없는 아티스트", "Unknown Artist", "未知艺术家"],
  artist: ["아티스트", "Artist", "艺术家"],
  copyrightBy: ["음원 저작권 © {name}", "Music © {name}", "音乐版权 © {name}"],
  nothingPlaying: ["재생 중인 곡이 없습니다", "Nothing playing", "未在播放"],
  pickTrack: [
    "재생 목록에서 곡을 선택하세요",
    "Pick a song from the playlist",
    "从播放列表中选择歌曲",
  ],
  missingFile: [
    "파일을 찾을 수 없습니다: {file}",
    "File not found: {file}",
    "找不到文件：{file}",
  ],
  shuffle: ["무작위 재생", "Shuffle", "随机播放"],
  repeat: ["반복", "Repeat", "循环"],
  songs: ["곡 {n}개", "{n} songs", "{n} 首歌曲"],
  play: ["재생", "Play", "播放"],
  pause: ["일시 정지", "Pause", "暂停"],
  // browser
  newTab: ["새 탭", "New Tab", "新标签页"],
  searchOrUrl: [
    "Google 검색 또는 주소 입력",
    "Search Google or enter address",
    "搜索 Google 或输入网址",
  ],
  openExternal: ["새 브라우저 탭에서 열기", "Open in a real browser tab", "在真实浏览器标签页中打开"],
  refused: [
    "{host}에서 연결을 거부했습니다.",
    "{host} refused to connect.",
    "{host} 拒绝了连接请求。",
  ],
  refusedBody: [
    "이 사이트는 보안 정책 때문에 다른 페이지 안에 표시될 수 없습니다.",
    "This site's security policy doesn't allow it to be shown inside another page.",
    "该网站的安全策略不允许在其他页面中显示。",
  ],
  frameHint: [
    "일부 사이트는 보안 정책 때문에 이 창 안에 표시되지 않을 수 있습니다.",
    "Some sites may not display inside this window due to their security policy.",
    "部分网站由于其安全策略，可能无法在此窗口中显示。",
  ],
  reload: ["새로 고침", "Reload", "重新加载"],
  homePage: ["홈", "Home", "主页"],
  blogHome: ["블로그 홈", "Blog Home", "博客首页"],
  tripMap: ["여행 지도", "Trip Map", "旅行地图"],
  projectsPage: ["프로젝트", "Projects", "项目"],
  appsPage: ["앱", "Apps", "应用"],
  // settings
  appearance: ["모양", "Appearance", "外观"],
  style: ["스타일", "Style", "样式"],
  light: ["밝게", "Light", "浅色"],
  dark: ["어둡게", "Dark", "深色"],
  background: ["배경", "Background", "背景"],
  regionLang: ["지역 및 언어", "Region & Language", "区域与语言"],
  language: ["언어", "Language", "语言"],
  langDesc: [
    "메뉴와 창, 콘텐츠에 사용할 언어입니다.",
    "The language used for menus, windows and content.",
    "用于菜单、窗口和内容的语言。",
  ],
  about: ["정보", "About", "关于"],
  sound: ["사운드", "Sound", "声音"],
  outputVolume: ["출력 음량", "Output Volume", "输出音量"],
  deviceName: ["장치 이름", "Device Name", "设备名称"],
  osNameLabel: ["운영 체제 이름", "OS Name", "操作系统名称"],
  osType: ["운영 체제 종류", "OS Type", "操作系统类型"],
  memory: ["메모리", "Memory", "内存"],
  processor: ["프로세서", "Processor", "处理器"],
  windowing: ["창 관리 시스템", "Windowing System", "窗口系统"],
  disk: ["사용 중인 저장 공간", "Storage Used", "已用存储空间"],
  screen: ["화면 해상도", "Resolution", "分辨率"],
  cores: ["{n}코어", "{n} cores", "{n} 核"],
  unknown: ["알 수 없음", "Unknown", "未知"],
  connectedTo: ["{ssid}에 연결됨", "Connected to {ssid}", "已连接到 {ssid}"],
  wifiOff: ["Wi‑Fi가 꺼져 있습니다", "Wi‑Fi is off", "Wi‑Fi 已关闭"],
  btNone: [
    "블루투스 장치를 찾고 있습니다…",
    "Searching for Bluetooth devices…",
    "正在搜索蓝牙设备…",
  ],
  btOff: ["블루투스가 꺼져 있습니다", "Bluetooth is turned off", "蓝牙已关闭"],
  resetData: ["내 파일 초기화", "Reset My Files", "重置我的文件"],
  resetDataDesc: [
    "직접 만든 폴더와 파일은 이 브라우저에만 저장됩니다.",
    "Folders and files you create are stored only in this browser.",
    "你创建的文件夹和文件仅保存在此浏览器中。",
  ],
  resetDone: ["내 파일을 초기화했습니다", "Your files were reset", "已重置你的文件"],
  // games
  newGame: ["새 게임", "New Game", "新游戏"],
  playAgain: ["다시 하기", "Play Again", "再来一局"],
  undoMove: ["무르기", "Undo Move", "悔棋"],
  flipBoard: ["보드 뒤집기", "Flip Board", "翻转棋盘"],
  vsComputer: ["컴퓨터와 대전", "vs Computer", "人机对战"],
  twoPlayers: ["2인 대전", "Two Players", "双人对战"],
  playWhite: ["백으로 플레이", "Play as White", "执白"],
  playBlack: ["흑으로 플레이", "Play as Black", "执黑"],
  difficulty: ["난이도", "Difficulty", "难度"],
  easy: ["쉬움", "Easy", "简单"],
  normal: ["보통", "Normal", "普通"],
  hard: ["어려움", "Hard", "困难"],
  white: ["백", "White", "白方"],
  black: ["흑", "Black", "黑方"],
  whiteToMove: ["백 차례", "White to move", "白方走棋"],
  blackToMove: ["흑 차례", "Black to move", "黑方走棋"],
  thinking: ["컴퓨터가 생각 중…", "Computer is thinking…", "电脑思考中…"],
  check: ["체크!", "Check!", "将军！"],
  checkmateWin: ["체크메이트! {side} 승리", "Checkmate! {side} wins", "将死！{side}获胜"],
  youWin: ["승리했습니다!", "You win!", "你赢了！"],
  youLose: ["패배했습니다", "You lost", "你输了"],
  stalemate: ["스테일메이트 — 무승부", "Stalemate — draw", "逼和 — 平局"],
  drawMaterial: ["기물 부족 — 무승부", "Insufficient material — draw", "子力不足 — 平局"],
  draw50: ["50수 규칙 — 무승부", "Fifty-move rule — draw", "五十步规则 — 平局"],
  draw: ["무승부", "Draw", "平局"],
  moves: ["기보", "Moves", "棋谱"],
  promoteTo: ["승진할 기물을 고르세요", "Promote to", "选择升变棋子"],
  beginner: ["초급", "Beginner", "初级"],
  intermediate: ["중급", "Intermediate", "中级"],
  expert: ["고급", "Expert", "高级"],
  minesWon: ["지뢰를 모두 찾았습니다!", "You cleared the field!", "你扫清了雷区！"],
  minesLost: ["펑! 지뢰를 밟았습니다", "Boom! You hit a mine", "砰！你踩到地雷了"],
  seconds: ["{s}초", "{s}s", "{s} 秒"],
  bestTime: ["최고 기록", "Best", "最佳"],
  newRecord: ["새 기록!", "New record!", "新纪录！"],
  minesHelp: [
    "왼쪽 클릭: 열기 · 오른쪽 클릭: 깃발 · 숫자 클릭: 주변 열기",
    "Left-click to reveal · Right-click to flag · Click a number to clear around it",
    "左键：翻开 · 右键：插旗 · 点击数字：翻开周围",
  ],
} as const satisfies Record<string, Entry>;

export type TKey = keyof typeof S;
export type TVars = Record<string, string | number>;

const IDX: Record<Lang, number> = { ko: 0, en: 1, zh: 2 };

export function translate(lang: Lang, key: TKey, vars?: TVars) {
  let text: string = S[key][IDX[lang]];
  if (vars)
    for (const [k, v] of Object.entries(vars))
      text = text.split(`{${k}}`).join(String(v));
  return text;
}

/** Translate outside React (event handlers, stores). */
export const tr = (key: TKey, vars?: TVars) =>
  translate(useSettings.getState().lang, key, vars);

export function useT() {
  const lang = useSettings((s) => s.lang);
  return useCallback(
    (key: TKey, vars?: TVars) => translate(lang, key, vars),
    [lang],
  );
}

export const useLang = () => useSettings((s) => s.lang);

export const pick = (value: L3, lang: Lang) => value[lang];
export const l3 = (ko: string, en: string, zh: string): L3 => ({ ko, en, zh });
