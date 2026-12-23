type Props = {
  children: React.ReactNode;
};

export function Layout({ children }: Props): React.JSX.Element {
  return <main className="shell main">{children}</main>;
}
