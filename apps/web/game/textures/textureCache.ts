// Cache tekstur bersama (centralized). Mencegah pembuatan CanvasTexture baru per frame.
// Catatan: dispose hanya dilakukan saat resource benar-benar tidak dipakai (disposeCache untuk logout/hang).

type TextureEntry = { texture: import("three").Texture; refs: number };

const cache = new Map<string, TextureEntry>();

export function acquireTexture(key: string, make: () => import("three").Texture): import("three").Texture {
  let entry = cache.get(key);
  if (!entry) {
    entry = { texture: make(), refs: 0 };
    cache.set(key, entry);
  }
  entry.refs += 1;
  return entry.texture;
}

export function releaseTexture(key: string) {
  const entry = cache.get(key);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs <= 0) {
    // Jangan dispose secara paksa: texture mungkin dipakai material lain.
    // Untuk realisme memory, kita hanya bersihkan key dengan refs 0 dan dispose jika diminta explicit.
    if (entry.refs < 0) cache.delete(key);
  }
}

export function disposeTexture(key: string) {
  const entry = cache.get(key);
  if (entry && entry.refs <= 0) {
    entry.texture.dispose();
    cache.delete(key);
  }
}

export function disposeCache() {
  for (const e of cache.values()) e.texture.dispose();
  cache.clear();
}

export function cacheSize() {
  return cache.size;
}