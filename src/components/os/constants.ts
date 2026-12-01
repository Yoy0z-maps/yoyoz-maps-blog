export const TOPBAR_H = 32;
export const DOCK_W = 68;

export const USER = "yoy0z";
export const HOST = "yoy0z-os";
export const FULL_NAME = "John Han";
export const OS_NAME = "Yoy0z OS";
export const OS_VERSION = "26.12 LTS";
export const OS_CODENAME = "Curious Coder";
export const AVATAR = "/assets/images/johnhan.jpg";
export const LOGIN_SOUND = "/assets/sounds/boot.wav";

export const STORAGE_KEY = "yoy0z-os:fs:v1";
export const SETTINGS_KEY = "yoy0z-os:settings:v1";

export type Track = {
  id: string;
  title: string;
  file: string;
  src: string;
  colors: [string, string];
  /** Copyright holder shown in the player, notifications and file properties. */
  artist?: string;
};

const track = (
  id: string,
  title: string,
  colors: [string, string],
  artist?: string,
): Track => ({
  id,
  title,
  file: `${id}.mp3`,
  src: `/assets/music/${id}.mp3`,
  colors,
  artist,
});

export const TRACKS: Track[] = [
  track("kickback", "Kickback", ["#E95420", "#77216F"], "Kenshi Yonezu"),
  track("hero", "Hero", ["#F6A21E", "#C7162B"], "Kotaro Oshio"),
  track("first_step", "First Step", ["#2E8BC0", "#0E2A47"], "Sungha Jung"),
  track("just_funky", "Just Funky", ["#B04CD6", "#1F1147"], "Tomo Fujita"),
  track("canon", "Canon", ["#E8C39E", "#6E3B23"], "JerryC"),
  track("spain", "Spain", ["#F25C54", "#F7B267"], "Yohan Kim"),
  track("pit_a_pat", "Pit-a-Pat", ["#FF7EB3", "#7A3E9D"], "Sungha Jung"),
];

export type Wallpaper = {
  id: string;
  name: string;
  css: string;
  dark?: boolean;
};

export const WALLPAPERS: Wallpaper[] = [
  {
    id: "aubergine",
    name: "Aubergine",
    css: "radial-gradient(120% 90% at 100% 0%, rgba(119,33,111,0.9) 0%, transparent 55%), radial-gradient(95% 85% at 0% 100%, rgba(233,84,32,0.95) 0%, rgba(233,84,32,0.35) 35%, transparent 62%), radial-gradient(55% 55% at 72% 82%, rgba(255,140,60,0.32), transparent 62%), linear-gradient(135deg, #2c001e 0%, #3d0c2f 45%, #1a0012 100%)",
  },
  {
    id: "ember",
    name: "Ember",
    css: "radial-gradient(80% 70% at 50% 120%, #ff7a3d 0%, #e95420 25%, transparent 60%), radial-gradient(70% 60% at 10% 10%, rgba(255,186,120,0.35), transparent 60%), linear-gradient(180deg, #1b0b10 0%, #3a1016 60%, #5a1a12 100%)",
  },
  {
    id: "midnight",
    name: "Midnight",
    css: "radial-gradient(90% 80% at 85% 15%, rgba(70,110,255,0.55) 0%, transparent 55%), radial-gradient(70% 70% at 10% 90%, rgba(150,60,220,0.5) 0%, transparent 60%), linear-gradient(160deg, #050a1f 0%, #0d1436 50%, #170b2e 100%)",
  },
  {
    id: "mint",
    name: "Mint",
    css: "radial-gradient(90% 80% at 0% 0%, rgba(120,230,190,0.6) 0%, transparent 55%), radial-gradient(80% 80% at 100% 100%, rgba(30,120,140,0.8) 0%, transparent 60%), linear-gradient(135deg, #0c3b3a 0%, #13524a 50%, #0a2a33 100%)",
  },
  {
    id: "dawn",
    name: "Dawn",
    css: "radial-gradient(100% 80% at 80% 10%, #ffd7b5 0%, transparent 55%), radial-gradient(90% 80% at 0% 100%, #f7a072 0%, transparent 60%), linear-gradient(160deg, #fbe3d4 0%, #f3b8a0 55%, #d97b6c 100%)",
  },
  {
    id: "glass",
    name: "Glass",
    css: "url(/assets/images/liquid-glass-bg.jpg) center / cover no-repeat, #222",
  },
];

/** Hosts that refuse to be shown inside an iframe (X-Frame-Options / CSP). */
export const FRAME_BLOCKED_HOSTS = [
  "github.com",
  "npmjs.com",
  "apps.apple.com",
  "play.google.com",
  "duckduckgo.com",
  "x.com",
  "twitter.com",
  "facebook.com",
  "instagram.com",
  "linkedin.com",
];
