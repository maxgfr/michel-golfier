import {
  Box,
  Button,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Input,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import type { NextPage } from "next";
import { Layout } from "../src/components/layout";
import { Formik, Form, Field } from "formik";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

import * as Yup from "yup";
import { useRef, useState } from "react";
import { BASE_URL } from "../src/config";
import { SEO } from "../src/components/seo";
import {
  WEBSITE_ID,
  breadcrumbSchema,
  personSchema,
  websiteSchema,
} from "../src/utils/jsonld";
import { LINK_ERROR_MESSAGE, containsLink } from "../src/utils/spam";

// Inlined at build time
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const FORM_UNAVAILABLE_MESSAGE =
  "Le formulaire est momentanément indisponible. Veuillez réessayer plus tard.";
const VERIFICATION_PENDING_MESSAGE =
  "Veuillez patienter ou terminer la vérification anti-robot ci-dessus, puis renvoyez votre message. Si elle ne s'affiche pas, désactivez votre bloqueur de publicité et rechargez la page.";
const VERIFICATION_FAILED_MESSAGE =
  "La vérification anti-robot n'a pas pu se charger. Si vous utilisez un bloqueur de publicité, désactivez-le puis rechargez la page.";

const hasNoLink = (value?: string): boolean => !containsLink(value ?? "");

const FormSchema = Yup.object().shape({
  name: Yup.string()
    .max(50, "Nom trop long")
    .test("no-link", LINK_ERROR_MESSAGE, hasNoLink)
    .required("Veuillez entrer votre nom"),
  message: Yup.string()
    .min(10, "Message trop court!")
    .max(50000, "Message trop long")
    .test("no-link", LINK_ERROR_MESSAGE, hasNoLink)
    .required("Veuillez entrer votre message"),
  email: Yup.string()
    .email("Email non valide")
    .required("Veuillez compléter votre email"),
});

type FormValues = {
  name: string;
  email: string;
  message: string;
  website: string;
};

enum Status {
  SUCCESS,
  ERROR,
  IDLE,
}

const Page: NextPage = () => {
  const initialValues: FormValues = { name: "", email: "", message: "", website: "" };
  const [status, setStatus] = useState<Status>(Status.IDLE);
  // Message returned by the API, null when there is none to show
  const [apiError, setApiError] = useState<string | null>(null);
  const [verificationMessage, setVerificationMessage] = useState<string | null>(
    TURNSTILE_SITE_KEY ? null : FORM_UNAVAILABLE_MESSAGE
  );
  const turnstileRef = useRef<TurnstileInstance>(null);
  const turnstileToken = useRef<string | null>(null);
  const toast = useToast();

  const onVerificationSuccess = (token: string): void => {
    turnstileToken.current = token;
    setVerificationMessage(null);
  };

  const onVerificationError = (): void => {
    turnstileToken.current = null;
    setVerificationMessage(VERIFICATION_FAILED_MESSAGE);
  };

  const onSubmit = async (values: FormValues, actions: any): Promise<void> => {
    setStatus(Status.IDLE);
    setApiError(null);

    if (!turnstileToken.current) {
      // Keep a more specific message if there is already one
      setVerificationMessage((current) => current ?? VERIFICATION_PENDING_MESSAGE);
      return;
    }

    let errorMessage: string | null = null;
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          turnstileToken: turnstileToken.current,
        }),
      });

      if (response.ok) {
        setStatus(Status.SUCCESS);
        toast({
          title: "Message envoyé !",
          description: "Merci pour votre message. Je vous répondrai bientôt.",
          status: "success",
          duration: 5000,
          isClosable: true,
          position: "top",
        });
        actions.resetForm();
      } else {
        const data = await response.json().catch(() => null);
        if (typeof data?.message === "string") {
          errorMessage = data.message;
        }
        throw new Error("Erreur d'envoi");
      }
    } catch (error) {
      setStatus(Status.ERROR);
      setApiError(errorMessage);
      toast({
        title: "Erreur",
        description:
          errorMessage ??
          "Une erreur est survenue lors de l'envoi. Veuillez réessayer.",
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "top",
      });
    } finally {
      // A token can only be used once
      turnstileToken.current = null;
      turnstileRef.current?.reset();
      actions.setSubmitting(false);
    }
  };

  return (
    <>
      <SEO
        title="Michel Golfier | Contact"
        description="Contactez-moi sur cette page pour plus d'informations."
        url={`${BASE_URL}/contact`}
        jsonLd={[
          websiteSchema,
          personSchema,
          {
            "@type": "ContactPage",
            "@id": `${BASE_URL}/contact#webpage`,
            url: `${BASE_URL}/contact`,
            name: "Michel Golfier | Contact",
            isPartOf: { "@id": WEBSITE_ID },
            description:
              "Contactez Michel Golfier, auteur auvergnat, pour plus d'informations sur ses ouvrages.",
          },
          breadcrumbSchema([
            { name: "Accueil", item: BASE_URL },
            { name: "Contact" },
          ]),
        ]}
      />
      <Layout>
        {/* Page title */}
        <Box textAlign="center" mb={10}>
          <Text
            as="h1"
            fontFamily="heading"
            fontWeight="700"
            fontSize={{ base: "3xl", md: "4xl" }}
            color="brand.800"
            fontStyle="italic"
          >
            Contact
          </Text>
          <Box display="flex" alignItems="center" justifyContent="center" my={4}>
            <Box flex={1} maxW="60px" h="1px" bg="brand.300" />
            <Text mx={4} color="brand.400" fontSize="lg">&#9671;</Text>
            <Box flex={1} maxW="60px" h="1px" bg="brand.300" />
          </Box>
          <Text fontSize="md" color="warmGray.600" fontStyle="italic">
            N&rsquo;hésitez pas à me contacter pour toute question sur mes ouvrages.
          </Text>
        </Box>

        <Box maxW="600px" mx="auto">
        <Formik
          onSubmit={onSubmit}
          initialValues={initialValues}
          validationSchema={FormSchema}
        >
          {props => (
            <Form>
              <Field name="name">
                {({ field, form }: any) => (
                  <FormControl
                    isInvalid={form.errors.name && form.touched.name}
                    mt={4}
                  >
                    <FormLabel htmlFor="name">Nom</FormLabel>
                    <Input {...field} id="name" placeholder="Votre nom" />
                    <FormErrorMessage>{form.errors.name}</FormErrorMessage>
                  </FormControl>
                )}
              </Field>
              <Field name="email">
                {({ field, form }: any) => (
                  <FormControl
                    isInvalid={form.errors.email && form.touched.email}
                    mt={4}
                  >
                    <FormLabel htmlFor="email">Email</FormLabel>
                    <Input {...field} id="email" placeholder="Votre email" />
                    <FormErrorMessage>{form.errors.email}</FormErrorMessage>
                  </FormControl>
                )}
              </Field>
              <Field name="message">
                {({ field, form }: any) => (
                  <FormControl
                    isInvalid={form.errors.message && form.touched.message}
                    mt={4}
                  >
                    <FormLabel htmlFor="message">Message</FormLabel>
                    <Textarea
                      {...field}
                      id="message"
                      placeholder="Votre message"
                    />
                    <FormErrorMessage>{form.errors.message}</FormErrorMessage>
                  </FormControl>
                )}
              </Field>
              <Field name="website">
                {({ field }: any) => (
                  <Box
                    position="absolute"
                    left="-9999px"
                    aria-hidden="true"
                    tabIndex={-1}
                  >
                    <Input
                      {...field}
                      type="text"
                      id="website"
                      name="website"
                      autoComplete="off"
                      tabIndex={-1}
                    />
                  </Box>
                )}
              </Field>
              {TURNSTILE_SITE_KEY && (
                <Box mt={8}>
                  <Turnstile
                    ref={turnstileRef}
                    siteKey={TURNSTILE_SITE_KEY}
                    options={{ language: "fr", theme: "light", size: "flexible" }}
                    scriptOptions={{ onError: onVerificationError }}
                    onSuccess={onVerificationSuccess}
                    onError={onVerificationError}
                    onUnsupported={onVerificationError}
                    onExpire={() => {
                      turnstileToken.current = null;
                    }}
                  />
                </Box>
              )}
              {verificationMessage && (
                <Text mt={4} color="red.600" fontWeight="600" role="alert">
                  {verificationMessage}
                </Text>
              )}
              <Button
                mt={8}
                isLoading={props.isSubmitting}
                type="submit"
                name="Envoyer un message"
                aria-label="Envoyer un message"
              >
                Envoyer mon message
              </Button>
              {status === Status.SUCCESS && (
                <Box mt={4}>
                  <Text color="green.600" fontWeight="600">
                    Votre message a bien été envoyé, je vous répondrai dans les
                    plus brefs délais.
                  </Text>
                </Box>
              )}
              {status === Status.ERROR && (
                <Box mt={4}>
                  <Text color="red.600" fontWeight="600" role="alert">
                    {apiError ??
                      "Une erreur est survenue lors de l'envoi de votre message, veuillez réessayer plus tard."}
                  </Text>
                </Box>
              )}
            </Form>
          )}
        </Formik>
        </Box>
      </Layout>
    </>
  );
};

export default Page;
