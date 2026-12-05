export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
}

const MAX_DIRECT_BYTES = 95 * 1024 * 1024; // 95 MB safety margin below Cloudinary 100 MB limit

async function compressVideoIfNeeded(
  file: File,
  onStatus?: (msg: string) => void
): Promise<File> {
  if (file.size <= MAX_DIRECT_BYTES) {
    return file;
  }

  onStatus?.(
    `File is ${(file.size / (1024 * 1024)).toFixed(0)} MB (>100 MB limit). Compressing…`
  );

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.src = objectUrl;
  video.muted = false;
  video.playsInline = true;
  video.crossOrigin = "anonymous";

  await new Promise<void>((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () =>
      reject(new Error("Could not read video metadata for compression."));
  });

  const duration = Math.max(video.duration || 10, 1);
  // Target ~80 MB total so it stays comfortably under Cloudinary's 100 MB cap
  const targetTotalBits = 80 * 1024 * 1024 * 8;
  const audioBps = 128_000;
  const videoBps = Math.max(
    750_000,
    Math.min(10_000_000, Math.floor(targetTotalBits / duration) - audioBps)
  );

  // Cap resolution at 1080p while preserving aspect ratio (16:9 or 9:16)
  const maxDim = 1920;
  let w = video.videoWidth || 1280;
  let h = video.videoHeight || 720;
  if (Math.max(w, h) > maxDim) {
    const scale = maxDim / Math.max(w, h);
    w = Math.round((w * scale) / 2) * 2;
    h = Math.round((h * scale) / 2) * 2;
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    URL.revokeObjectURL(objectUrl);
    throw new Error("Canvas 2D context unavailable for video compression.");
  }

  const canvasStream = canvas.captureStream(30);

  // Capture audio track if supported
  const vidWithCapture = video as HTMLVideoElement & {
    captureStream?: () => MediaStream;
    mozCaptureStream?: () => MediaStream;
  };
  const mediaStream =
    vidWithCapture.captureStream?.() || vidWithCapture.mozCaptureStream?.();
  if (mediaStream) {
    mediaStream.getAudioTracks().forEach((track) => {
      canvasStream.addTrack(track);
    });
  }

  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
    ? "video/webm;codecs=vp9,opus"
    : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
    ? "video/webm;codecs=vp8,opus"
    : "video/webm";

  const recorder = new MediaRecorder(canvasStream, {
    mimeType,
    videoBitsPerSecond: videoBps,
    audioBitsPerSecond: audioBps,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const donePromise = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
  });

  // Mute local speaker playback during transcoding by routing volume to 0 if needed,
  // or keep unmuted only for captureStream
  video.volume = 0.001;
  recorder.start(1000);
  await video.play();

  let rafId = 0;
  const drawFrame = () => {
    if (video.paused || video.ended) return;
    ctx.drawImage(video, 0, 0, w, h);
    const pct = Math.min(99, Math.round((video.currentTime / duration) * 100));
    onStatus?.(`Compressing video ${pct}%…`);
    rafId = requestAnimationFrame(drawFrame);
  };
  rafId = requestAnimationFrame(drawFrame);

  await new Promise<void>((resolve) => {
    video.onended = () => resolve();
  });

  cancelAnimationFrame(rafId);
  recorder.stop();
  const compressedBlob = await donePromise;
  URL.revokeObjectURL(objectUrl);

  const baseName = file.name.replace(/\.[^.]+$/, "");
  const compressedFile = new File([compressedBlob], `${baseName}.webm`, {
    type: "video/webm",
  });

  if (compressedFile.size === 0) {
    throw new Error("Compressed video is empty (0 bytes). Try another file.");
  }

  if (compressedFile.size > 100 * 1024 * 1024) {
    throw new Error(
      "Compressed video is still above 100 MB. Please trim or export at a lower bitrate."
    );
  }

  onStatus?.(
    `Compressed to ${(compressedFile.size / (1024 * 1024)).toFixed(1)} MB. Uploading…`
  );
  return compressedFile;
}

export async function uploadToCloudinary(
  file: File,
  resourceType: "video" | "image",
  onStatus?: (msg: string) => void
): Promise<CloudinaryUploadResult> {
  const fileToUpload =
    resourceType === "video"
      ? await compressVideoIfNeeded(file, onStatus)
      : file;

  const folder =
    resourceType === "video" ? "harsh-edits/videos" : "harsh-edits/thumbnails";

  const signRes = await fetch("/api/cloudinary/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });

  const signData = await signRes.json();
  if (!signRes.ok) {
    throw new Error(signData?.error || "Failed to sign Cloudinary upload");
  }

  const { cloudName, apiKey, timestamp, signature } = signData as {
    cloudName: string;
    apiKey: string;
    timestamp: number;
    signature: string;
  };

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`
    );

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        onStatus?.(pct >= 100 ? "Finalizing on Cloudinary…" : `Uploading ${pct}%`);
      }
    };

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            url: res.secure_url as string,
            publicId: res.public_id as string,
          });
        } else {
          reject(
            new Error(res?.error?.message || "Cloudinary upload failed")
          );
        }
      } catch {
        reject(new Error("Invalid response from Cloudinary"));
      }
    };

    xhr.onerror = () => reject(new Error("Network error uploading to Cloudinary"));

    const formData = new FormData();
    formData.append("file", fileToUpload);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("signature", signature);
    formData.append("folder", folder);

    xhr.send(formData);
  });
}

export async function deleteFromCloudinary(
  publicId?: string,
  resourceType: "video" | "image" = "video"
): Promise<void> {
  if (!publicId) return;
  await fetch("/api/cloudinary/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publicId, resourceType }),
  });
}
