import NextLink from "next/link";
import type { ReactElement, ReactNode } from "react";
import { Layout } from "./layout";
import styles from "./error-page.module.css";

type Props = {
  code: string;
  title: string;
  children: ReactNode;
};

export function ErrorPage({ code, title, children }: Props): ReactElement {
  return (
    <Layout>
      <div className="split">
        <div className="split-title">
          <p className={styles.code}>{code}</p>
          <h1>{title}</h1>
        </div>
        <div className="prose">
          <p>{children}</p>
          <p className={styles.back}>
            <NextLink href="/" className="button">
              Retour &agrave; l&rsquo;accueil
            </NextLink>
          </p>
        </div>
      </div>
    </Layout>
  );
}
