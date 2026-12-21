/** @jest-environment jsdom */
import { act, render, screen, waitFor, cleanup } from "@testing-library/react";
import { TrafficInsights } from "@/components/traffic-insights";
jest.mock("next/image", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/ui/glass-surface", () => ({ GlassSurface: () => null }));
beforeEach(() => { jest.useRealTimers(); });
afterEach(() => { cleanup(); jest.useRealTimers(); });
test("keeps analytics visible and explains when data is unavailable", async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error("offline"));
  render(<TrafficInsights />);
  await waitFor(() => expect(screen.getByText("Analytics unavailable.")).toBeInTheDocument());
  expect(screen.getByLabelText("Daily visitors")).toBeInTheDocument();

});
test("checks again after failure and restores valid visitor data", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ ok: true, json: async () => ({ metrics: { visitors: 12 }, series: [] }) });
  render(<TrafficInsights />);
  await act(async () => {});
  expect(screen.getByText("Analytics unavailable.")).toBeInTheDocument();
  await act(async () => { jest.advanceTimersByTime(15000); });
  expect(screen.queryByText("Analytics unavailable.")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Daily visitors")).toBeInTheDocument();
});
