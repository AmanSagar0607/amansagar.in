/** @jest-environment jsdom */
import { render, screen } from "@testing-library/react";
import { AnalyticsCard } from "../analytics-card";
import { TrafficInsights } from "../traffic-insights";

let theme = "dark";
jest.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: theme }) }));
jest.mock("../traffic-insights", () => ({ TrafficInsights: jest.fn(() => <p>Custom analytics</p>) }));
beforeEach(() => { theme = "dark"; jest.clearAllMocks(); });
const sharingUrl = "https://zappa.in/embed/insights?token=public-share";

test("preserves the custom card by default", () => {
  render(<AnalyticsCard sharingUrl={sharingUrl} days={7} />);
  expect(screen.getByText("Custom analytics")).toBeInTheDocument();
  expect(jest.mocked(TrafficInsights).mock.calls[0][0]).toEqual(expect.objectContaining({ sharingUrl, days: 7 }));
  expect(screen.queryByTitle("Zappa visitor analytics")).not.toBeInTheDocument();
});

test("renders only the official embed and follows the host theme", () => {
  const { rerender } = render(<AnalyticsCard cardStyle="embed" sharingUrl={sharingUrl} days={30} />);
  const frame = screen.getByTitle("Zappa visitor analytics");
  expect(frame).toHaveAttribute("src", "https://www.zappa.in/embed/insights?token=public-share&days=30&theme=dark&format=card");
  expect(TrafficInsights).not.toHaveBeenCalled();
  theme = "light";
  rerender(<AnalyticsCard cardStyle="embed" sharingUrl={sharingUrl} days={30} />);
  expect(frame.getAttribute("src")).toContain("theme=light");
  expect(frame).toHaveAttribute("loading", "lazy");
  expect(frame).toHaveAttribute("referrerpolicy", "no-referrer");
});

test("disconnects the embed when the link is cleared", () => {
  render(<AnalyticsCard cardStyle="embed" sharingUrl="" />);
  expect(screen.getByRole("status")).toHaveTextContent("aren’t configured");
  expect(screen.queryByTitle("Zappa visitor analytics")).not.toBeInTheDocument();
});
