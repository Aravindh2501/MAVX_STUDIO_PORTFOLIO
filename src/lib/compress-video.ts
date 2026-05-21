import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

let ffmpeg: FFmpeg | null = null;

async function getFFmpeg() {
  if (ffmpeg) return ffmpeg;
  ffmpeg = new FFmpeg();

  // Load single-threaded core (no SharedArrayBuffer needed)
  const baseURL = "https://unpkg.com/@ffmpeg/core-st@0.12.6/dist/esm";
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
  });

  return ffmpeg;
}

export interface CompressOptions {
  onProgress?: (ratio: number) => void; // 0–1
  maxHeightPx?: number;                 // default 1080
  crf?: number;                         // 0–51, default 26 (lower = better quality)
}

export async function compressVideo(
  file: File,
  options: CompressOptions = {}
): Promise<File> {
  const { onProgress, maxHeightPx = 1080, crf = 26 } = options;

  const ff = await getFFmpeg();

  if (onProgress) {
    ff.on("progress", ({ progress }) => onProgress(Math.min(progress, 1)));
  }

  const inputName = `input_${Date.now()}.${file.name.split(".").pop()}`;
  const outputName = `output_${Date.now()}.mp4`;

  // Write file to ffmpeg virtual FS
  await ff.writeFile(inputName, await fetchFile(file));

  // Compress: scale down if > maxHeightPx, encode H.264, AAC audio
  await ff.exec([
    "-i", inputName,
    "-vf", `scale='if(gt(ih,${maxHeightPx}),trunc(iw*${maxHeightPx}/ih/2)*2,iw)':'if(gt(ih,${maxHeightPx}),${maxHeightPx},ih)'`,
    "-c:v", "libx264",
    "-crf", String(crf),
    "-preset", "fast",
    "-c:a", "aac",
    "-b:a", "128k",
    "-movflags", "+faststart",
    "-y",
    outputName,
  ]);

  const data = await ff.readFile(outputName);

  // Cleanup virtual FS
  await ff.deleteFile(inputName);
  await ff.deleteFile(outputName);

  // Cast to Uint8Array<ArrayBuffer> to satisfy BlobPart type constraint
  const blob = new Blob([data as Uint8Array<ArrayBuffer>], { type: "video/mp4" });
  return new File([blob], file.name.replace(/\.[^.]+$/, ".mp4"), {
    type: "video/mp4",
  });
}

export function shouldCompress(file: File, thresholdMB = 50): boolean {
  return file.type.startsWith("video/") && file.size > thresholdMB * 1024 * 1024;
}