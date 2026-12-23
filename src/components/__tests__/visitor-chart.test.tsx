/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { Liveline } from "liveline";
import { VisitorChart } from "../visitor-chart";

jest.mock("liveline", () => ({ Liveline: jest.fn(() => null) }));
jest.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "dark" }) }));
beforeEach(() => jest.clearAllMocks());

test("passes chronological daily visitor counts to Liveline without substituting page views", () => {
  render(<VisitorChart period={30} days={[
    { date: "2026-12-22", visitors: 3, pageviews: 90 },
    { date: "2026-12-21", visitors: 0, pageviews: 5 },
  ]} />);
  const props = jest.mocked(Liveline).mock.calls[0][0];
  expect(props.data).toEqual([
    { time: Date.parse("2026-12-21T00:00:00Z") / 1000, value: 0 },
    { time: Date.parse("2026-12-22T00:00:00Z") / 1000, value: 3 },
  ]);
  expect(props.value).toBe(3);
  expect(props.theme).toBe("dark");
  expect(props.window).toBeGreaterThan(30 * 86400);
});

test("provides exact daily counts for keyboard and screen reader users", () => {
  render(<VisitorChart period={7} days={[
    { date: "2026-12-21", visitors: 0, pageviews: 5 },
    { date: "2026-12-22", visitors: 3, pageviews: 90 },
  ]} />);
  const chart = screen.getByRole("group", { name: /Daily visitors chart/ });
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(screen.getByText(/3 visitors · 90 views/)).toBeInTheDocument();
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(screen.getByText(/0 visitors · 5 views/)).toBeInTheDocument();
  expect(screen.getByRole("table", { name: "Daily visitor totals" })).toBeInTheDocument();
});

test("does not send invalid data into the canvas", () => {
  render(<VisitorChart period={7} days={[{ date: "invalid", visitors: 3 }, { date: "2026-12-22", visitors: NaN }]} />);
  expect(Liveline).not.toHaveBeenCalled();
});
