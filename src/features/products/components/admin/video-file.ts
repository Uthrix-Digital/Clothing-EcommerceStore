import type { SignedUpload } from 'files-sdk';

// Browser-only helpers for the admin video upload (product-videos-field.tsx).

export type VideoDetails = {
  duration: number;
  width: number;
  height: number;
  // A frame from early in the clip, as a JPEG, for the cover
  poster: File;
};

const POSTER_MAX_WIDTH = 1280;

// Loads the clip in a hidden <video> to read its length and size and grab a
// cover frame. Fails when this browser can't play the file, which is also
// the best sign that customers' phones won't either.
export function readVideo(file: File): Promise<VideoDetails> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    const done = (error?: Error, details?: VideoDetails) => {
      URL.revokeObjectURL(url);
      video.removeAttribute('src');
      video.load();
      if (error) reject(error);
      else resolve(details!);
    };

    video.onerror = () =>
      done(
        new Error(
          'This video can’t be played in the browser. Save it as MP4 (H.264) and try again.'
        )
      );

    video.onloadedmetadata = () => {
      if (!video.videoWidth || !Number.isFinite(video.duration)) {
        done(new Error('Could not read this video. Save it as MP4 and retry.'));
        return;
      }
      // A frame half a second in skips black fade-ins
      video.currentTime = Math.min(0.5, video.duration / 2);
    };

    video.onseeked = () => {
      const scale = Math.min(1, POSTER_MAX_WIDTH / video.videoWidth);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      canvas
        .getContext('2d')!
        .drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            done(new Error('Could not make a cover image for this video'));
            return;
          }
          done(undefined, {
            duration: video.duration,
            width: video.videoWidth,
            height: video.videoHeight,
            poster: new File([blob], 'cover.jpg', { type: 'image/jpeg' }),
          });
        },
        'image/jpeg',
        0.85
      );
    };

    video.src = url;
  });
}

// Sends the file to storage with the signed form from
// createProductVideoUpload, reporting progress (0-1). XHR, because fetch
// can't report upload progress.
export function sendToStorage(
  file: File,
  upload: SignedUpload,
  onProgress: (fraction: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(upload.method, upload.url);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload failed (${xhr.status}). Try again.`));
    xhr.onerror = () =>
      reject(new Error('Upload failed. Check the connection and try again.'));

    if (upload.method === 'POST') {
      const form = new FormData();
      for (const [name, value] of Object.entries(upload.fields)) {
        form.append(name, value);
      }
      // The policy fields first, the file last (S3 requires it)
      form.append('file', file);
      xhr.send(form);
    } else {
      for (const [name, value] of Object.entries(upload.headers ?? {})) {
        xhr.setRequestHeader(name, value);
      }
      xhr.send(file);
    }
  });
}
