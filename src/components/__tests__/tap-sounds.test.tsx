/** @jest-environment jsdom */
import { fireEvent, render, cleanup } from "@testing-library/react";
import Link from "next/link";
import { TapSounds } from "@/components/tap-sounds";

jest.mock("next/navigation", () => ({ usePathname: () => "/" }));
const play = jest.fn().mockResolvedValue(undefined);
beforeEach(() => {
  localStorage.clear();
  play.mockClear();
  Object.defineProperty(window, "Audio", { configurable: true, value: jest.fn(() => ({ play, pause: jest.fn(), currentTime: 0, volume: 0 })) });
});
afterEach(cleanup);

function setup() {
  return render(<><TapSounds /><p>Plain text</p><Link href="/writing">Writing</Link><button data-ui-sound="activate">Open widget</button></>);
}
test("sound is off until explicitly enabled", () => {
  const view = setup();
  fireEvent.click(view.getByText("Open widget"));
  expect(play).not.toHaveBeenCalled();
});
test("only marked actions sound and rapid activation is throttled", () => {
  localStorage.setItem("tap-sounds", "on");
  const view = setup();
  fireEvent.click(view.getByText("Plain text"));
  fireEvent.click(view.getByText("Writing"));
  expect(play).not.toHaveBeenCalled();
  fireEvent.click(view.getByText("Open widget"));
  fireEvent.click(view.getByText("Open widget"));
  expect(play).toHaveBeenCalledTimes(1);
});
test("dragging a widget does not sound on release", () => {
  localStorage.setItem("tap-sounds", "on");
  const view = setup();
  const button = view.getByText("Open widget");
  fireEvent(button, new MouseEvent("pointerdown", { bubbles: true, clientX: 10, clientY: 10 }));
  fireEvent(button, new MouseEvent("pointermove", { bubbles: true, clientX: 40, clientY: 40 }));
  fireEvent.click(button, { detail: 1 });
  expect(play).not.toHaveBeenCalled();
});
