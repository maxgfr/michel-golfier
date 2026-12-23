import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { Document, Page as PdfPage, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Dialog } from "./dialog";
import { EnlargeIcon, FirstPageIcon, LastPageIcon } from "./icons";
import styles from "./pdf.module.css";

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

// Large enough to read a whole page on a computer, and a line of it on a phone
const zoomWidth = () => (window.innerWidth < 700 ? 760 : 1000);

function PageNumberInput({
  pageNumber,
  numPages,
  onChange,
}: {
  pageNumber: number;
  numPages: number;
  onChange: (page: number) => void;
}): ReactElement {
  // What is being typed, null when the field simply follows the reader
  const [draft, setDraft] = useState<string | null>(null);

  // Only a finished entry opens a page: "120" goes through 1 and 12
  const commit = () => {
    const page = parseInt(draft ?? "", 10);
    if (page >= 1 && page <= numPages && page !== pageNumber) onChange(page);
    setDraft(null);
  };

  return (
    <input
      type="number"
      inputMode="numeric"
      enterKeyHint="go"
      value={draft ?? pageNumber}
      min={1}
      max={numPages}
      aria-label="Numéro de page"
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
      }}
      onBlur={commit}
    />
  );
}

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

  const changePage = useCallback(
    (page: number) => {
      if (page < 1 || page > numPages) return;
      hasTurnedPage.current = true;
      onPageChange(page);
      // Start each page from its top, here as in the enlarged view
      zoomRef.current?.scrollTo({ top: 0 });
      const reader = readerRef.current;
      if (reader && reader.getBoundingClientRect().top < 0) {
        reader.scrollIntoView({ block: "start" });
      }
    },
    [numPages, onPageChange]
  );

  const goBack = () => changePage(pageNumber - 1);
  const goNext = () => changePage(pageNumber + 1);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const observer = new ResizeObserver(() => setWidth(sheet.clientWidth));
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  // On a phone the enlarged page is wider than the screen: skip its margin
  useEffect(() => {
    if (isZoomed) zoomRef.current?.scrollTo({ left: zoomWidth() * 0.08 });
  }, [isZoomed]);

  // Left and right turn the pages. Every other key keeps its usual role: up and
  // down scroll, and Alt or Cmd with an arrow goes through the browser history.
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (
        event.target instanceof Element &&
        event.target.closest("input, textarea, [data-own-arrows]")
      ) {
        return;
      }
      // An enlarged page wider than the screen has to be moved sideways first
      const pane = zoomRef.current;
      if (
        pane &&
        pane.scrollWidth > pane.clientWidth &&
        event.target instanceof Node &&
        pane.contains(event.target)
      ) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        changePage(pageNumber + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        changePage(pageNumber - 1);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [pageNumber, changePage]);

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
              <Dialog
                label="Page en plein écran"
                className={styles.zoom}
                onClose={() => setIsZoomed(false)}
              >
                <div className={styles.zoomInner}>
                  <div ref={zoomRef} className={styles.zoomScroll} tabIndex={0}>
                    <div className={styles.zoomSheet} style={{ width: zoomWidth() }}>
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
                    </div>
                  </div>
                  <div className={styles.zoomControls}>
                    <button
                      type="button"
                      className="button-quiet"
                      onClick={goBack}
                      disabled={pageNumber <= 1}
                      title="Page précédente"
                    >
                      &#8592; Précédent
                    </button>
                    <span>
                      {pageNumber}&nbsp;/&nbsp;{numPages}
                    </span>
                    <button
                      type="button"
                      className="button-quiet"
                      onClick={goNext}
                      disabled={pageNumber >= numPages}
                      title="Page suivante"
                    >
                      Suivant &#8594;
                    </button>
                    <p className={styles.zoomHint}>
                      Appuyez sur <kbd>Esc</kbd> pour fermer
                    </p>
                  </div>
                </div>
              </Dialog>
            )}
          </Document>
        ) : hasFailed ? (
          failure
        ) : (
          waiting
        )}

        {/* For the mouse and the finger: the buttons below do the same */}
        <button
          type="button"
          className={`${styles.side} ${styles.back}`}
          onClick={goBack}
          disabled={pageNumber <= 1}
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          type="button"
          className={`${styles.side} ${styles.next}`}
          onClick={goNext}
          disabled={pageNumber >= numPages}
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className="button-quiet"
          onClick={goBack}
          disabled={pageNumber <= 1}
          title="Page précédente"
        >
          &#8592; Précédent
        </button>
        <span className={styles.position}>
          <PageNumberInput
            pageNumber={pageNumber}
            numPages={numPages}
            onChange={changePage}
          />
          <span>/&nbsp;{numPages}</span>
        </span>
        <button
          type="button"
          className="button-quiet"
          onClick={goNext}
          disabled={pageNumber >= numPages}
          title="Page suivante"
        >
          Suivant &#8594;
        </button>
        <button
          type="button"
          className="button-quiet"
          onClick={() => changePage(1)}
          disabled={pageNumber <= 1}
          aria-label="Première page"
          title="Première page"
        >
          <FirstPageIcon />
        </button>
        <button
          type="button"
          className="button-quiet"
          onClick={() => changePage(numPages)}
          disabled={pageNumber >= numPages}
          aria-label="Dernière page"
          title="Dernière page"
        >
          <LastPageIcon />
        </button>
        <button
          type="button"
          className="button-quiet"
          onClick={() => setIsZoomed(true)}
          title="Agrandir la page"
        >
          <EnlargeIcon /> Zoom
        </button>
      </div>

      <p className={styles.hint}>
        Utilisez les flèches <kbd>&#8592;</kbd> <kbd>&#8594;</kbd> ou cliquez sur
        les côtés de la page
      </p>
    </div>
  );
};

export default BookReader;
