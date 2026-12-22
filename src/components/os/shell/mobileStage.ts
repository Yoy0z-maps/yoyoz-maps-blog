"use client";

import type { MouseEvent, PointerEvent } from "react";
import { useUi } from "../store/ui";
import { closeGuards, useWm } from "../store/wm";
import type { AppId, WinState } from "../types";
import { Spring } from "./spring";

/*
 * The home bar of the mobile shell. A finger on it moves the real app windows, as on iOS: up goes
 * home, up and hold opens the app switcher, sideways goes to the app used before or after this one.
 *
 * The stores say which app or screen is open and React renders that at rest. This module draws what
 * happens in between, straight onto the elements, and takes its styles off again when it is done.
 */

/** Space between two full-size apps while swiping from one to the other. */
const GAP = 26;
/** Largest size of a card in the switcher, and the room kept for its name above and the hint below. */
const CARD = 0.688;
const LABEL = 44;
const HINT = 36;
/** Corner radius of a window that has left its place. */
const CORNER = 40;
/** Size of the icon a window turns into on its way home. */
export const GLYPH = 58;
/** How far a finger may wander and still be tapping. */
const TAP = 8;

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Gives way less and less the further it is pulled. */
const rubber = (d: number, room: number) =>
  Math.sign(d) * room * (1 - 1 / ((Math.abs(d) * 0.55) / room + 1));

/*
 * The numbers from here to `outcome` were measured on the home bar of iOS 27, as fractions of the screen.
 */

/** How much smaller an app has become once it is lifted this far. */
const shrink = (lift: number) => {
  const s = 1.43 * lift;
  return s < 0.5 ? s : 0.5 + (s - 0.5) / (1 + 1.8 * (s - 0.5));
};
/** How far its middle has gone up by then. Together they keep its lower edge at the finger. */
const RISE = 0.28;

/*
 * In the switcher each card is about three times as far from the left as the one behind it, and a
 * little larger. `along` is the middle of the card `d` places after the front one, and `placeAt` the
 * place of a card with its middle there.
 */
const along = (d: number) => 0.286 + 0.287 * Math.exp(1.06 * d);
const placeAt = (x: number) => {
  const u = (x - 0.286) / 0.287;
  // Cards hardly move any more at the far left, so from there on the finger scrolls evenly.
  return (u > 0.2 ? Math.log(u) : Math.log(0.2) + u / 0.2 - 1) / 1.06;
};
const depth = (d: number) => 1 + 0.015 * d;
/** How far a finger moves the front card for one place, as a fraction of the width. */
const STEP = 0.287 * 1.06;
/** The front card is right of the centre, but the oldest and the newest come to rest in it. */
const CENTRE = placeAt(0.5);

type Point = { t: number; x: number; y: number };

/** Speed of the last moments in px/ms, up and right positive. A finger that has stopped has none. */
function speed(trail: Point[], now: number, span: number) {
  const to = trail[trail.length - 1];
  // A slow phone may report only a few points of a quick swipe, so the one before is always good enough.
  const from = trail.find((p) => p !== to && now - p.t <= span) ?? trail[trail.length - 2];
  if (!from || now - to.t > span) return { vx: 0, vy: 0 };
  const dt = Math.max(8, now - from.t);
  return { vx: (to.x - from.x) / dt, vy: (from.y - to.y) / dt };
}

/** What letting go of the bar does. Distances are fractions of the screen, speeds as in `speed`. */
export function outcome(swipe: {
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  width: number;
  /** Whether there is an app to go to on either side. */
  older: boolean;
  newer: boolean;
}): "older" | "newer" | "home" | "switcher" | "back" {
  const { dx, dy, vx, vy, width, older, newer } = swipe;
  const lifted = dy > 0.06;
  if (lifted && vy > 0.3 && vy > Math.abs(vx) / 2) return "home";
  // Along the bottom edge it may also be a slow swipe, higher up only a flick goes sideways.
  if (Math.abs(dx) > 0.17 && (!lifted || Math.abs(vx) > 0.3)) {
    const reach = dx + (vx * 160) / width;
    if (reach > 0.35 && older) return "older";
    if (reach < -0.35 && newer) return "newer";
  }
  return lifted && vy > -0.3 ? "switcher" : "back";
}

