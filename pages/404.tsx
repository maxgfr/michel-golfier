import type { NextPage } from "next";
import { ErrorPage } from "../src/components/error-page";
import { SEO } from "../src/components/seo";

const Page: NextPage = () => {
  return (
    <>
      <SEO
        title="Michel Golfier | Page introuvable"
        description="Cette page n'existe pas ou a été déplacée."
        noIndex
      />
      <ErrorPage code="404" title="Page introuvable">
        La page que vous cherchez n&rsquo;existe pas ou a &eacute;t&eacute;
        d&eacute;plac&eacute;e. Vous pouvez revenir &agrave; l&rsquo;accueil pour
        retrouver mes ouvrages.
      </ErrorPage>
    </>
  );
};

export default Page;
