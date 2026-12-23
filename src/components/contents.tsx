import NextLink from "next/link";
import type { MouseEvent, ReactElement } from "react";
import type { BookSection } from "../data";
import { frenchTypography } from "../utils/text";
import styles from "./contents.module.css";

type Props = {
  // Address of the page of the book
  href: string;
  sections: BookSection[];
  onOpen: () => void;
};

/** Table of contents of a book: each line opens the reader at its page. */
export function Contents({ href, sections, onOpen }: Props): ReactElement {
  const open = (event: MouseEvent) => {
    // A new tab was asked for: this one stays where it is
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    onOpen();
  };

  return (
    <section className={styles.contents} aria-labelledby="contents-title">
      <h2 id="contents-title">Sommaire</h2>
      <ul className={styles.list}>
        {sections.map(({ title, pages, readerPage }) => (
          <li key={title}>
            <NextLink
              href={`${href}?page=${readerPage}`}
              replace
              shallow
              scroll={false}
              prefetch={false}
              onClick={open}
              className={styles.section}
            >
              <span className={styles.title}>{frenchTypography(title)}</span>{" "}
              <span className={styles.pages}>p.&nbsp;{pages}</span>
            </NextLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
