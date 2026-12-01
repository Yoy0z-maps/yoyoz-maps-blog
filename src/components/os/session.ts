import { stop } from "./store/music";
import { useUi } from "./store/ui";
import { useWm } from "./store/wm";

function teardown() {
  stop();
  useWm.getState().closeAll();
  const ui = useUi.getState();
  ui.setOverview(null);
  ui.closeDialog();
  ui.closeMenu();
  ui.setLocked(false);
}

export function logOut() {
  teardown();
  useUi.getState().setPhase("login");
}

export function powerOff() {
  teardown();
  useUi.getState().setPhase("shutdown");
}

export function restart() {
  teardown();
  useUi.getState().setPhase("reboot");
}
