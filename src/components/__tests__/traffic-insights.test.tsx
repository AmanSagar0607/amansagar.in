/** @jest-environment jsdom */
import { act, render, screen, waitFor, cleanup } from "@testing-library/react";
import { TrafficInsights } from "@/components/traffic-insights";
jest.mock("next/image", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/ui/glass-surface", () => ({ GlassSurface: () => null }));
beforeEach(() => { jest.useRealTimers(); });
afterEach(() => { cleanup(); jest.useRealTimers(); });
test("hides unavailable analytics rather than showing a public error", async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error("offline"));
  const available = jest.fn();
  render(<TrafficInsights onAvailabilityChange={available} />);
  await waitFor(() => expect(screen.queryByLabelText("Daily visitors")).not.toBeInTheDocument());
  expect(screen.queryByText("Analytics unavailable.")).not.toBeInTheDocument();
  expect(available).toHaveBeenCalledWith(false);
});
test("checks again after failure and restores valid visitor data", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ ok: true, json: async () => ({ metrics: { visitors: 12 }, series: [] }) });
  const available = jest.fn();
  render(<TrafficInsights onAvailabilityChange={available} />);
  await act(async () => {});
  expect(available).toHaveBeenLastCalledWith(false);
  await act(async () => { jest.advanceTimersByTime(15000); });
  expect(available).toHaveBeenLastCalledWith(true);
  expect(screen.getByLabelText("Daily visitors")).toBeInTheDocument();
});
