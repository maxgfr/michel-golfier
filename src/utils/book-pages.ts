/** Images of the pages of a scanned book, made by scripts/render-book-pages.mjs. */
export type BookPages = {
  // Its name changes with the PDF, so that browsers may keep the images for ever
  folder: string;
  count: number;
  // Size of every page, in pixels
  width: number;
  height: number;
};

export const pageImage = (pages: BookPages, page: number): string =>
  `${pages.folder}/${page}.avif`;

/** Page asked for in the address, 1 when there is none or when it makes no sense. */
export function pageFromQuery(value: string | string[] | undefined): number {
  const page = typeof value === "string" ? parseInt(value, 10) : NaN;
  return page >= 1 ? page : 1;
}

/** Pages to have ready while one is read: the next one first, then the previous. */
export const neighbours = (page: number, count: number): number[] =>
  [page + 1, page - 1].filter((number) => number >= 1 && number <= count);
