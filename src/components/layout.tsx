type Props = {
  children: React.ReactNode;
};

export function Layout({ children }: Props): React.JSX.Element {
  return (
    <main id="contenu" className="shell main" tabIndex={-1}>
      {children}
    </main>
  );
}
