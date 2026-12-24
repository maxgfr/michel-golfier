import xss from "xss";

export const generateMailTemplate = (
  name: string,
  email: string,
  message: string
): string => {
  // Sanitize les entrées pour éviter les attaques XSS
  const safeName = xss(name);
  const safeEmail = xss(email);
  const safeMessage = xss(message);
  
  return `
    <h1>Nouveau message de votre site</h1>
    <p>
      <strong>Nom:</strong> ${safeName}
    </p>
    <p>
      <strong>Email:</strong> ${safeEmail}
    </p>
    <p>
      <strong>Message:</strong>
    </p>
    <p style="white-space: pre-wrap">${safeMessage}</p>
  `;
};

// Plain text has no markup to defuse: escaped, "<3" would be read as "&lt;3"
export const generateMailText = (
  name: string,
  email: string,
  message: string
): string =>
  `Nouveau message de votre site\n\nNom: ${name}\nEmail: ${email}\nMessage:\n\n${message}\n`;
