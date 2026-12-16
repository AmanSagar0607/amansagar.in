/** @jest-environment jsdom */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActivityAvatar, Listening, PlaybackProvider } from "../current-activity";
import { defaultActivity, validateActivity } from "@/lib/current-activity";

jest.mock("@/components/icons", () => ({ ArrowUpRight: () => null, Play: () => null }));
jest.mock("../pixel-aman.module.css", () => ({}));
jest.mock("@/components/ui/music-dither.module.css", () => ({}));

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

it("keeps explicit playlist playback available alongside an Apple Music track link", () => {
  const activity = validateActivity({
    ...defaultActivity,
    music: "pick",
    pick: "A song",
    url: "https://music.apple.com/in/song/a-song/123",
    playlistUrl: "https://music.apple.com/in/playlist/a-playlist/pl.abc?ls=1",
  });
  render(<Listening activity={activity} />);
  fireEvent.click(screen.getByRole("button", { name: "Open playlist" }));
  expect(screen.queryByTitle("Apple Music player for A song")).toBeNull();
  expect(screen.getByTitle("Apple Music playlist").getAttribute("src"))
    .toBe("https://embed.music.apple.com/in/playlist/a-playlist/pl.abc");
  fireEvent.click(screen.getByRole("button", { name: "Close playlist" }));
  expect(screen.queryByTitle("Apple Music player for A song")).toBeNull();
  expect(screen.getByRole("link", { name: /A song/ })).toBeTruthy();
});

it("shows Last played before the Apple Music artwork request finishes", async () => {
  const track = { title: "Last song", artist: "Artist", url: "https://music.apple.com/in/search?term=Last+song", provider: "Apple Music", status: "last-played" };
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => track })
    .mockImplementationOnce(() => new Promise(() => {}));
  render(<PlaybackProvider live><ActivityAvatar activity={defaultActivity} /><Listening activity={defaultActivity} /></PlaybackProvider>);
  expect(await screen.findByRole("link", { name: /Last played.*Last song/ })).toBeTruthy();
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
    .mockResolvedValueOnce({ ok: true, json: async () => second });

  try {
    const { container } = render(<PlaybackProvider live refreshInterval={5000}><Listening activity={defaultActivity} /></PlaybackProvider>);
    expect(await screen.findByRole("link", { name: /First song/ })).toBeTruthy();
    expect(container.querySelector('[data-slot="music-artwork-loading"]')).toBeTruthy();
    await act(() => jest.advanceTimersByTimeAsync(5000));
    expect(screen.getByRole("link", { name: /Second song/ })).toBeTruthy();
    expect(container.querySelector('[data-slot="music-artwork-loading"]')).toBeNull();
    await act(async () => finishFirstArtwork({ ok: true, json: async () => first }));
    expect(screen.queryByRole("link", { name: /First song/ })).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});
