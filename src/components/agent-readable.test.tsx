/** @jest-environment jsdom */
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { AgentReadableProvider, AgentViewSwitch } from "./agent-readable";
import { preloadViewTransition } from "./view-transition-loader";

jest.mock("./view-transition-loader", () => ({
  viewTransitionDuration: 2400,
  preloadViewTransition: jest.fn(),
  ViewTransitionLoader: ({ direction, phase, reducedMotion }: {
    direction: string;
    phase: string;
    reducedMotion: boolean;
  }) => <div role="status" data-phase={phase} data-reduced-motion={reducedMotion}>{direction}</div>,
}));

let reduceMotion: boolean;

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  reduceMotion = false;
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: jest.fn((media: string) => ({ matches: reduceMotion, media })),
  });
  window.history.replaceState(null, "", "/");
  window.localStorage.clear();
  document.cookie = "agent-readable-view=; Path=/; Max-Age=0";
});

afterEach(() => {
  jest.useRealTimers();
});

function renderSwitch() {
  render(
    <AgentReadableProvider>
      <AgentViewSwitch />
      <main aria-busy="false">Public page</main>
    </AgentReadableProvider>,
  );
  return {
    human: screen.getByRole("button", { name: "Human view" }),
    machine: screen.getByRole("button", { name: "Machine view" }),
    main: screen.getByRole("main"),
  };
}

async function advance(milliseconds: number) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(milliseconds);
  });
}

test.each(["query", "saved"])("initial %s preference applies without an overlay", (source) => {
  if (source === "query") window.history.replaceState(null, "", "/?view=machine");
  else window.localStorage.setItem("agent-readable-view", "machine");
  const { machine, main } = renderSwitch();
  expect(machine).toHaveAttribute("aria-pressed", "true");
  expect(main).toHaveAttribute("aria-busy", "false");
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  fireEvent.click(machine);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("covers both directions, changes view at the midpoint, and restores focus", async () => {
  const { human, machine, main } = renderSwitch();
  fireEvent.pointerEnter(machine);
  expect(preloadViewTransition).toHaveBeenCalledWith("human-to-machine");
  fireEvent.click(machine);
  expect(screen.getByRole("status")).toHaveTextContent("human-to-machine");
  expect(main).toHaveAttribute("aria-busy", "true");
  expect(human).toHaveAttribute("aria-pressed", "true");
  await advance(1199);
  expect(human).toHaveAttribute("aria-pressed", "true");
  await advance(1);
  expect(machine).toHaveAttribute("aria-pressed", "true");
  expect(window.location.search).toBe("?view=machine");
  await advance(1400);
  expect(screen.getByRole("status")).toHaveAttribute("data-phase", "leaving");
  await advance(130);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(machine).toHaveFocus();
  expect(main).toHaveAttribute("aria-busy", "false");

  fireEvent.click(human);
  expect(screen.getByRole("status")).toHaveTextContent("machine-to-human");
  await advance(1200);
  expect(human).toHaveAttribute("aria-pressed", "true");
  await advance(1530);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("a rapid keyboard reversal clears the original timers and keeps a single overlay", async () => {
  const { machine, human, main } = renderSwitch();
  machine.focus();
  fireEvent.click(machine);
  await advance(200);
  fireEvent.keyDown(machine, { code: "KeyM", altKey: true, shiftKey: true });
  expect(screen.getAllByRole("status")).toHaveLength(1);
  expect(screen.getByRole("status")).toHaveTextContent("machine-to-human");
  await advance(2530);
  expect(screen.getByRole("status")).toHaveTextContent("machine-to-human");
  expect(human).toHaveAttribute("aria-pressed", "true");
  expect(window.location.search).toBe("");
  expect(main).toHaveAttribute("aria-busy", "true");
  await advance(200);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(machine).toHaveFocus();
  expect(main).toHaveAttribute("aria-busy", "false");
});

test("reduced motion skips preloading and settles within 150 ms", async () => {
  reduceMotion = true;
  const { machine, main } = renderSwitch();
  fireEvent.pointerEnter(machine);
  expect(preloadViewTransition).not.toHaveBeenCalled();
  fireEvent.click(machine);
  expect(screen.getByRole("status")).toHaveAttribute("data-reduced-motion", "true");
  await advance(1);
  expect(machine).toHaveAttribute("aria-pressed", "true");
  await advance(149);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(main).toHaveAttribute("aria-busy", "false");
});
