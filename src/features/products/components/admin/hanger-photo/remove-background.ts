'use client';

import type { InferenceSession } from 'onnxruntime-web';

// Removes a photo's background in the admin's browser, with the U²-Net
// small model (u2netp, Apache-2.0, public/models/u2netp.onnx, 4.6 MB) on
// ONNX Runtime Web. Nothing leaves the browser and no paid service or key
// is involved. The runtime's WebAssembly file is copied into public/ort on
// install (scripts/copy-ort-wasm.mjs). Both load on first use only.
const MODEL_URL = '/models/u2netp.onnx';
const WASM_URL = '/ort/ort-wasm-simd-threaded.wasm';
const SIZE = 320;
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

let sessionPromise: Promise<{
  ort: typeof import('onnxruntime-web');
  session: InferenceSession;
}> | null = null;

function loadSession() {
  sessionPromise ??= (async () => {
    const ort = await import('onnxruntime-web/wasm');
    ort.env.wasm.wasmPaths = { wasm: WASM_URL };
    ort.env.wasm.numThreads = 1;
    const session = await ort.InferenceSession.create(MODEL_URL, {
      executionProviders: ['wasm'],
    });
    return { ort, session };
  })().catch((error) => {
    sessionPromise = null;
    throw error;
  });
  return sessionPromise;
}

function canvas2d(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('This browser cannot edit images');
  return { canvas, ctx };
}

// Returns a copy of the photo with its background made transparent
export async function removeBackground(
  photo: HTMLCanvasElement
): Promise<HTMLCanvasElement> {
  const { ort, session } = await loadSession();

  // The model sees a 320 × 320 version, normalised like ImageNet
  const small = canvas2d(SIZE, SIZE);
  small.ctx.drawImage(photo, 0, 0, SIZE, SIZE);
  const pixels = small.ctx.getImageData(0, 0, SIZE, SIZE).data;
  let max = 1;
  for (let i = 0; i < pixels.length; i += 4) {
    max = Math.max(max, pixels[i], pixels[i + 1], pixels[i + 2]);
  }
  const area = SIZE * SIZE;
  const input = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) {
    for (let c = 0; c < 3; c++) {
      input[c * area + i] = (pixels[i * 4 + c] / max - MEAN[c]) / STD[c];
    }
  }

  const output = await session.run({
    [session.inputNames[0]]: new ort.Tensor('float32', input, [
      1,
      3,
      SIZE,
      SIZE,
    ]),
  });
  const prediction = output[session.outputNames[0]].data as Float32Array;

  // The mask, stretched to 0–255, as a 320 × 320 grey image in alpha
  let lo = Infinity;
  let hi = -Infinity;
  for (const value of prediction) {
    lo = Math.min(lo, value);
    hi = Math.max(hi, value);
  }
  const range = hi - lo || 1;
  const mask = small.ctx.createImageData(SIZE, SIZE);
  for (let i = 0; i < area; i++) {
    mask.data[i * 4 + 3] = Math.round(((prediction[i] - lo) / range) * 255);
  }
  const maskCanvas = canvas2d(SIZE, SIZE);
  maskCanvas.ctx.putImageData(mask, 0, 0);

  // Scale the mask up to the photo and keep only the photo where it shows
  const result = canvas2d(photo.width, photo.height);
  result.ctx.imageSmoothingQuality = 'high';
  result.ctx.drawImage(maskCanvas.canvas, 0, 0, photo.width, photo.height);
  result.ctx.globalCompositeOperation = 'source-in';
  result.ctx.drawImage(photo, 0, 0);
  return result.canvas;
}

// Start loading the model early (e.g. when the editor opens)
export function preloadBackgroundRemoval() {
  void loadSession().catch(() => {});
}