/** Centre and size of a window on screen. `icon` runs from 0, a window, to 1, its app icon. */
type Pose = { x: number; y: number; scale: number; icon: number; opacity: number };
const PRECISION: Pose = { x: 0.3, y: 0.3, scale: 0.0005, icon: 0.004, opacity: 0.004 };
const KEYS = Object.keys(PRECISION) as (keyof Pose)[];

type Card = { id: string; app: AppId; el: HTMLElement } & Record<keyof Pose, Spring>;

type Drag = {
  pointer: number;
  /** The switcher card it started on. */
  card?: Card;
  /** What the finger moves. Nothing yet while it may still be a tap. */
  moves: "bar" | "deck" | "card" | "exit" | null;
  x0: number;
  y0: number;
  x: number;
  y: number;
  /** Where the deck was, and the place in it of the card that stays under the finger. */
  scroll0: number;
  place0: number;
  movedAt: number;
  trail: Point[];
};

/** Response in ms and damping of a window on its way to each resting place. */
const SETTLE = { app: [400, 0.95], home: [430, 0.84], switcher: [420, 0.9] } as const;

type Elements = {
  /** The home screen, a child of the OS root like the windows are. */
  home: HTMLElement;
  /** Darkens the wallpaper behind the windows. */
  scrim: HTMLElement;
  /** The status bar and the strip with the home bar. */
  top: HTMLElement;
  bottom: HTMLElement;
  /** Swiping up on the home screen itself. */
  onHome: () => void;
};

export let stage: ReturnType<typeof createStage> | null = null;

export function mountStage(elements: Elements) {
  const mounted = createStage(elements);
  stage = mounted;
  return () => {
    mounted.unmount();
    if (stage === mounted) stage = null;
  };
}

/** For everything a swipe can start on: the bar, and the cards and backdrop of the switcher. */
export const swipeHandlers = {
  onPointerDown: (e: PointerEvent<HTMLElement>) => stage?.down(e),
  onPointerMove: (e: PointerEvent<HTMLElement>) => stage?.move(e),
  onPointerUp: (e: PointerEvent<HTMLElement>) => stage?.up(e),
  onPointerCancel: (e: PointerEvent<HTMLElement>) => stage?.cancel(e),
};

