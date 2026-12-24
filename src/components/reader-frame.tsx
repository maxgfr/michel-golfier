import {
  useCallback,
  useEffect,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { Dialog } from "./dialog";
import { EnlargeIcon, FirstPageIcon, LastPageIcon } from "./icons";
import styles from "./pdf.module.css";

// What the two readers have in common, the one of the PDFs and the one of the
// scanned books: the ways to turn the pages, and the frame around the enlarged one.

type Position = { pageNumber: number; numPages: number };

type PageTurner = Position & {
  changePage: (page: number) => void;
  goBack: () => void;
  goNext: () => void;
};

// Large enough to read a whole page on a computer, and a line of it on a phone
export const zoomWidth = () => (window.innerWidth < 700 ? 760 : 1000);

export function usePageTurner({
  pageNumber,
  numPages,
  readerRef,
  zoomRef,
  onPageChange,
}: Position & {
  readerRef: RefObject<HTMLDivElement | null>;
  // The part of the enlarged page that scrolls
  zoomRef: RefObject<HTMLDivElement | null>;
  onPageChange: (page: number) => void;
}): PageTurner {

  const changePage = useCallback(
    (page: number) => {
      if (page < 1 || page > numPages) return;
      onPageChange(page);
      // Start each page from its top, here as in the enlarged view
      zoomRef.current?.scrollTo({ top: 0 });
      const reader = readerRef.current;
      if (reader && reader.getBoundingClientRect().top < 0) {
        reader.scrollIntoView({ block: "start" });
      }
    },
    [numPages, onPageChange, readerRef, zoomRef]
  );

  const goBack = () => changePage(pageNumber - 1);
  const goNext = () => changePage(pageNumber + 1);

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
  }, [pageNumber, changePage, zoomRef]);

  return { pageNumber, numPages, changePage, goBack, goNext };
}

/** For the mouse and the finger: the buttons under the page do the same. */
export function PageSides({ turner }: { turner: PageTurner }): ReactElement {
  const { pageNumber, numPages, goBack, goNext } = turner;

  return (
    <>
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
    </>
  );
}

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

export function ReaderControls({
  turner,
  onZoom,
}: {
  turner: PageTurner;
  onZoom: () => void;
}): ReactElement {
  const { pageNumber, numPages, changePage, goBack, goNext } = turner;

  return (
    <>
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
          onClick={onZoom}
          title="Agrandir la page"
        >
          <EnlargeIcon /> Zoom
        </button>
      </div>

      <p className={styles.hint}>
        Utilisez les flèches <kbd>&#8592;</kbd> <kbd>&#8594;</kbd> ou cliquez sur
        les côtés de la page
      </p>
    </>
  );
}

/** The page over the whole screen, given as children, with its own buttons. */
export function ZoomDialog({
  turner,
  scrollRef,
  onClose,
  children,
}: {
  turner: PageTurner;
  scrollRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  children: ReactNode;
}): ReactElement {
  const { pageNumber, numPages, goBack, goNext } = turner;

  // On a phone the enlarged page is wider than the screen: skip its margin
  useEffect(() => {
    scrollRef.current?.scrollTo({ left: zoomWidth() * 0.08 });
  }, [scrollRef]);

  return (
    <Dialog label="Page en plein écran" className={styles.zoom} onClose={onClose}>
      <div className={styles.zoomInner}>
        <div ref={scrollRef} className={styles.zoomScroll} tabIndex={0}>
          <div className={styles.zoomSheet} style={{ width: zoomWidth() }}>
            {children}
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
  );
}
