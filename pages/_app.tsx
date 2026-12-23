import "../styles/globals.css";
import type { AppProps } from "next/app";

import { Header } from "../src/components/header";
import { Footer } from "../src/components/footer";
import { Insights } from "../src/components/analytics";
import { italic, roman } from "../src/fonts";

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <div className={`${roman.variable} ${italic.variable} site`}>
      <Header
        links={[
          { href: "/#ouvrages", label: "Mes ouvrages" },
          { href: "/biographie", label: "Biographie" },
          { href: "/contact", label: "Contact" },
        ]}
        title="Michel Golfier"
      />
      <Component {...pageProps} />
      <Insights />
      <Footer />
    </div>
  );
}

export default MyApp;
