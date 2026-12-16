import { appleNowPlaying } from "../listenbrainz";

jest.mock("server-only", () => ({}), { virtual: true });

it("returns no track when ListenBrainz reports inactive playback", async () => {
  const request = jest.spyOn(global, "fetch")
    .mockResolvedValueOnce(Response.json({ payload: {
      playing_now: false,
      listens: [{ track_metadata: { track_name: "Old song", artist_name: "Artist", additional_info: { media_player: "Apple Music" } } }],
    } }));
  try {
    await expect(appleNowPlaying()).resolves.toBeNull();
    expect(request.mock.calls.map(([url]) => url)).toEqual([
      expect.stringContaining("/playing-now"),
    ]);
  } finally {
    request.mockRestore();
  }
});
