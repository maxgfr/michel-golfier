import { useEffect, useRef, useState, type ReactElement } from "react";
import { type BookPages, neighbours, pageImage } from "../utils/book-pages";
import { frenchTypography } from "../utils/text";
import styles from "./pdf.module.css";
import {
  PageSides,
  ReaderControls,
  ZoomDialog,
  usePageTurner,
} from "./reader-frame";

type Props = {
  title: string;
  pages: BookPages;
  pageNumber: number;
  onPageChange: (page: number) => void;
  // An image did not come, or the browser cannot read its format
  onFailure: () => void;
};

type Connection = { saveData?: boolean };

const savesData = () =>
  (navigator as { connection?: Connection }).connection?.saveData === true;

/** Reader of a scanned book: each page is one image. It is already in the HTML. */
export function ScannedReader({
  title,
  pages,
  pageNumber,
  onPageChange,
  onFailure,
}: Props): ReactElement {
  // The page on screen: the previous one stays there until the next is decoded
  const [displayed, setDisplayed] = useState(pageNumber);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const readerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  // The images asked for ahead of their display, by page
  const requests = useRef(new Map<number, HTMLImageElement>());
  const turner = usePageTurner({
    pageNumber,
    numPages: pages.count,
    readerRef,
    zoomRef,
    onPageChange,
  });
  const isTurning = displayed !== pageNumber;

  useEffect(() => {
    const images = requests.current;
    const request = (page: number): HTMLImageElement => {
      let image = images.get(page);
      if (!image) {
        image = new Image();
        image.src = pageImage(pages, page);
        images.set(page, image);
      }
      return image;
    };
    let isCurrent = true;

    // Turned past before they came: they would only slow down the page wanted now
    images.forEach((image, page) => {
      if (Math.abs(page - pageNumber) > 1) {
        image.src = "";
        images.delete(page);
      }
    });

    const image = isTurning ? request(pageNumber) : imageRef.current;
    image?.decode().then(
      () => {
        if (!isCurrent) return;
        setDisplayed(pageNumber);
        setIsLoaded(true);
        if (isTurning || savesData()) return;
        for (const page of neighbours(pageNumber, pages.count)) {
          const neighbour = request(page);
          // Forgotten if it fails: it is asked for again if someone goes there
          neighbour.decode().catch(() => {
            if (images.get(page) === neighbour) images.delete(page);
          });
        }
      },
      () => {
        if (isCurrent) onFailure();
      }
    );
    return () => {
      isCurrent = false;
    };
  }, [pages, pageNumber, isTurning, onFailure]);

  const image = {
    src: pageImage(pages, displayed),
    alt: frenchTypography(`Page ${displayed} du livre « ${title} »`),
    width: pages.width,
    height: pages.height,
    className: styles.scan,
    // The image is decoded already: drawn with the rest, it leaves no white flash
    decoding: "sync",
  } as const;
  const waiting = (
    <p className={styles.waiting}>
      <span>Chargement du livre&hellip;</span>
    </p>
  );

  // Not next/image: the files already have their final size and format
  /* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
  return (
    <div ref={readerRef} className={styles.reader}>
      <div className={styles.sheet}>
        {/* Behind the first image, which covers it as soon as it is there */}
        {!isLoaded && waiting}
        <img
          {...image}
          ref={imageRef}
          data-page={displayed}
          fetchPriority="high"
        />
        {isTurning && waiting}
        <PageSides turner={turner} />
      </div>
      <ReaderControls turner={turner} onZoom={() => setIsZoomed(true)} />

      {isZoomed && (
        <ZoomDialog
          turner={turner}
          scrollRef={zoomRef}
          onClose={() => setIsZoomed(false)}
        >
          <img {...image} />
          {isTurning && waiting}
        </ZoomDialog>
      )}
    </div>
  );
  /* eslint-enable @next/next/no-img-element, jsx-a11y/alt-text */
}
