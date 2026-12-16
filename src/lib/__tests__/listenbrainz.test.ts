import { appleNowPlaying } from "../listenbrainz";

jest.mock("server-only", () => ({}), { virtual: true });

it("falls back to the latest Apple Music listen without fetching catalog artwork", async () => {
  const response = (payload: object) => Response.json({ payload });
  const request = jest.spyOn(global, "fetch")
    .mockResolvedValueOnce(response({ playing_now: false, listens: [] }))
    .mockResolvedValueOnce(response({ listens: [
      { track_metadata: { track_name: "Other source", artist_name: "Other artist", additional_info: { media_player: "Spotify" } } },
      { track_metadata: { track_name: "Last song", artist_name: "Artist", additional_info: { media_player: "Apple Music" } } },
    ] }));
  try {
    await expect(appleNowPlaying()).resolves.toMatchObject({ title: "Last song", artist: "Artist", status: "last-played" });
    expect(request.mock.calls.map(([url]) => url)).toEqual([
      expect.stringContaining("/playing-now"),
      expect.stringContaining("/listens?count=25"),
    ]);
  } finally {
    request.mockRestore();
  }
});
