/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { ActivityAvatar, Listening, PlaybackProvider } from "../current-activity";
import { defaultActivity, validateActivity } from "@/lib/current-activity";

jest.mock("@/components/icons", () => ({ ArrowUpRight: () => null, Play: () => null }));
jest.mock("../pixel-aman.module.css", () => ({}));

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
  fireEvent.click(screen.getByRole("button", { name: "Open player" }));
  expect(screen.getByTitle("Spotify player for Test track").getAttribute("src"))
    .toBe("https://open.spotify.com/embed/track/abc");
  expect(global.fetch).toHaveBeenCalledTimes(1);
  fireEvent.click(button);
  expect(button.title).toContain("Type on a laptop");
});

it("shows a pick without polling or implying the owner is listening", () => {
  global.fetch = jest.fn();
  const activity = { ...defaultActivity, music: "pick" as const, pick: "Mix", url: "https://open.spotify.com/playlist/abc" };
  render(<PlaybackProvider live={false}><ActivityAvatar activity={activity} /><Listening activity={activity} /></PlaybackProvider>);
  expect(screen.getByRole("link").textContent).toContain("Spotify pick");
  expect(screen.getByRole("button", { name: /Pixel Aman coding/ })).toBeTruthy();
  expect(global.fetch).not.toHaveBeenCalled();
});

it("opens a pinned Apple Music song and preserves the song identifier from the share link", () => {
  const activity = validateActivity({
    ...defaultActivity,
    music: "pick",
    pick: "A song",
    url: "https://music.apple.com/in/album/an-album/123?i=456&ls=1",
  });

  render(<Listening activity={activity} />);
  expect(screen.queryByTitle("Apple Music player for A song")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Open player" }));
  expect(screen.getByTitle("Apple Music player for A song").getAttribute("src"))
    .toBe("https://embed.music.apple.com/in/album/an-album/123?i=456");
  fireEvent.click(screen.getByRole("button", { name: "Close player" }));
  expect(screen.queryByTitle("Apple Music player for A song")).toBeNull();
});

it("keeps the playlist available alongside an Apple Music song and opens one embed at a time", () => {
  const activity = validateActivity({
    ...defaultActivity,
    music: "pick",
    pick: "A song",
    url: "https://music.apple.com/in/song/a-song/123",
    playlistUrl: "https://music.apple.com/in/playlist/a-playlist/pl.abc?ls=1",
  });
  render(<Listening activity={activity} />);
  fireEvent.click(screen.getByRole("button", { name: "Open player" }));
  fireEvent.click(screen.getByRole("button", { name: "Open playlist" }));
  expect(screen.queryByTitle("Apple Music player for A song")).toBeNull();
  expect(screen.getByTitle("Apple Music playlist").getAttribute("src"))
    .toBe("https://embed.music.apple.com/in/playlist/a-playlist/pl.abc");
});
