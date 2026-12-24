import assert from "node:assert/strict";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import { SCANNED_BOOKS, buildBooks } from "../scripts/render-book-pages.mjs";
import { books } from "../src/data/index.ts";
import {
  neighbours,
  pageFromQuery,
  pageImage,
} from "../src/utils/book-pages.ts";

const SETTINGS = { width: 60, height: 80, quality: 45, effort: 0 };
const SQUARE = "0 0 0 rg 10 10 20 20 re f";

/** A PDF with one page for each drawing. */
function makePdf(drawings) {
  const kids = drawings.map((_, index) => `${3 + index * 2} 0 R`).join(" ");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${drawings.length} /Kids [${kids}] >>`,
    ...drawings.flatMap((drawing, index) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 60 80] /Contents ${4 + index * 2} 0 R >>`,
      `<< /Length ${drawing.length} >>\nstream\n${drawing}\nendstream`,
    ]),
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  const start = pdf.length;
  const size = objects.length + 1;
  return `${pdf}xref\n0 ${size}\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
}

async function makeSite(context, drawings) {
  const root = await mkdtemp(path.join(tmpdir(), "book-pages-"));
  context.after(() => rm(root, { recursive: true }));
  const publicDir = path.join(root, "public");
  const cacheDir = path.join(root, "cache");
  await mkdir(publicDir);
  const writePdf = (list) =>
    writeFile(path.join(publicDir, "book.pdf"), makePdf(list));
  await writePdf(drawings);
  const build = () =>
    buildBooks({ pdfs: ["/book.pdf"], publicDir, cacheDir, settings: SETTINGS });
  return { publicDir, cacheDir, writePdf, build };
}

test("every page of a book becomes an image, and the manifest says so", async (t) => {
  const { publicDir, build } = await makeSite(t, [SQUARE, SQUARE, SQUARE]);
  const pages = (await build())["/book.pdf"];

  assert.match(pages.folder, /^\/book-pages\/book-[0-9a-f]{12}$/);
  assert.deepEqual({ ...pages, folder: "" }, { folder: "", count: 3, width: 60, height: 80 });
  for (const page of [1, 2, 3]) {
    const image = await sharp(path.join(publicDir, pageImage(pages, page))).metadata();
    assert.deepEqual([image.width, image.height, image.compression], [60, 80, "av1"]);
  }
  const manifest = path.join(publicDir, "book-pages/manifest.json");
  assert.deepEqual(JSON.parse(await readFile(manifest, "utf8")), { "/book.pdf": pages });
});

test("a second build only draws the pages missing from the cache", async (t) => {
  const { cacheDir, build } = await makeSite(t, [SQUARE, SQUARE]);
  const pages = (await build())["/book.pdf"];
  const cached = path.join(cacheDir, path.basename(pages.folder));
  const dates = () =>
    Promise.all(
      [1, 2].map(async (page) => (await stat(path.join(cached, `${page}.avif`))).mtimeMs)
    );

  const before = await dates();
  assert.deepEqual(await build(), { "/book.pdf": pages });
  assert.deepEqual(await dates(), before);

  await writeFile(path.join(cached, "2.avif"), "");
  await build();
  const after = await dates();
  assert.equal(after[0], before[0]);
  assert.ok((await stat(path.join(cached, "2.avif"))).size > 0);
});

test("another PDF gives another address, and the images of the old one go", async (t) => {
  const { publicDir, cacheDir, writePdf, build } = await makeSite(t, [SQUARE]);
  const old = (await build())["/book.pdf"];
  await writePdf([SQUARE, SQUARE]);
  const pages = (await build())["/book.pdf"];

  assert.notEqual(pages.folder, old.folder);
  const name = path.basename(pages.folder);
  assert.deepEqual(await readdir(cacheDir), [name]);
  assert.deepEqual((await readdir(path.join(publicDir, "book-pages"))).sort(), [
    name,
    "manifest.json",
  ]);
});

test("a page that comes out blank fails the build and leaves no manifest", async (t) => {
  const { publicDir, writePdf, build } = await makeSite(t, [SQUARE]);
  await build();
  await writePdf([SQUARE, "", SQUARE]);

  await assert.rejects(build(), /Page 2 was drawn blank/);
  await assert.rejects(stat(path.join(publicDir, "book-pages/manifest.json")));
});

test("the scanned books are books of the site", () => {
  const paths = books.map((book) => book.path);
  for (const pdf of SCANNED_BOOKS) assert.ok(paths.includes(pdf), pdf);
});

test("an address without a sensible page opens the first one", () => {
  for (const value of [undefined, "", "abc", "0", "-3", ["2", "3"]]) {
    assert.equal(pageFromQuery(value), 1, String(value));
  }
  assert.equal(pageFromQuery("60"), 60);
});

test("the pages made ready stay inside the book", () => {
  assert.deepEqual(neighbours(1, 320), [2]);
  assert.deepEqual(neighbours(12, 320), [13, 11]);
  assert.deepEqual(neighbours(320, 320), [319]);
  assert.deepEqual(neighbours(1, 1), []);
});
