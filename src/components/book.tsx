import Image from "next/image";
import NextLink from "next/link";
import { useId, useState, type CSSProperties, type ReactElement, type ReactNode } from "react";
import type { BookImage } from "../data";
import { frenchTypography } from "../utils/text";
import { Dialog } from "./dialog";
import { EnlargeIcon } from "./icons";
import styles from "./book.module.css";

type Props = {
  title: string;
  summary: ReactNode[];
  cover: BookImage;
  href: string;
};

export function Book({ title: rawTitle, summary, cover, href }: Props): ReactElement {
  const title = frenchTypography(rawTitle);
  const [isEnlarged, setIsEnlarged] = useState(false);
  const titleId = useId();
  const ratio = cover.width / cover.height;

  return (
    <article className={styles.book}>
      <div className={styles.cover}>
        <Image
          src={cover.source}
          alt={title}
          width={cover.width}
          height={cover.height}
          sizes="(min-width: 40rem) 180px, 120px"
        />
        <button
          type="button"
          className={styles.enlarge}
          aria-label="Agrandir la couverture"
          aria-describedby={titleId}
          onClick={() => setIsEnlarged(true)}
        >
          <span>
            <EnlargeIcon />
          </span>
        </button>
      </div>
      <h3 id={titleId} className={`work-title ${styles.title}`}>
        <NextLink href={href}>{title}</NextLink>
      </h3>
      <div className={styles.summary}>
        {summary.map((paragraph, i) => (
          <p key={i}>
            {typeof paragraph === "string" ? frenchTypography(paragraph) : paragraph}
          </p>
        ))}
      </div>

      {isEnlarged && (
        <Dialog label={title} onClose={() => setIsEnlarged(false)}>
          <Image
            src={cover.source}
            alt={title}
            width={cover.width}
            height={cover.height}
            sizes={`min(90vw, ${Math.round(85 * ratio)}vh)`}
            className={styles.dialogImage}
            style={{ "--ratio": ratio } as CSSProperties}
          />
        </Dialog>
      )}
    </article>
  );
}
