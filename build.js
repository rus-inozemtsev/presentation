/**
 * @see https://bun.sh/docs/runtime/shell
 * @see https://bun.sh/docs/runtime/hashing
 * @see https://bun.sh/docs/runtime/glob
 */
import { $, Glob } from "bun";

/** Files whose addresses in the pages get a hash of their contents. */
const ASSETS = ["/styles.css", "/deck.js"];

await $`rm -rf dist && cp -R site dist`;
await $`tailwindcss --input site/styles.css --output dist/styles.css --minify`;

const versions = await Promise.all(
  ASSETS.map(async (path) => {
    const hash = Bun.hash(await Bun.file(`dist${path}`).bytes()).toString(36);
    return [`"${path}"`, `"${path}?v=${hash}"`];
  }),
);

for await (const path of new Glob("dist/**/*.html").scan()) {
  let page = await Bun.file(path).text();
  for (const [address, versioned] of versions) {
    page = page.replaceAll(address, versioned);
  }
  await Bun.write(path, page);
}
