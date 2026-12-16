/** @jest-environment jsdom */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActivityAvatar, Listening, PlaybackProvider, SharedPlaylist } from "../current-activity";
import { defaultActivity, validateActivity } from "@/lib/current-activity";

jest.mock("@/components/icons", () => ({ ArrowUpRight: () => null, List: () => null, Play: () => null }));
jest.mock("../pixel-aman.module.css", () => ({}));
jest.mock("@/components/ui/music-dither.module.css", () => ({}));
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

it("links to an Apple Music song without embedding the player", () => {
  const activity = validateActivity({
    ...defaultActivity,
    music: "pick",
    pick: "A song",
    url: "https://music.apple.com/in/album/an-album/123?i=456&ls=1",
  });

  render(<Listening activity={activity} />);
  expect(screen.getByRole("link", { name: /A song/ }).getAttribute("href"))
    .toBe("https://music.apple.com/in/album/an-album/123?i=456");
  expect(screen.queryByTitle("Apple Music player for A song")).toBeNull();
  expect(screen.queryByRole("button", { name: /^(Open|Close) player$/ })).toBeNull();
});

it("renders just the track in Music and uses a native track list in the playlist window", () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false });
  const activity = validateActivity({
    ...defaultActivity,
    music: "pick",
    pick: "A song",
    url: "https://music.apple.com/in/song/a-song/123",
    playlistUrl: "https://open.spotify.com/playlist/abc?si=123",
  });
  const view = render(<Listening activity={activity} />);
  expect(screen.getByRole("link", { name: /A song/ })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Playlist" })).toBeNull();
  view.rerender(<SharedPlaylist url={activity.playlistUrl} tracks="First pick | Artist | 3:15" />);
  expect(screen.queryByRole("link", { name: /A song/ })).toBeNull();
  expect(screen.getByRole("link", { name: "Open playlist in Spotify" }).getAttribute("href"))
    .toBe("https://open.spotify.com/playlist/abc");
  expect(screen.getByRole("link", { name: /First pick/ }).getAttribute("href"))
    .toBe("https://open.spotify.com/search/First%20pick%20Artist");
  expect(screen.queryByTitle("Spotify playlist")).toBeNull();
});

it("shows the vinyl idle card when no track is playing", async () => {
  global.fetch = jest.fn().mockResolvedValueOnce({ ok: true, json: async () => null });
  const { container } = render(<PlaybackProvider live><ActivityAvatar activity={defaultActivity} /><Listening activity={defaultActivity} /></PlaybackProvider>);
  expect(await screen.findByText("Nothing playing")).toBeTruthy();
  expect(container.querySelector('[data-slot="music-idle-card"]')?.textContent).toMatch(/Nothing playing\s*right now/);
  expect(screen.queryByText("Last played")).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getByRole("button", { name: /Pixel Aman coding/ })).toBeTruthy();
});

it("shows the next song without reloading even when the previous song's artwork is pending", async () => {
  jest.useFakeTimers();
  const first = { title: "First song", artist: "Artist", provider: "Apple Music", url: "https://music.apple.com/in/song/first/123" };
  const second = { ...first, title: "Second song", url: "https://music.apple.com/in/song/second/456" };
  let finishFirstArtwork: (response: unknown) => void = () => {};
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => first })
    .mockImplementationOnce(() => new Promise((resolve) => { finishFirstArtwork = resolve; }))
    .mockResolvedValueOnce({ ok: true, json: async () => second })
    .mockResolvedValueOnce({ ok: true, json: async () => second })
    .mockResolvedValueOnce({ ok: true, json: async () => null });

  try {
    const { container } = render(<PlaybackProvider live refreshInterval={5000}><Listening activity={defaultActivity} /></PlaybackProvider>);
    expect(await screen.findByRole("link", { name: /First song/ })).toBeTruthy();
    expect(container.querySelector('[data-slot="music-artwork-loading"]')).toBeTruthy();
    await act(() => jest.advanceTimersByTimeAsync(5000));
    expect(screen.getByRole("link", { name: /Second song/ })).toBeTruthy();
    expect(container.querySelector('[data-slot="music-artwork-loading"]')).toBeNull();
    await act(async () => finishFirstArtwork({ ok: true, json: async () => first }));
    expect(screen.queryByRole("link", { name: /First song/ })).toBeNull();
    await act(() => jest.advanceTimersByTimeAsync(5000));
    expect(screen.getByText("Nothing playing")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Second song/ })).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});
