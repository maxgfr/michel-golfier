import type { NextPage } from "next";
import { Layout } from "../src/components/layout";
import { Formik, type FormikHelpers, type FormikProps } from "formik";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

import * as Yup from "yup";
import { useRef, useState, useSyncExternalStore } from "react";
import { Toast, type ToastMessage } from "../src/components/toast";
import { BASE_URL } from "../src/config";
import { SEO } from "../src/components/seo";
import {
  WEBSITE_ID,
  breadcrumbSchema,
  personSchema,
  websiteSchema,
} from "../src/utils/jsonld";
import { LINK_ERROR_MESSAGE, containsLink } from "../src/utils/spam";
import styles from "../styles/contact.module.css";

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
    .max(50, "Nom trop long : 50 caractères au maximum")
    .test("no-link", LINK_ERROR_MESSAGE, hasNoLink)
    .required("Veuillez entrer votre nom"),
  message: Yup.string()
    .min(10, "Message trop court : 10 caractères au minimum")
    .max(50000, "Message trop long : 50 000 caractères au maximum")
    .test("no-link", LINK_ERROR_MESSAGE, hasNoLink)
    .required("Veuillez entrer votre message"),
  email: Yup.string()
    .email("Email non valide, exemple : nom@exemple.fr")
    .required("Veuillez compléter votre email"),
});

type FormValues = {
  name: string;
  email: string;
  message: string;
  website: string;
};

// In the order of the page
const FIELDS = [
  { name: "name", label: "Nom", placeholder: "Votre nom", autoComplete: "name" },
  {
    name: "email",
    label: "Email",
    placeholder: "Votre email",
    autoComplete: "email",
    type: "email",
  },
  { name: "message", label: "Message", placeholder: "Votre message" },
] as const;

type FieldProps = {
  field: (typeof FIELDS)[number];
  form: FormikProps<FormValues>;
};

function TextField({ field, form }: FieldProps) {
  const { name, label, ...attributes } = field;
  const error = form.touched[name] ? form.errors[name] : undefined;
  const props = {
    ...form.getFieldProps(name),
    ...attributes,
    id: name,
    className: styles.input,
    // What is typed while the message leaves would be erased with it
    readOnly: form.isSubmitting,
    "aria-required": true,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${name}-error` : undefined,
  };

  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {name === "message" ? (
        <textarea {...props} rows={8} />
      ) : (
        <input {...props} />
      )}
      {error && (
        <p id={`${name}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

const neverChanges = () => () => {};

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
  // False in the page sent by the server, true once the scripts handle the form
  const isReady = useSyncExternalStore(neverChanges, () => true, () => false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const onVerificationSuccess = (token: string): void => {
    turnstileToken.current = token;
    setVerificationMessage(null);
  };

  const onVerificationError = (): void => {
    turnstileToken.current = null;
    setVerificationMessage(VERIFICATION_FAILED_MESSAGE);
  };

  const onSubmit = async (
    values: FormValues,
    actions: FormikHelpers<FormValues>
  ): Promise<void> => {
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

      // What the API answers for a sent message: a maintenance page may be a 200
      if (response.status === 201) {
        setStatus(Status.SUCCESS);
        setToast({
          title: "Message envoyé !",
          description: "Merci pour votre message. Je vous répondrai bientôt.",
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
      // Filled by an autofill tool, it would have every new attempt refused
      actions.setFieldValue("website", "", false);
      setApiError(errorMessage);
      setToast({
        title: "Erreur",
        description:
          errorMessage ??
          "Une erreur est survenue lors de l'envoi. Veuillez réessayer.",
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
        title="Contacter Michel Golfier, auteur de livres sur l'Auvergne"
        description="Écrivez à Michel Golfier, auteur auvergnat, pour une question sur ses livres d'histoire locale ou pour commander un exemplaire de son quatrième ouvrage."
        url={`${BASE_URL}/contact`}
        jsonLd={[
          websiteSchema,
          personSchema,
          {
            "@type": "ContactPage",
            "@id": `${BASE_URL}/contact#webpage`,
            url: `${BASE_URL}/contact`,
            name: "Contacter Michel Golfier, auteur de livres sur l'Auvergne",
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
        <div className="split">
          <div className="split-title">
            <h1>Contact</h1>
            <p className="lede">
              N&rsquo;hésitez pas à me contacter pour toute question sur mes ouvrages.
            </p>
          </div>

          <Formik
            onSubmit={onSubmit}
            initialValues={initialValues}
            validationSchema={FormSchema}
          >
            {(form) => (
              <form
                className={styles.form}
                // Never the default: it would write the message in the address
                method="post"
                noValidate
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (form.isSubmitting) return;
                  const errors = await form.validateForm();
                  const firstInvalid = FIELDS.find(({ name }) => errors[name]);
                  if (firstInvalid) {
                    document.getElementById(firstInvalid.name)?.focus();
                  }
                  await form.submitForm();
                }}
              >
                {FIELDS.map((field) => (
                  <TextField key={field.name} field={field} form={form} />
                ))}
                {/* Honeypot: people never see this field, robots fill it in */}
                <div className={styles.honeypot} aria-hidden="true">
                  <input
                    {...form.getFieldProps("website")}
                    type="text"
                    id="website"
                    autoComplete="off"
                    tabIndex={-1}
                  />
                </div>
                {TURNSTILE_SITE_KEY && (
                  <div className={styles.verification}>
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
                  </div>
                )}
                {verificationMessage && (
                  <p className={styles.error} role="alert">
                    {verificationMessage}
                  </p>
                )}
                <button
                  type="submit"
                  className={`button ${styles.send}`}
                  disabled={!isReady || form.isSubmitting}
                >
                  Envoyer mon message
                </button>
                {status === Status.SUCCESS && (
                  <p className={styles.success}>
                    Votre message a bien été envoyé, je vous répondrai dans les
                    plus brefs délais.
                  </p>
                )}
                {status === Status.ERROR && (
                  <p className={styles.error} role="alert">
                    {apiError ??
                      "Une erreur est survenue lors de l'envoi de votre message, veuillez réessayer plus tard."}
                  </p>
                )}
              </form>
            )}
          </Formik>
        </div>
        <Toast message={toast} onClose={() => setToast(null)} />
      </Layout>
    </>
  );
};

export default Page;
