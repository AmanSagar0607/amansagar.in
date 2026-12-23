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

test("uses an updated sharing link and reporting period", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ metrics: { visitors: 24 }, series: [] }) });
  const { rerender } = render(<TrafficInsights sharingUrl="https://zappa.in/api/public/insights?token=first-share" />);
  await screen.findByText("24");
  rerender(<TrafficInsights sharingUrl="https://zappa.in/api/public/insights?token=new-share" days={7} />);
  await waitFor(() => expect(fetch).toHaveBeenLastCalledWith("https://www.zappa.in/api/public/insights?token=new-share&days=7", expect.objectContaining({ credentials: "omit" })));
});

test("does not fetch analytics after the admin clears the link", () => {
  global.fetch = jest.fn();
  render(<TrafficInsights sharingUrl="" />);
  expect(screen.getByText("Visitor analytics aren’t configured.")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});
