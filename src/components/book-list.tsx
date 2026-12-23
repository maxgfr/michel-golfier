import Image from "next/image";
import NextLink from "next/link";
import type { ReactElement } from "react";
import type { BookLink } from "../data";
import { frenchTypography } from "../utils/text";
import styles from "./book-list.module.css";

type Props = { title: string; books: BookLink[] };

export function BookList({ title, books }: Props): ReactElement {
  return (
    <section className={styles.books} aria-labelledby="books-title">
      <h2 id="books-title">{title}</h2>
      <ul className={styles.list}>
        {books.map((book) => (
          <li key={book.key}>
            <NextLink
              href={`/ouvrages/${book.key}`}
              prefetch={false}
              className={styles.book}
            >
              {/* The title is next to it */}
              <Image
                src={book.cover.source}
                alt=""
                width={book.cover.width}
                height={book.cover.height}
                sizes="72px"
              />
              <span className="work-title">{frenchTypography(book.title)}</span>
            </NextLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
