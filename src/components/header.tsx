import NextLink from "next/link";
import { useRouter } from "next/router";
import styles from "./header.module.css";

type Props = {
  title: string;
  links: { href: string; label: string }[];
};

export function Header({ title, links }: Props): React.JSX.Element {
  const { pathname } = useRouter();

  const current = (href: string): "page" | "true" | undefined => {
    if (pathname === href) return "page";
    // A book page belongs to the list of books
    return href === "/#ouvrages" && pathname.startsWith("/ouvrages/")
      ? "true"
      : undefined;
  };

  return (
    <header className={styles.rule}>
      <div className={`shell ${styles.header}`}>
        <NextLink href="/" className={styles.name}>
          {title}
        </NextLink>
        <nav aria-label="Menu">
          <ul className={styles.links}>
            {links.map(({ href, label }) => (
              <li key={href}>
                {/* Loaded when pointed at: readers of a book do not need the
                    scripts of the contact form */}
                <NextLink
                  href={href}
                  prefetch={false}
                  className={styles.link}
                  aria-current={current(href)}
                >
                  {label}
                </NextLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
