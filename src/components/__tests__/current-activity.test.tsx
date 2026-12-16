/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { ActivityAvatar, Listening, PlaybackProvider } from "../current-activity";
import { defaultActivity } from "@/lib/current-activity";

jest.mock("@/components/icons", () => ({ ArrowUpRight: () => null }));
jest.mock("../pixel-aman.module.css", () => ({}));
jest.mock("@thesvg/ui-react/social-spotify", () => ({ SocialSpotifyIcon: () => null }));

const original = global.fetch;
afterEach(() => { global.fetch = original; });

it("shares one live request between music and headphones and preserves the wave action", async () => {
  const activity = { ...defaultActivity, music: "live" as const };
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({
    title: "Test track", artist: "Artist", url: "https://open.spotify.com/track/abc",
  }) });
  render(<PlaybackProvider live><ActivityAvatar activity={activity} /><Listening activity={activity} /></PlaybackProvider>);
  const button = await screen.findByRole("button", { name: /Pixel Aman listening/ });
  expect(screen.getByRole("link").textContent).toContain("Test track");
  expect(global.fetch).toHaveBeenCalledTimes(1);
  fireEvent.click(button);
  expect(button.title).toContain("Type on a laptop");
});

it("shows a pick without polling or implying the owner is listening", () => {
  global.fetch = jest.fn();
  const activity = { ...defaultActivity, music: "pick" as const, pick: "Mix", url: "https://open.spotify.com/playlist/abc" };
  render(<PlaybackProvider live={false}><ActivityAvatar activity={activity} /><Listening activity={activity} /></PlaybackProvider>);
  expect(screen.getByRole("link").textContent).toContain("Spotify pick");
  expect(screen.getByRole("button").title).toContain("coding");
  expect(global.fetch).not.toHaveBeenCalled();
});
