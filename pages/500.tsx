import type { NextPage } from "next";
import { ErrorPage } from "../src/components/error-page";
import { SEO } from "../src/components/seo";

const Page: NextPage = () => {
  return (
    <>
      <SEO
        title="Erreur serveur | Michel Golfier"
        description="Une erreur est survenue. Merci de réessayer dans un instant."
        noIndex
      />
      <ErrorPage code="500" title="Une erreur est survenue">
        Le serveur n&rsquo;a pas pu afficher cette page. Merci de r&eacute;essayer
        dans un instant.
      </ErrorPage>
    </>
  );
};

export default Page;
