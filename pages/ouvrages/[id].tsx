import { readFile } from "node:fs/promises";
import path from "node:path";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { ScannedReader } from "../../src/components/scanned-reader";
import { SEO } from "../../src/components/seo";
import { BASE_URL } from "../../src/config";
import { type Book, type BookLink, bookLinks, books } from "../../src/data";
import { type BookPages, pageFromQuery } from "../../src/utils/book-pages";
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

// Not loaded with the page: PDF.js is of no use to the books shown as images
const PdfReader = dynamic(() => import("../../src/components/pdf"), {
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
  // Only for the scanned books, and only once their images are made
  pages: BookPages | null;
};

const Page: NextPage<Props> = ({
  book,
  others,
  summaryHtml,
  noteHtml,
  pages,
}) => {
  const router = useRouter();

  // Next.js keeps this page from one book to the next: what was learnt about a book
  // is only good for that one
  const [counted, setCounted] = useState({ key: "", numPages: 1 });
  const [failedKey, setFailedKey] = useState("");
  // The PDF is there for the browsers that cannot show the images
  const images = failedKey === book.key ? null : pages;
  const count = counted.key === book.key ? counted.numPages : pages?.count;
  const numPages = count ?? 1;
  const asked = pageFromQuery(router.query.page);
  const pageNumber = count ? Math.min(asked, count) : asked;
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
    },
    [book.key]
  );
  const onImageFailure = useCallback(() => setFailedKey(book.key), [book.key]);

  const onPageChange = useCallback(
    (page: number) => {
      // Update URL without full navigation (shallow)
      const url = `/ouvrages/${book.key}${page > 1 ? `?page=${page}` : ""}`;
      router.replace(url, undefined, { shallow: true });
    },
    [book.key, router]
  );

  // An address beyond the last page opens the last one
  useEffect(() => {
    if (asked > pageNumber) onPageChange(pageNumber);
  }, [asked, pageNumber, onPageChange]);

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
              {images ? (
                <ScannedReader
                  key={book.key}
                  title={book.title}
                  pages={images}
                  pageNumber={pageNumber}
                  onPageChange={onPageChange}
                  onFailure={onImageFailure}
                />
              ) : (
                <>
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
                  <PdfReader
                    key={book.key}
                    path={book.path}
                    pageNumber={pageNumber}
                    numPages={numPages}
                    onLoadSuccess={onDocumentLoadSuccess}
                    onPageChange={onPageChange}
                  />
                </>
              )}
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

// Absent in development until a first build: the scanned books are then read as PDFs
async function readBookPages(): Promise<Record<string, BookPages>> {
  const manifest = path.join(process.cwd(), "public/book-pages/manifest.json");
  try {
    return JSON.parse(await readFile(manifest, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

export async function getStaticProps(context: GetStaticPropsContext) {
  const book = books.find(({ key }) => key === context.params?.id);
  if (!book) return { notFound: true };

  const pages = await readBookPages();

  return {
    props: {
      book,
      pages: (book.path && pages[book.path]) || null,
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
