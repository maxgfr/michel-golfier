import { useCallback, useState } from "react";
import Image from "next/image";
import xss, { whiteList } from "xss";
import type { GetStaticPropsContext, NextPage } from "next";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import { ExternalIcon } from "../../src/components/icons";
import { Layout } from "../../src/components/layout";
import { Press } from "../../src/components/press";
import { SEO } from "../../src/components/seo";
import { BASE_URL } from "../../src/config";
import { type Book, Book1992, Book1998, Book2017 } from "../../src/data";
import {
  PERSON_ID,
  WEBSITE_ID,
  breadcrumbSchema,
  entityToSchema,
  personSchema,
  websiteSchema,
} from "../../src/utils/jsonld";
import { frenchTypography, truncateAtWord } from "../../src/utils/text";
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
  // Sanitized at build time, so that the browser does not download the sanitizer
  summaryHtml: string[];
  noteHtml: string;
};

const Page: NextPage<Props> = ({ book, summaryHtml, noteHtml }) => {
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

  const [numPages, setNumPages] = useState(1);
  const plainDescription = book.summary
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const onDocumentLoadSuccess = useCallback(
    ({ numPages: n }: { numPages: number }) => {
      setNumPages(n);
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
        title={`Michel Golfier | ${book.title}`}
        description={truncateAtWord(plainDescription)}
        url={`${BASE_URL}/ouvrages/${book.key}`}
        ogType="book"
        images={[book.cover, ...book.images].map(img => ({
          url: `${BASE_URL}${img.source}`,
          alt: img.alt,
        }))}
        book={{
          releaseDate: book.datePublished,
          isbn: book.isbn,
          tags: book.tags,
        }}
        jsonLd={[
          websiteSchema,
          {
            "@type": "WebPage",
            "@id": `${BASE_URL}/ouvrages/${book.key}#webpage`,
            url: `${BASE_URL}/ouvrages/${book.key}`,
            name: `Michel Golfier | ${book.title}`,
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
            publisher: { "@id": PERSON_ID },
            bookFormat: "https://schema.org/EBook",
            datePublished: book.datePublished,
            description: plainDescription,
            image: `${BASE_URL}${book.cover.source}`,
            inLanguage: "fr",
            numberOfPages: book.numberOfPages,
            genre: book.genre,
            keywords: book.tags,
            about: book.entities.map(entityToSchema),
            ...(book.isbn ? { isbn: book.isbn } : {}),
            ...(book.price
              ? {
                  offers: {
                    "@type": "Offer",
                    availability: "https://schema.org/InStock",
                    price: book.price,
                    priceCurrency: "EUR",
                    seller: { "@id": PERSON_ID },
                    ...(book.offerUrl ? { url: book.offerUrl } : {}),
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

        <div className={styles.columns}>
          <div className={styles.reader}>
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
              path={book.path}
              pageNumber={pageNumber}
              numPages={numPages}
              onLoadSuccess={onDocumentLoadSuccess}
              onPageChange={onPageChange}
            />
          </div>

          <div className={styles.details}>
            <h2>R&eacute;sum&eacute;</h2>
            {summaryHtml.map((html, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: html }} />
            ))}
            <h2>Note</h2>
            <p
              className={styles.note}
              dangerouslySetInnerHTML={{ __html: noteHtml }}
            />
          </div>
        </div>

        <Press images={book.images} />
      </Layout>
    </>
  );
};

export async function getStaticPaths() {
  return {
    paths: [
      { params: { id: Book1998.key } },
      { params: { id: Book1992.key } },
      { params: { id: Book2017.key } },
    ],
    fallback: false,
  };
}

export async function getStaticProps(context: GetStaticPropsContext) {
  let book: Book;
  switch (context.params?.id) {
    case Book1998.key:
      book = Book1998;
      break;
    case Book1992.key:
      book = Book1992;
      break;
    case Book2017.key:
      book = Book2017;
      break;
    default:
      return {
        notFound: true,
      };
  }
  return {
    props: {
      book,
      summaryHtml: book.summary
        .split(/<br\s*\/?>/)
        .map((part) => sanitize(part.trim())),
      noteHtml: sanitize(book.additionalInformation),
    },
  };
}

export default Page;
