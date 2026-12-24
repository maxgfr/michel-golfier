import Image from "next/image";
import { useRef, type CSSProperties, type ReactElement } from "react";
import type { BookImage } from "../data";
import styles from "./press.module.css";

// Width of a clipping on a computer, as in press.module.css: a tall one is narrower
const wideScreenWidth = ({ width, height }: BookImage) =>
  Math.round(Math.min(760, (672 * width) / height, width));

export function Press({ images }: { images: BookImage[] }): ReactElement {
  const strip = useRef<HTMLUListElement>(null);

  // The strip is a plain scrolling list: these buttons only move it, and go round.
  const move = (step: 1 | -1) => {
    const list = strip.current;
    if (!list) return;

    const lefts = Array.from(
      list.children,
      (item) => (item as HTMLElement).offsetLeft
    );
    const end = list.scrollWidth - list.clientWidth;
    const here = list.scrollLeft;
    let left: number;
    if (step === 1) {
      left = here >= end - 2 ? 0 : (lefts.find((x) => x > here + 8) ?? end);
    } else {
      left = here <= 8 ? end : (lefts.findLast((x) => x < here - 8) ?? 0);
    }
    list.scrollTo({ left });
  };

  return (
    <section className={styles.press} aria-labelledby="press-title">
      <div className={styles.heading}>
        <h2 id="press-title">Presse</h2>
        {images.length > 1 && (
          <div className={styles.buttons}>
            <button
              type="button"
              className="button-quiet"
              aria-label="Article pr&eacute;c&eacute;dent"
              onClick={() => move(-1)}
            >
              Pr&eacute;c&eacute;dent
            </button>
            <button
              type="button"
              className="button-quiet"
              aria-label="Article suivant"
              onClick={() => move(1)}
            >
              Suivant
            </button>
          </div>
        )}
      </div>
      <ul
        ref={strip}
        className={styles.strip}
        aria-label="Coupures de presse"
        data-own-arrows
      >
        {images.map((image, index) => (
          <li
            key={image.source}
            className={styles.item}
            style={
              {
                "--ratio": image.width / image.height,
                maxWidth: image.width,
              } as CSSProperties
            }
          >
            {/* The full scan, large enough to read the article on a phone */}
            <a href={image.source}>
              <Image
                src={image.source}
                alt={
                  images.length > 1
                    ? `${image.alt} Coupure ${index + 1} sur ${images.length}.`
                    : image.alt
                }
                width={image.width}
                height={image.height}
                sizes={`(min-width: 54rem) ${wideScreenWidth(image)}px, 88vw`}
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
