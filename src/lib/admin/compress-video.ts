import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, Quality } from "mediabunny";

const AUDIO_BITRATE = 160_000;
/** Bits for each pixel of each frame. The first is hard to tell from the original, the second still looks clean. */
const IDEAL = 0.18;
const LOWEST = 0.035;

type Source = { width: number; height: number; frameRate: number; duration: number; bitrate: number };

/** The best size and bitrate that fit. Anything above 1080p is scaled to it, and 720p is used only for long videos. */
export function planVideo({ width, height, frameRate, duration, bitrate }: Source, maxBytes: number) {
  const budget = (maxBytes * 8) / duration - AUDIO_BITRATE;
  const even = (side: number) => Math.max(2, Math.round(side / 2) * 2);
  for (const short of [1080, 720]) {
    const scale = Math.min(1, short / Math.min(width, height));
    const size = { width: even(width * scale), height: even(height * scale) };
    const pixels = size.width * size.height * Math.min(60, frameRate);
    if (budget >= pixels * LOWEST) return { ...size, bitrate: Math.floor(Math.min(budget, pixels * IDEAL, bitrate)) };
  }
  return undefined;
}

/** Makes an MP4 that fits in `maxBytes`, using the browser's own video encoder. The original file is not changed. */
export async function compressVideo(file: File, { maxBytes, onProgress, signal }: {
  maxBytes: number; onProgress: (part: number) => void; signal: AbortSignal;
}): Promise<File> {
  if (typeof VideoEncoder === "undefined") throw new Error("This browser cannot compress video. Use the latest Chrome or Edge.");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) throw new Error("No video was found in this file.");
    const duration = await input.computeDuration();
    const stats = await video.computePacketStats(200);
    const source = {
      width: await video.getDisplayWidth(), height: await video.getDisplayHeight(),
      frameRate: stats.averagePacketRate || 30, duration, bitrate: (file.size * 8) / duration,
    };

    // Encoders can overshoot, so aim a little low and try once more with what the first pass showed.
    let target = maxBytes * 0.92;
    for (let attempt = 0; attempt < 2; attempt++) {
      signal.throwIfAborted();
      const plan = planVideo(source, target);
      if (!plan) throw new Error(`This video is too long to fit in ${Math.round(maxBytes / 1024 / 1024)} MB and still look good. Trim it first.`);
      const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
      const conversion = await Conversion.init({
        input, output, tracks: "primary", showWarnings: false,
        video: { codec: "avc", width: plan.width, height: plan.height, fit: "fill", quality: new Quality({ bitrate: plan.bitrate }), forceTranscode: true, ...(source.frameRate > 61 ? { frameRate: 60 } : {}) },
        audio: { codec: "aac", quality: new Quality({ bitrate: AUDIO_BITRATE }) },
      });
      // Never drop the sound or picture without saying so.
      const lost = conversion.discardedTracks.find(({ track }) => track.isAudioTrack() || track.isVideoTrack());
      if (!conversion.isValid || lost)
        throw new Error(`This browser cannot convert the ${lost?.track.isAudioTrack() ? "sound" : "picture"} in this video. Use the latest Chrome or Edge, or export it as H.264 MP4.`);
      conversion.onProgress = onProgress;
      const stop = () => void conversion.cancel();
      signal.addEventListener("abort", stop, { once: true });
      try {
        await conversion.execute();
      } catch (error) {
        signal.throwIfAborted();
        throw error;
      } finally {
        signal.removeEventListener("abort", stop);
      }
      const { buffer } = output.target;
      if (!buffer) throw new Error("The video could not be compressed.");
      if (buffer.byteLength <= maxBytes) return new File([buffer], file.name.replace(/\.\w+$/, "") + ".mp4", { type: "video/mp4" });
      target *= (maxBytes * 0.9) / buffer.byteLength;
    }
    throw new Error("The video is still too large after compressing. Trim it or export it at a lower quality.");
  } finally {
    input.dispose();
  }
}