function createStage({ home, scrim, top, bottom, onHome }: Elements) {
  const root = home.parentElement as HTMLElement;
  let phase: "rest" | "drag" | keyof typeof SETTLE = "rest";
  let width = 0;
  let height = 0;
  /** Scale and height of the cards in the switcher. */
  let size = CARD;
  let deckY = 0;
  /** Oldest to newest. The order holds until everything rests, so swiping back and forth works. */
  let cards: Card[] = [];
  /** Cards thrown out of the switcher that are still leaving the screen. */
  let leaving: Card[] = [];
  /** Index of the app in front. One past the newest card is the home screen. */
  let front = 0;
  let drag: Drag | null = null;
  let held = false;
  /** On the way home the other cards fade where they are, unless they had only been peeking in. */
  let fading = false;
  let flying: { card: Card; icon: HTMLElement | null } | null = null;
  /** The next targets are a new destination to spring to, not the same one moving along. */
  let rebase = false;
  /** Windows may have opened or closed behind the switcher. */
  let changed = false;
  /** The store change being announced is our own. */
  let committing = false;
  /** Reduced motion: follow the finger, but jump to the result. */
  let calm = false;
  /** What led up to the next click. */
  let pressed = false;
  let dragged = false;
  let lastIcon: Element | null = null;
  let frame = 0;
  let last = 0;
  let promotion = 0;
  /** Runs while a wheel is scrolling the deck. */
  let wheelEnd = 0;
  const homeIn = new Spring(1);
  const labels = new Spring(0);
  /** The front card of the switcher, and how far the deck has been scrolled to it. */
  let middle = 0;
  const scroll = new Spring(0);

  /* ------------------------------ geometry ------------------------------ */

  function measure() {
    width = root.clientWidth;
    height = root.clientHeight;
    const head = top.offsetHeight + LABEL;
    const room = height - head - bottom.offsetHeight - HINT;
    size = Math.min(CARD, room / height);
    deckY = head + room / 2;
    root.style.setProperty("--card", `${size}`);
  }

  /** Where the deck comes to rest with a card in front. */
  const stop = (i: number) => (i <= 0 || i >= cards.length - 1 ? i - CENTRE : i);
  const newest = () => Math.max(0, cards.length - 1);
  /** How many places a card is after the front one. */
  const place = (i: number) => i - (phase === "switcher" ? scroll.value : Math.min(front, cards.length - 1));
  /** Height at which a card has left over the top of the screen. */
  const outside = () => (-height * size) / 2;
  const zoom = () => 0.94 + 0.06 * homeIn.value;

  /** Where the finger holds the front app, by the point it touched, and how far the ones next to it stay away. */
  function grip({ x0, y0, x, y }: Drag) {
    const lift = Math.max(0, y0 - y) / height;
    const scale = 1 - shrink(lift);
    let dx = x - x0;
    if (!cards[front - Math.sign(dx)]) dx = mix(rubber(dx, width), dx, clamp(lift / 0.1));
    return {
      x: x0 + dx - (x0 - width / 2) * scale,
      y: height / 2 - RISE * lift * height,
      scale,
      // On a straight swipe up they are out of sight until the finger pauses.
      apart: held ? 0 : 0.5 * width * clamp(lift / 0.12) * clamp(1 - Math.abs(dx) / (0.25 * width)),
    };
  }

  /** The home screen icon a window came from, or another one of the same app on the visible page. */
  function iconOf(app: AppId) {
    const visible = Array.from(home.querySelectorAll(`[data-icon="${app}"]`)).filter((icon) => {
      const { left, right } = icon.getBoundingClientRect();
      return left + right > 0 && left + right < width * 2;
    });
    const icon = visible.find((el) => el === lastIcon) ?? visible[0];
    return (icon?.firstElementChild as HTMLElement | null | undefined) ?? null;
  }

  function landing(icon: HTMLElement | null): Pose {
    if (!icon) return { x: width / 2, y: height / 2, scale: 0.3, icon: 0, opacity: 0 };
    const at = icon.getBoundingClientRect();
    const screen = home.getBoundingClientRect();
    const cx = screen.left + screen.width / 2;
    const cy = screen.top + screen.height / 2;
    return {
      // The home screen is still zooming in, so aim for where the icon ends up.
      x: cx + (at.left + at.width / 2 - cx) / zoom(),
      y: cy + (at.top + at.height / 2 - cy) / zoom(),
      scale: icon.offsetWidth / Math.min(width, height),
      icon: 1,
      opacity: 1,
    };
  }

  function pose(card: Card, i: number): Pose {
    const shown = { icon: 0, opacity: 1 };
    if (phase === "switcher") {
      const d = place(i);
      const up = drag ? drag.y0 - drag.y : 0;
      const lift =
        drag?.moves === "exit"
          ? 0.5 * rubber(up, height)
          : drag?.moves === "card" && drag.card === card
            ? Math.max(up, 0.4 * rubber(up, height))
            : 0;
      return { x: along(d) * width, y: deckY - lift, scale: size * depth(d), ...shown };
    }
    if (phase === "drag" && drag) {
      const { x, y, scale, apart } = grip(drag);
      const d = i - front;
      return { x: x + d * scale * (width + GAP) + Math.sign(d) * apart, y, scale, ...shown };
    }
    if (flying?.card === card) return landing(flying.icon);
    if (phase === "home" && fading)
      return { x: card.x.target, y: card.y.target, scale: card.scale.target, icon: 0, opacity: 0 };
    return { x: width / 2 + (i - front) * (width + GAP), y: height / 2, scale: 1, ...shown };
  }

  /* ------------------------------ animation ------------------------------ */

  function run() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    const dt = clamp(now - last, 1, 48);
    last = now;
    if (changed) sync();
    if (phase === "drag") watchPause(now);
    aim();
    const moving = advance(dt);
    if (phase === "rest") return;
    draw();
    frame = moving || changed || drag?.moves ? requestAnimationFrame(tick) : 0;
    if (!frame && phase !== "switcher") clean();
  }

  /** Pausing on the way up brings in the other apps; going back down sends them away again. */
  function watchPause(now: number) {
    if (!drag) return;
    const { vx, vy } = speed(drag.trail, now, 60);
    if (Math.hypot(vx, vy) > 0.08) drag.movedAt = now;
    const lift = (drag.y0 - drag.y) / height;
    const next = held ? lift > 0.04 : lift > 0.06 && now - drag.movedAt > 80;
    if (next === held) return;
    held = next;
    rebase = true;
  }

  function aim() {
    const put = (spring: Spring, target: number) => {
      if (rebase) spring.target = target;
      else spring.carry(target);
    };
    if (drag?.moves === "deck") {
      const at = drag.scroll0 + drag.place0 - placeAt(along(drag.place0) + (drag.x - drag.x0) / width);
      const inside = clamp(at, stop(0), stop(newest()));
      scroll.jump(inside + rubber(at - inside, 1));
    } else if (!wheelEnd) scroll.target = stop(middle);
    const poses = cards.map(pose);
    cards.forEach((card, i) => KEYS.forEach((key) => put(card[key], poses[i][key])));
    let presence = phase === "home" ? 1 : 0;
    if (phase === "drag" && drag && !held && front === cards.length) {
      const covered = cards.length ? clamp((drag.x - drag.x0) / (0.8 * width)) : 0;
      presence = (1 - 0.5 * clamp((drag.y0 - drag.y) / (0.2 * height))) * (1 - covered);
    }
    put(homeIn, presence);
    put(labels, phase === "switcher" ? 1 : 0);
    rebase = false;
  }

  function advance(dt: number) {
    let moving = false;
    const go = (spring: Spring, precision: number, response: number, damping = 1) => {
      if (calm) spring.jump(spring.target);
      else spring.step(dt, response, damping);
      if (!spring.settled(precision)) moving = true;
    };
    cards.forEach((card, i) => {
      const [response, damping] =
        phase === "drag" || phase === "rest" ? [i === front ? 130 : 180, 1] : SETTLE[phase];
      for (const key of KEYS)
        go(card[key], PRECISION[key], response, key === "x" || key === "y" ? damping : 1);
    });
    go(homeIn, 0.004, 360);
    go(labels, 0.01, 220);
    go(scroll, 0.001, 380);
    for (const card of leaving) go(card.y, 1, 300);
    const gone = leaving.filter((card) => card.y.value <= outside());
    leaving = leaving.filter((card) => !gone.includes(card));
    gone.forEach((card) => useWm.getState().close(card.id, true));
    return moving;
  }

  function draw() {
    const side = Math.min(width, height);
    [...cards, ...leaving].forEach((card, i) => {
      const { el } = card;
      const [x, y, scale, icon, opacity] = [card.x, card.y, card.scale, card.icon, card.opacity].map((s) => s.value);
      const d = place(i);
      const covered = d < -3.5 && phase === "switcher";
      const visible = opacity > 0.01 && !covered && Math.abs(x - width / 2) < (width * (1 + scale)) / 2;
      // Laying out an app takes a moment, so the neighbours are ready before they slide in.
      el.toggleAttribute("data-on", visible || Math.abs(i - front) === 1);
      const [face, glyph] = Array.from(el.children) as HTMLElement[];
      const loose = clamp((1 - scale) / 0.04 + Math.abs(x - width / 2) / CORNER);
      // Going home, a window is first cropped to a square and only then turns into its icon.
      const square = clamp(icon / 0.45);
      const radius = mix(CORNER * loose, 0.24 * side, square);
      const crop = [(height - side) / 2, (width - side) / 2].map((v) => `${v * square}px`).join(" ");
      el.style.transform = `translate(${x - width / 2}px, ${y - height / 2}px) scale(${scale})`;
      el.style.opacity = `${opacity}`;
      el.style.zIndex = `${100 + i}`;
      face.style.borderRadius = `${radius}px`;
      face.style.clipPath = icon > 0.001 ? `inset(${crop} round ${radius}px)` : "";
      face.style.opacity = `${clamp((1 - icon) / 0.2)}`;
      glyph.style.transform = `scale(${side / GLYPH})`;
      glyph.style.opacity = `${clamp((icon - 0.4) / 0.35)}`;
      el.style.setProperty("--bar", `${1 - labels.value}`);
      if (i >= cards.length) return;
      el.style.setProperty("--label", `${labels.value * clamp(3 + d)}`);
      el.style.setProperty("--name", `${clamp(d < 0 ? 1.4 + 1.4 * d : 5 - 5 * d)}`);
    });
    home.style.opacity = `${homeIn.value}`;
    home.style.transform = `scale(${zoom()})`;
    scrim.style.opacity = `${1 - homeIn.value}`;
    // Every app takes its own home bar along. The one at the bottom is that of the home screen and the switcher.
    bottom.style.opacity = `${Math.max(homeIn.value, labels.value)}`;
    const app = cards[front];
    const covering = app && app.scale.value > 0.97 && Math.abs(app.x.value - width / 2) < width / 2;
    root.toggleAttribute("data-lifted", !covering);
  }

  /* ------------------------------ states ------------------------------ */

  const openWins = () =>
    useWm
      .getState()
      .wins.filter((w) => w.anim !== "close")
      .sort((a, b) => a.z - b.z);

  /** The app on screen according to the stores, or null on the home screen. */
  function shownId() {
    const { wins, focusedId } = useWm.getState();
    return wins.some((w) => w.id === focusedId && !w.minimized) ? focusedId : null;
  }

  function cardFor(win: WinState, x: number, y: number, scale: number): Card {
    return {
      id: win.id,
      app: win.app,
      el: root.querySelector(`[data-win="${win.id}"]`) as HTMLElement,
      x: new Spring(x),
      y: new Spring(y),
      scale: new Spring(scale),
      icon: new Spring(0),
      opacity: new Spring(1),
    };
  }

  /** Takes over from the resting screen, without moving anything yet. */
  function begin() {
    if (phase !== "rest") return;
    window.clearTimeout(promotion);
    calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    measure();
    const wins = openWins();
    const at = wins.findIndex((w) => w.id === shownId());
    front = at < 0 ? wins.length : at;
    cards = wins.map((w, i) => cardFor(w, width / 2 + (i - front) * (width + GAP), height / 2, 1));
    phase = at < 0 ? "home" : "app";
    fading = false;
    homeIn.jump(at < 0 ? 1 : 0);
    labels.jump(0);
    root.setAttribute("data-stage", "");
  }

  /** Hands the screen back to React. */
  function clean() {
    cancelAnimationFrame(frame);
    frame = 0;
    const settledApp = phase === "app" ? cards[front]?.id : null;
    for (const { el } of [...cards, ...leaving])
      for (const node of [el, ...Array.from(el.children).slice(0, 2)]) node.removeAttribute("style");
    for (const { el } of [...cards, ...leaving]) el.removeAttribute("data-on");
    leaving.forEach((card) => useWm.getState().close(card.id, true));
    home.removeAttribute("style");
    scrim.removeAttribute("style");
    bottom.removeAttribute("style");
    root.style.removeProperty("--card");
    root.removeAttribute("data-stage");
    root.removeAttribute("data-lifted");
    showIcon();
    phase = "rest";
    cards = [];
    leaving = [];
    drag = null;
    held = changed = false;
    // An app swiped to sideways keeps its place in the order until it is really being used.
    if (settledApp)
      promotion = window.setTimeout(() => {
        if (phase === "rest" && shownId() === settledApp && !useUi.getState().overview)
          useWm.getState().focus(settledApp);
      }, 3000);
  }

  function showIcon() {
    if (flying?.icon) flying.icon.style.visibility = "";
    flying = null;
  }

  /** Changes the stores right away, so the next screen can be used while it is still settling. */
  function settle(next: keyof typeof SETTLE, commit: () => void) {
    phase = next;
    held = false;
    drag = null;
    rebase = true;
    committing = true;
    commit();
    committing = false;
    // The keyboard of an app that is no longer in front closes now, not when the app is out of sight.
    const typing = document.activeElement;
    if (typing instanceof HTMLElement && typing.closest("[data-win]") && !cards[front]?.el.contains(typing))
      typing.blur();
    run();
  }

  function toApp(index: number, use: boolean) {
    const { id } = cards[index];
    front = index;
    showIcon();
    settle("app", () => {
      const wm = useWm.getState();
      if (use) wm.focus(id);
      else if (wm.wins.some((w) => w.id === id && w.minimized)) wm.update(id, { minimized: false });
      useWm.setState({ focusedId: id });
      useUi.getState().setOverview(null);
    });
  }

  function toHome() {
    const card = phase === "switcher" ? undefined : cards[front];
    fading = phase === "switcher" || held || Boolean(card);
    showIcon();
    if (card) {
      flying = { card, icon: iconOf(card.app) };
      // The window becomes the icon, so there must not be a second one waiting below.
      if (flying.icon) flying.icon.style.visibility = "hidden";
    }
    front = cards.length;
    settle("home", () => {
      if (card) useWm.getState().focus(card.id);
      useWm.setState({ focusedId: null });
      useUi.getState().setOverview(null);
    });
  }

  function toSwitcher() {
    if (phase !== "switcher") {
      // The app used before this one is in front, as it is the one most likely wanted.
      middle = front < cards.length ? Math.max(0, front - 1) : newest();
      scroll.jump(stop(middle));
    }
    showIcon();
    settle("switcher", () => useUi.getState().setOverview("windows"));
  }

  /** Leaves the switcher for the app it was opened from. */
  function back() {
    const index = cards.findIndex((card) => card.id === shownId());
    if (index < 0) toHome();
    else toApp(index, false);
  }

  /** Takes a card out of the switcher, over the top of the screen. */
  function drop(card: Card) {
    const index = cards.indexOf(card);
    cards.splice(index, 1);
    leaving.push(card);
    card.y.target = outside() - 80;
    // The card behind takes the place of the front one, and newer cards stay where they are.
    if (index <= middle && middle > 0) {
      scroll.value -= 1;
      middle -= 1;
    }
    rebase = true;
    if (cards.length) run();
    else toHome();
  }

  function dismiss(card: Card) {
    // With unsaved changes the app asks what to do, and its card stays.
    if (closeGuards.get(card.id)?.() === false) return;
    drop(card);
  }

  /** Follows windows that open or close while the switcher is showing. */
  function sync() {
    changed = false;
    if (phase !== "switcher") return;
    const wins = openWins();
    cards.filter((card) => !wins.some((w) => w.id === card.id)).forEach(drop);
    for (const win of wins) {
      if ([...cards, ...leaving].some((card) => card.id === win.id)) continue;
      cards.push(cardFor(win, width * 1.5, deckY, size));
      middle = newest();
      rebase = true;
    }
  }

  function onStore() {
    if (committing) return;
    const shown = shownId();
    if (useUi.getState().overview) {
      if (phase === "switcher") {
        // React has yet to render a new window.
        changed = true;
        run();
      } else {
        begin();
        toSwitcher();
      }
    } else if (phase === "switcher" && (!shown || cards.some((card) => card.id === shown))) back();
    // Anything else that opens, closes or changes apps wins over a movement in progress.
    else if (phase !== "rest" && (cards[front]?.id ?? null) !== shown) clean();
  }

  /* ------------------------------ input ------------------------------ */

  function down(e: PointerEvent<HTMLElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    const id = e.currentTarget.closest("[data-win]")?.getAttribute("data-win");
    const { clientX: x, clientY: y, timeStamp: t } = e;
    pressed = true;
    dragged = false;
    drag = {
      pointer: e.pointerId,
      card: cards.find((card) => card.id === id),
      moves: null,
      x0: x,
      y0: y,
      x,
      y,
      scroll0: 0,
      place0: 0,
      movedAt: t,
      trail: [{ t, x, y }],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent<HTMLElement>) {
    if (drag?.pointer !== e.pointerId) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.trail = [...drag.trail.slice(-11), { t: e.timeStamp, x: drag.x, y: drag.y }];
    if (drag.moves) return;
    const dx = Math.abs(drag.x - drag.x0);
    const dy = Math.abs(drag.y - drag.y0);
    if (Math.hypot(dx, dy) < TAP) return;
    dragged = true;
    if (phase === "switcher") {
      drag.moves = dx > dy ? "deck" : drag.card ? "card" : "exit";
      middle = nearest();
      drag.scroll0 = scroll.value;
      drag.place0 = (drag.card ? cards.indexOf(drag.card) : middle) - scroll.value;
    } else {
      begin();
      showIcon();
      drag.moves = "bar";
      phase = "drag";
      held = false;
    }
    rebase = true;
    run();
  }

  function up(e: PointerEvent<HTMLElement>) {
    if (drag?.pointer !== e.pointerId) return;
    if (!drag.moves) drag = null;
    else if (drag.moves === "bar") releaseBar(drag, e.timeStamp);
    else releaseDeck(drag, e.timeStamp);
  }

  function cancel(e: PointerEvent<HTMLElement>) {
    if (drag?.pointer !== e.pointerId) return;
    const { moves } = drag;
    drag = null;
    if (moves === "bar") returnBar();
    else snapDeck();
  }

  function returnBar() {
    if (front < cards.length) toApp(front, false);
    else toHome();
  }

  function releaseBar(released: Drag, now: number) {
    const { vx, vy } = speed(released.trail, now, 80);
    const atHome = front === cards.length;
    const swipe = {
      dx: (released.x - released.x0) / width,
      dy: (released.y0 - released.y) / height,
      vx,
      vy,
      width,
      older: Boolean(cards[front - 1]),
      newer: Boolean(cards[front + 1]),
    };
    // Every window goes on at the speed the finger gave it.
    aim();
    const after = cards.map(pose);
    drag = { ...released, x: released.x - vx * 8, y: released.y + vy * 8 };
    const before = cards.map(pose);
    cards.forEach((card, i) => {
      for (const key of ["x", "y", "scale"] as const) card[key].velocity += (after[i][key] - before[i][key]) / 8;
    });
    const next = outcome(swipe);
    if (next === "older") toApp(front - 1, false);
    else if (next === "newer") toApp(front + 1, false);
    else if (next === "switcher") toSwitcher();
    else if (next === "home") {
      if (atHome) onHome();
      toHome();
    } else returnBar();
  }

  function releaseDeck({ moves, card, y0, y, scroll0, trail }: Drag, now: number) {
    const { vx, vy } = speed(trail, now, 80);
    const lift = y0 - y;
    aim();
    drag = null;
    if (moves === "exit" && lift + vy * 150 > 60) return toHome();
    if (moves === "card" && card) {
      card.y.velocity = -vy;
      if (lift + vy * 180 > 120) dismiss(card);
    }
    if (moves === "deck") {
      scroll.velocity = -vx / (STEP * width);
      const to = scroll.value + scroll.velocity * 250;
      // Even a short swipe goes on to the next card.
      while (to > scroll0 && middle < newest() && stop(middle) < to - 0.1) middle++;
      while (to < scroll0 && middle > 0 && stop(middle) > to + 0.1) middle--;
    }
    snapDeck();
  }

  /** Lets the switcher come to rest on the front card. */
  function snapDeck() {
    if (phase !== "switcher") return;
    rebase = true;
    run();
  }

  /** The card the deck is closest to, wherever it is on its way. */
  function nearest() {
    const away = cards.map((_, i) => Math.abs(stop(i) - scroll.value));
    return Math.max(0, away.indexOf(Math.min(...away)));
  }

  /** A click also ends a drag with a mouse, and keys and screen readers click without any pointer. */
  function clickKind(e: MouseEvent) {
    const kind = e.detail === 0 || !pressed ? "key" : dragged ? "drag" : "tap";
    pressed = false;
    return kind;
  }

  const inDeck = (id: string) => cards.find((card) => card.id === id);

  function onWheel(e: WheelEvent) {
    if (phase !== "switcher") return;
    e.preventDefault();
    const by = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / (STEP * width);
    scroll.jump(clamp(scroll.value + by, stop(0), stop(newest())));
    middle = nearest();
    window.clearTimeout(wheelEnd);
    wheelEnd = window.setTimeout(() => {
      wheelEnd = 0;
      snapDeck();
    }, 120);
    run();
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && phase === "switcher" && !useUi.getState().dialog) back();
  };
  const onIcon = (e: Event) => {
    lastIcon = (e.target as Element).closest("[data-icon]") ?? lastIcon;
  };
  // Also when a keyboard opens or closes, or the phone is turned.
  const resize = new ResizeObserver(() => {
    if (phase === "rest") return;
    measure();
    run();
  });
  resize.observe(root);
  root.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  home.addEventListener("click", onIcon);
  const offWm = useWm.subscribe(onStore);
  const offUi = useUi.subscribe(onStore);
  // The overview may be open already when a desktop window gets narrow.
  onStore();

  return {
    down,
    move,
    up,
    cancel,

    goHome() {
      begin();
      if (phase !== "switcher" && front === cards.length) onHome();
      toHome();
    },
    openSwitcher() {
      begin();
      toSwitcher();
    },
    /** Goes to the app used before (-1) or after (1) this one. */
    step(by: -1 | 1) {
      if (phase === "switcher") return;
      begin();
      if (cards[front + by]) toApp(front + by, false);
      else returnBar();
    },

    clickBar(e: MouseEvent<HTMLElement>) {
      const kind = clickKind(e);
      if (kind === "key") this.goHome();
      if (kind !== "tap") return;
      if (phase === "switcher") toHome();
      // iOS ignores a tap here. A little hop shows what to do instead.
      else if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        e.currentTarget.firstElementChild?.animate(
          { transform: ["none", "translateY(-12px)", "none"], easing: ["ease-out", "ease-in"] },
          { duration: 420 },
        );
    },
    clickBackdrop(e: MouseEvent) {
      if (clickKind(e) !== "drag" && phase === "switcher") toHome();
    },
    clickCard(e: MouseEvent, id: string) {
      const card = inDeck(id);
      if (clickKind(e) !== "drag" && card) toApp(cards.indexOf(card), true);
    },
    closeCard(id: string) {
      const card = inDeck(id);
      if (card) dismiss(card);
    },
    /** For moving through the switcher with a keyboard. */
    focusCard() {
      cards[middle]?.el.querySelector<HTMLElement>(".os-mobile-cover")?.focus({ preventScroll: true });
    },
    showCard(id: string) {
      const card = inDeck(id);
      if (!card) return;
      middle = cards.indexOf(card);
      run();
    },

    unmount() {
      if (phase !== "rest") clean();
      window.clearTimeout(promotion);
      window.clearTimeout(wheelEnd);
      resize.disconnect();
      root.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      home.removeEventListener("click", onIcon);
      offWm();
      offUi();
    },
  };
}
