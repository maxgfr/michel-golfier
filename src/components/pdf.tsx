import { useCallback, useEffect, useRef, useState } from "react";
import { Document, Page as PdfPage, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import styles from "./pdf.module.css";
import {
  PageSides,
  ReaderControls,
  ZoomDialog,
  usePageTurner,
  zoomWidth,
} from "./reader-frame";

// The version keeps a worker cached before an update from being used after it
pdfjs.GlobalWorkerOptions.workerSrc = `/static/scripts/pdf.worker.min.mjs?v=${pdfjs.version}`;

// The books weigh up to 63 MB. Without these options the whole file is downloaded
// behind the first page; with them, only the parts the displayed pages need are.
// Opening a scanned book reads a dozen small tables spread over the file, one block
// each: blocks of 32 KB bring its first page for a third of the weight of 128 KB.
const PDF_OPTIONS = {
  wasmUrl: "/static/scripts/",
  disableAutoFetch: true,
  disableStream: true,
  rangeChunkSize: 32 * 1024,
};

type PdfOptions = typeof PDF_OPTIONS & {
  worker: InstanceType<typeof pdfjs.PDFWorker>;
};

type LoadedPdf = Parameters<
  NonNullable<React.ComponentProps<typeof Document>["onLoadSuccess"]>
>[0];

type Props = {
  path: string;
  pageNumber: number;
  numPages: number;
  onLoadSuccess: (data: { numPages: number }) => void;
  onPageChange: (page: number) => void;
};

const BookReader = ({
  path,
  pageNumber,
  numPages,
  onLoadSuccess,
  onPageChange,
}: Props) => {
  const [width, setWidth] = useState(0);
  const [renderedPage, setRenderedPage] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [options, setOptions] = useState<PdfOptions | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const readerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const pdfRef = useRef<LoadedPdf>(null);
  const hasTurnedPage = useRef(false);
  // PDF.js never asks again for a part of the file it failed to get: a page that
  // needs it would wait for ever, so the file has to be opened anew.
  const isBroken = useRef(false);
  const isWaiting = useRef(true);

  const turner = usePageTurner({
    pageNumber,
    numPages,
    readerRef,
    zoomRef,
    onPageChange: useCallback(
      (page: number) => {
        hasTurnedPage.current = true;
        onPageChange(page);
      },
      [onPageChange]
    ),
  });

  useEffect(() => {
    isWaiting.current = renderedPage !== pageNumber;
  }, [renderedPage, pageNumber]);

  // After a failure PDF.js does not stop the worker it started itself, and every
  // new attempt would leave one more behind: each opening has its own, stopped here.
  useEffect(() => {
    const worker = new pdfjs.PDFWorker();
    worker.promise.then(
      () => {
        if (!worker.destroyed) setOptions({ ...PDF_OPTIONS, worker });
      },
      () => {
        if (!worker.destroyed) setHasFailed(true);
      }
    );
    return () => worker.destroy();
  }, [attempt]);

  const reopen = useCallback(() => {
    isBroken.current = false;
    pdfRef.current = null;
    setOptions(null);
    setHasFailed(false);
    setAttempt((count) => count + 1);
  }, []);

  // The page can also be changed from outside, by the table of contents
  useEffect(() => {
    if (isBroken.current) reopen();
  }, [pageNumber, reopen]);

  const onFailure = () => {
    isBroken.current = true;
    if (isWaiting.current) setHasFailed(true);
  };

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const observer = new ResizeObserver(() => setWidth(sheet.clientWidth));
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  // Someone who turns the pages gets the next one ready while reading this one
  const onPageRendered = () => {
    setRenderedPage(pageNumber);
    setHasFailed(false);
    const pdf = pdfRef.current;
    if (!hasTurnedPage.current || pageNumber >= numPages) return;
    pdf
      ?.getPage(pageNumber + 1)
      .then((page) => page.getOperatorList().then(() => page.cleanup()))
      .catch(() => {
        // Silent, unless the reader is already waiting for this page
        if (pdfRef.current === pdf) onFailure();
      });
  };

  const failure = (
    <div className={styles.failed} role="alert">
      <p>Impossible de charger le PDF.</p>
      <p>
        <a href={path} target="_blank" rel="noopener noreferrer">
          Télécharger le fichier directement
        </a>
      </p>
      <button type="button" className="button-quiet" onClick={reopen}>
        Réessayer
      </button>
    </div>
  );
  const waiting = (
    <p className={styles.waiting}>
      <span>Chargement du livre&hellip;</span>
    </p>
  );

  return (
    <div ref={readerRef} className={styles.reader}>
      <div
        ref={sheetRef}
        className={styles.sheet}
        data-empty={renderedPage === 0 || undefined}
      >
        {options ? (
          <Document
            file={path}
            options={options}
            onLoadSuccess={(pdf) => {
              pdfRef.current = pdf;
              onLoadSuccess(pdf);
            }}
            onLoadError={() => {
              isBroken.current = true;
            }}
            loading={waiting}
            error={failure}
          >
            {width > 0 && (
              <PdfPage
                pageNumber={pageNumber}
                width={width}
                loading=""
                error=""
                onLoadError={onFailure}
                onGetTextError={onFailure}
                onGetAnnotationsError={onFailure}
                onGetStructTreeError={onFailure}
                onRenderError={onFailure}
                onRenderSuccess={onPageRendered}
              />
            )}
            {hasFailed ? failure : renderedPage !== pageNumber && waiting}

            {/* Inside the document, so that the file is opened only once */}
            {isZoomed && (
              <ZoomDialog
                turner={turner}
                scrollRef={zoomRef}
                onClose={() => setIsZoomed(false)}
              >
                <PdfPage
                  pageNumber={pageNumber}
                  width={zoomWidth()}
                  loading=""
                  error=""
                  onRenderError={onFailure}
                  renderAnnotationLayer={false}
                  renderTextLayer={false}
                />
                {hasFailed && failure}
              </ZoomDialog>
            )}
          </Document>
        ) : hasFailed ? (
          failure
        ) : (
          waiting
        )}

        <PageSides turner={turner} />
      </div>

      <ReaderControls turner={turner} onZoom={() => setIsZoomed(true)} />
    </div>
  );
};

export default BookReader;
