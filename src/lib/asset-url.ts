// Resolve image paths stored in the database ("/src/assets/xxx.jpg") to
// Vite-hashed URLs so they work in both dev and production builds.
const modules = import.meta.glob("/src/assets/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export function resolveAssetUrl(path: string): string {
  return modules[path] ?? path;
}
