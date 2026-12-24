import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import NextLink from "next/link";
import xss, { whiteList } from "xss";
import type { GetStaticPropsContext, NextPage } from "next";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import { BookList } from "../../src/components/book-list";
import { Contents } from "../../src/components/contents";
import { ExternalIcon } from "../../src/components/icons";
import { Layout } from "../../src/components/layout";
import { Press } from "../../src/components/press";
import { SEO } from "../../src/components/seo";
import { BASE_URL } from "../../src/config";
import { type Book, type BookLink, bookLinks, books } from "../../src/data";
import {
  PERSON_ID,
  WEBSITE_ID,
  breadcrumbSchema,
  entityToSchema,
  personSchema,
  websiteSchema,
} from "../../src/utils/jsonld";
import { frenchTypography } from "../../src/utils/text";
import styles from "../../styles/book-page.module.css";
import readerStyles from "../../src/components/pdf.module.css";

const BookReader = dynamic(() => import("../../src/components/pdf"), {
  ssr: false,
  // Same box as the page of the book, so that nothing moves when it arrives
  loading: ({ error, retry }) => (
    <div className={readerStyles.sheet} data-empty>
      {error ? (
        <div className={readerStyles.failed} role="alert">
          <p>Impossible de charger le PDF.</p>
          <button type="button" className="button-quiet" onClick={retry}>
            R&eacute;essayer
          </button>
        </div>
      ) : (
        <p className={readerStyles.waiting}>
          <span>Chargement du lecteur&hellip;</span>
        </p>
      )}
    </div>
  ),
});

// Titles in another language keep their lang attribute, for screen readers
const sanitize = (html: string): string =>
  xss(frenchTypography(html), { whiteList: { ...whiteList, span: ["lang"] } });

type Props = {
  book: Book;
  others: BookLink[];
  // Sanitized at build time, so that the browser does not download the sanitizer
  summaryHtml: string[];
  noteHtml: string | null;
};

