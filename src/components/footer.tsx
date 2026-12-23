import { ExternalIcon } from "./icons";
import styles from "./footer.module.css";

export function Footer(): React.JSX.Element {
  return (
    <footer className={styles.rule}>
      <div className={`shell ${styles.footer}`}>
        <p>&copy; Michel Golfier &mdash; Auteur auvergnat</p>
        <a
          href="https://github.com/maxgfr/michel-golfier"
          target="_blank"
          rel="noopener noreferrer"
        >
          Code source <ExternalIcon />
        </a>
      </div>
    </footer>
  );
}
