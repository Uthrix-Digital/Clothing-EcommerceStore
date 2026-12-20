// Copies ONNX Runtime Web's WebAssembly file into public/ort, so the admin's
// hanger photo editor can remove backgrounds in the browser without a CDN
// (features/products/components/admin/hanger-photo/remove-background.ts).
// Runs on postinstall; public/ort is not committed.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const FILE = 'ort-wasm-simd-threaded.wasm';
const from = join(
  process.cwd(),
  'node_modules',
  'onnxruntime-web',
  'dist',
  FILE
);
const to = join(process.cwd(), 'public', 'ort');
if (!existsSync(from)) {
  console.warn(`copy-ort-wasm: ${from} not found, skipped`);
  process.exit(0);
}
mkdirSync(to, { recursive: true });
copyFileSync(from, join(to, FILE));
console.log(`copy-ort-wasm: copied ${FILE} to public/ort`);