const Page: NextPage<Props> = ({ book, others, summaryHtml, noteHtml }) => {
  const router = useRouter();

  // Initialize page from URL query param
  const pageNumber = (() => {
    const q = router.query.page;
    if (typeof q === "string") {
      const n = parseInt(q, 10);
      if (n >= 1) return n;
    }
    return 1;
  })();

  // Next.js keeps this page from one book to the next: the count is only good for
  // the book it was read from
  const [counted, setCounted] = useState({ key: book.key, numPages: 1 });
  const numPages = counted.key === book.key ? counted.numPages : 1;
  const readerRef = useRef<HTMLElement>(null);

  const showReader = () => {
    readerRef.current?.scrollIntoView({ block: "start" });
    // The keyboard goes on from the reader, not from the table of contents
    readerRef.current?.focus({ preventScroll: true });
  };

  const plainDescription = book.summary
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const onDocumentLoadSuccess = useCallback(
    ({ numPages: n }: { numPages: number }) => {
      setCounted({ key: book.key, numPages: n });
      // Clamp initial page if it exceeds actual page count
      if (pageNumber > n) {
        const url = `/ouvrages/${book.key}?page=${n}`;
        router.replace(url, undefined, { shallow: true });
      }
    },
    [pageNumber, book.key, router]
  );

  const onPageChange = useCallback(
    (page: number) => {
      // Update URL without full navigation (shallow)
      const url = `/ouvrages/${book.key}${page > 1 ? `?page=${page}` : ""}`;
      router.replace(url, undefined, { shallow: true });
    },
    [book.key, router]
  );

  return (
    <>
      <SEO
        title={book.seoTitle}
        description={book.seoDescription}
        url={`${BASE_URL}/ouvrages/${book.key}`}
        ogType="book"
        images={[
          {
            url: `${BASE_URL}${book.cover.source}`,
            alt: `Couverture : ${book.title}`,
            width: book.cover.width,
            height: book.cover.height,
          },
        ]}
        book={{
          releaseDate: book.published,
          isbn: book.isbn,
          tags: book.tags,
        }}
        jsonLd={[
          websiteSchema,
          {
            "@type": "WebPage",
            "@id": `${BASE_URL}/ouvrages/${book.key}#webpage`,
            url: `${BASE_URL}/ouvrages/${book.key}`,
            name: book.seoTitle,
            isPartOf: { "@id": WEBSITE_ID },
            mainEntity: {
              "@id": `${BASE_URL}/ouvrages/${book.key}#book`,
            },
          },
          {
            "@type": "Book",
            "@id": `${BASE_URL}/ouvrages/${book.key}#book`,
            name: book.title,
            url: `${BASE_URL}/ouvrages/${book.key}`,
            author: { "@id": PERSON_ID },
            ...(book.published ? { datePublished: book.published } : {}),
            description: plainDescription,
            image: `${BASE_URL}${book.cover.source}`,
            inLanguage: "fr",
            genre: book.genre,
            keywords: book.tags,
            about: book.entities.map(entityToSchema),
            ...(book.isbn ? { isbn: book.isbn } : {}),
            ...(book.path
              ? {
                  encoding: {
                    "@type": "MediaObject",
                    contentUrl: `${BASE_URL}${book.path}`,
                    encodingFormat: "application/pdf",
                  },
                }
              : {}),
          },
          personSchema,
          breadcrumbSchema([
            { name: "Accueil", item: BASE_URL },
            { name: book.title },
          ]),
        ]}
      />
      <Layout>
        <h1 className={`work-title ${styles.title}`}>{frenchTypography(book.title)}</h1>
        {book.published && (
          <p className={styles.imprint}>
            Michel Golfier, {book.published}
            {book.isbn && <> &middot; ISBN&nbsp;{book.isbn}</>}
          </p>
        )}
        {book.path && (
          <p className={styles.download}>
            <a
              href={book.path}
              target="_blank"
              rel="noopener noreferrer"
              className="button-quiet"
            >
              T&eacute;l&eacute;charger le PDF <ExternalIcon />
            </a>
          </p>
        )}

        <div className={styles.columns} data-no-reader={!book.path || undefined}>
          {book.path ? (
            <section
              ref={readerRef}
              className={styles.reader}
              aria-label="Lecture du livre"
              tabIndex={-1}
            >
              {/* The first page of each PDF is its cover: this picture stands in for
                  it, behind the sheet, for the seconds the reader needs to start */}
              {pageNumber === 1 && (
                <Image
                  src={book.cover.source}
                  alt=""
                  width={book.cover.width}
                  height={book.cover.height}
                  sizes="(min-width: 62rem) 640px, 92vw"
                  preload
                  fetchPriority="high"
                  className={styles.standIn}
                />
              )}
              <BookReader
                key={book.key}
                path={book.path}
                pageNumber={pageNumber}
                numPages={numPages}
                onLoadSuccess={onDocumentLoadSuccess}
                onPageChange={onPageChange}
              />
            </section>
          ) : (
            <Image
              src={book.cover.source}
              alt={`Couverture : ${frenchTypography(book.title)}`}
              width={book.cover.width}
              height={book.cover.height}
              sizes="(min-width: 62rem) 320px, 60vw"
              preload
              fetchPriority="high"
              className={styles.cover}
            />
          )}

          <div className={styles.details}>
            <h2>R&eacute;sum&eacute;</h2>
            {summaryHtml.map((html, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: html }} />
            ))}
            {noteHtml && (
              <>
                <h2>Note</h2>
                <p
                  className={styles.note}
                  dangerouslySetInnerHTML={{ __html: noteHtml }}
                />
              </>
            )}
            {book.path ? (
              <p className={styles.question}>
                Une question sur ce livre&nbsp;?{" "}
                <NextLink href="/contact">&Eacute;crivez-moi</NextLink>.
              </p>
            ) : (
              <>
                <h2>Se procurer le livre</h2>
                <p>
                  Afin d&rsquo;acqu&eacute;rir un ou plusieurs exemplaires,
                  contactez-moi via le{" "}
                  <NextLink href="/contact">formulaire de contact</NextLink>. Je vous
                  r&eacute;pondrai dans les plus brefs d&eacute;lais.
                </p>
              </>
            )}
          </div>
        </div>

        {book.contents && (
          <Contents
            href={`/ouvrages/${book.key}`}
            sections={book.contents}
            onOpen={showReader}
          />
        )}
        {book.images.length > 0 && <Press images={book.images} />}
        <BookList title="Mes autres ouvrages" books={others} />
      </Layout>
    </>
  );
};

export async function getStaticPaths() {
  return {
    paths: books.map((book) => ({ params: { id: book.key } })),
    fallback: false,
  };
}

export async function getStaticProps(context: GetStaticPropsContext) {
  const book = books.find(({ key }) => key === context.params?.id);
  if (!book) return { notFound: true };

  return {
    props: {
      book,
      others: bookLinks.filter(({ key }) => key !== book.key),
      summaryHtml: book.summary
        .split(/<br\s*\/?>/)
        .map((part) => sanitize(part.trim())),
      noteHtml: book.additionalInformation
        ? sanitize(book.additionalInformation)
        : null,
    },
  };
}

export default Page;
