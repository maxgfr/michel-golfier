// Draws the pages of the scanned books as images, before `next build`.
//
// These two PDFs are nothing but scans in JPEG 2000, a format browsers do not show:
// reading them there takes PDF.js, its worker and a decoder. Drawn once here, a page
// is an ordinary image. The images are not in git: they are made from the PDFs into
// .next/cache, which Vercel keeps from one build to the next, then copied to public/.
import { createHash } from "node:crypto";
import { constants } from "node:fs";
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SCANNED_BOOKS = [
  "/assets/Jean-Baptiste-Croizet.pdf",
  "/assets/L-Histoire-de-Neschers.pdf",
];

// The scans measure 1239 x 1750: more pixels would only add weight. Quality 45 was
// chosen by eye on the smallest letters of the maps, against 40 and 50.
const SETTINGS = { width: 1239, height: 1750, quality: 45, effort: 3 };

// Pages being encoded at the same time, while the next ones are drawn
const MAX_ENCODING = 3;

/** Name of the folder of a book: a new PDF or new settings give a new address. */
export function folderName(pdfPath, bytes, settings = SETTINGS) {
  const hash = createHash("sha256")
    .update(JSON.stringify(settings))
    .update(bytes)
    .digest("hex")
    .slice(0, 12);
  return `${path.basename(pdfPath, ".pdf")}-${hash}`;
}

async function isFilled(file) {
  const info = await stat(file).catch(() => null);
  return info !== null && info.size > 0;
}

/** Numbers of the pages, from 1 to count, that have no image in the folder. */
export async function missingPages(folder, count) {
  const numbers = Array.from({ length: count }, (_, index) => index + 1);
  const filled = await Promise.all(
    numbers.map((number) => isFilled(path.join(folder, `${number}.avif`)))
  );
  return numbers.filter((_, index) => !filled[index]);
}

async function renderPages(bytes, folder, { width, height, quality, effort }) {
  // Only loaded when there is something to draw. react-pdf brings its own PDF.js:
  // the same version draws here and in the browser.
  const { default: sharp } = await import("sharp");
  const requireFromReader = createRequire(
    createRequire(import.meta.url).resolve("react-pdf")
  );
  const { getDocument } = await import(
    requireFromReader.resolve("pdfjs-dist/legacy/build/pdf.mjs")
  );
  const root = path.dirname(requireFromReader.resolve("pdfjs-dist/package.json"));
  const task = getDocument({
    data: new Uint8Array(bytes),
    wasmUrl: `${root}/wasm/`,
    standardFontDataUrl: `${root}/standard_fonts/`,
  });

  const encoding = new Set();
  try {
    const pdf = await task.promise;
    for (const number of await missingPages(folder, pdf.numPages)) {
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: 1 });
      const { canvas, context } = pdf.canvasFactory.create(width, height);
      await page.render({
        canvas,
        canvasContext: context,
        viewport,
        // Each pixel of the scan falls on one pixel of the image
        transform: [width / viewport.width, 0, 0, height / viewport.height, 0, 0],
      }).promise;
      page.cleanup();

      // PDF.js only warns when it cannot decode a scan, and leaves the sheet white
      const pixels = Buffer.from(canvas.data());
      if (pixels.equals(Buffer.alloc(pixels.length, pixels.subarray(0, 4)))) {
        throw new Error(`Page ${number} was drawn blank`);
      }

      const file = path.join(folder, `${number}.avif`);
      const job = sharp(pixels, { raw: { width, height, channels: 4 } })
        .removeAlpha()
        .avif({ quality, effort })
        .toFile(`${file}.tmp`)
        // An interrupted build leaves no half-written page behind
        .then(() => rename(`${file}.tmp`, file));
      encoding.add(job);
      job.then(() => encoding.delete(job), () => {});
      if (encoding.size >= MAX_ENCODING) await Promise.race(encoding);
    }
    await Promise.all(encoding);
    return pdf.numPages;
  } finally {
    await Promise.allSettled(encoding);
    await task.destroy();
  }
}

/**
 * Makes sure that every page of a PDF has its image in the cache, and copies them to
 * the public folder. Returns what the site needs to show them.
 */
export async function buildBook({ pdf, publicDir, cacheDir, settings = SETTINGS }) {
  const bytes = await readFile(path.join(publicDir, pdf));
  const name = folderName(pdf, bytes, settings);
  const cached = path.join(cacheDir, name);
  const countFile = path.join(cached, "count");
  await mkdir(cached, { recursive: true });

  // Written once all the pages are there
  let count = Number(await readFile(countFile, "utf8").catch(() => 0));
  const isCached = count > 0 && (await missingPages(cached, count)).length === 0;
  if (!isCached) {
    count = await renderPages(bytes, cached, settings);
    const missing = await missingPages(cached, count);
    if (count === 0 || missing.length > 0) {
      throw new Error(`${pdf}: no image for the pages ${missing.join(", ")}`);
    }
    await writeFile(countFile, String(count));
  }

  const output = path.join(publicDir, "book-pages", name);
  await mkdir(output, { recursive: true });
  for (let number = 1; number <= count; number++) {
    const file = `${number}.avif`;
    await copyFile(
      path.join(cached, file),
      path.join(output, file),
      constants.COPYFILE_FICLONE
    );
  }
  return {
    isCached,
    name,
    pages: {
      folder: `/book-pages/${name}`,
      count,
      width: settings.width,
      height: settings.height,
    },
  };
}

/** Builds the images of all the books, and the manifest the pages read. */
export async function buildBooks({ pdfs, publicDir, cacheDir, settings }) {
  const output = path.join(publicDir, "book-pages");
  // Without a manifest the site shows the PDFs: a failed run leaves no stale one
  await rm(output, { recursive: true, force: true });

  const manifest = {};
  const names = new Set();
  for (const pdf of pdfs) {
    const start = performance.now();
    const book = await buildBook({ pdf, publicDir, cacheDir, settings });
    manifest[pdf] = book.pages;
    names.add(book.name);
    const seconds = ((performance.now() - start) / 1000).toFixed(1);
    console.log(
      `${pdf}: ${book.pages.count} pages ${book.isCached ? "from the cache" : "drawn"} in ${seconds} s`
    );
  }

  // The images of a replaced PDF would stay in the cache for ever
  for (const name of await readdir(cacheDir)) {
    if (!names.has(name)) {
      await rm(path.join(cacheDir, name), { recursive: true, force: true });
    }
  }
  await writeFile(path.join(output, "manifest.json"), JSON.stringify(manifest));
  return manifest;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
  await buildBooks({
    pdfs: SCANNED_BOOKS,
    publicDir: path.join(root, "public"),
    cacheDir: path.join(root, ".next/cache/book-pages"),
  });
}
