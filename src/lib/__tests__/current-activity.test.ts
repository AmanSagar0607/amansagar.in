import { defaultActivity, publicTrack, validateActivity } from "../current-activity";
import { defaultSiteSettings, validateSiteSettings } from "../admin/site-settings";

const song = { id: "0123456789abcdefghijAB", name: "Example", artists: [{name: "Artist"}] };
const playback = { currently_playing_type: "track", is_playing: true, item: song };

it("defaults the portfolio to Apple Music and preserves an explicit hidden setting", () => {
  expect(validateSiteSettings(defaultSiteSettings).activity?.music).toBe("apple-live");
  expect(validateActivity({ ...defaultActivity, music: "off" }).music).toBe("apple-live");
  expect(validateActivity({ ...defaultActivity, music: "hidden" }).music).toBe("hidden");
});

it("keeps a public pick separate from private credentials and tracking parameters", () => {
  const url = "https://open.spotify.com/track/" + song.id;
  const data = validateActivity({ ...defaultActivity, music: "pick", pick: "Example", url: url + "?si=abc", secret: "never" });
  expect(data.url).toBe(url);
  expect(data).not.toHaveProperty("secret");
});

it("rejects invalid zones and lookalike hosts", () => {
  expect(() => validateActivity({ ...defaultActivity, timezone: "Moon/Sea" })).toThrow();
  expect(() => validateActivity({ ...defaultActivity, url: "https://open.spotify.com.test/track/abc" })).toThrow();
});

it("publishes only the visible track fields", () => {
  expect(publicTrack(playback)).toEqual({ title: "Example", artist: "Artist", explicit: false,
    url: "https://open.spotify.com/track/" + song.id });
});

it.each([{is_playing:false}, {item:null}, {currently_playing_type:"ad"}, {currently_playing_type:"episode"},
  {item:{...song, is_local:true}}])("hides inactive or unsupported playback %j", patch => {
  expect(publicTrack({...playback, ...patch})).toBeNull();
});
