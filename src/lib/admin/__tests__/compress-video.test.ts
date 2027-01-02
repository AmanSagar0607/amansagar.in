jest.mock("mediabunny", () => ({}));
import { planVideo } from "../compress-video";

const MB = 1024 * 1024;
const clip = { width: 1920, height: 1080, frameRate: 30, duration: 30, bitrate: 60_000_000 };

it("scales 4K to 1080p and keeps portrait videos portrait", () => {
  expect(planVideo({ ...clip, width: 3840, height: 2160 }, 100 * MB)).toMatchObject({ width: 1920, height: 1080 });
  expect(planVideo({ ...clip, width: 2160, height: 3840 }, 100 * MB)).toMatchObject({ width: 1080, height: 1920 });
});

it("never enlarges a video or raises its bitrate", () => {
  expect(planVideo({ ...clip, width: 640, height: 360, bitrate: 500_000 }, 100 * MB)).toEqual({ width: 640, height: 360, bitrate: 500_000 });
});

it("stays within the size limit, and drops to 720p only when 1080p would look poor", () => {
  const long = planVideo({ ...clip, duration: 300 }, 100 * MB)!;
  expect(long.height).toBe(1080);
  expect((long.bitrate + 160_000) * 300 / 8).toBeLessThanOrEqual(100 * MB);
  expect(planVideo({ ...clip, duration: 480 }, 100 * MB)!.height).toBe(720);
});

it("refuses a video that is too long to look good", () => {
  expect(planVideo({ ...clip, duration: 3600 }, 100 * MB)).toBeUndefined();
});
