import type { NextApiRequest, NextApiResponse } from "next";
import { MailService } from "../../src/services/mail";
import { verifyTurnstileToken } from "../../src/services/turnstile";
import {
  LINK_ERROR_MESSAGE,
  containsLink,
  looksLikeSpam,
} from "../../src/utils/spam";
import { z } from "zod";

type Data = {
  message: string;
};

// Rate limiting simple en mémoire (en production, utiliser Redis)
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 3; // 3 requêtes par minute max

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now - record.lastReset > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return false;
  }
  
  record.count++;
  return record.count > RATE_LIMIT_MAX;
}

const ContactBody = z.object({
  name: z.string().min(1).max(50),
  email: z.string().email(),
  message: z.string().min(10).max(50000),
  // Honeypot: stays empty for people, robots fill it in
  website: z.string().optional(),
  turnstileToken: z.string().max(2048).optional(),
});

export type ContactBody = z.infer<typeof ContactBody>;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  if (req.method === "POST") {
    try {
      // Récupérer l'IP pour le rate limiting
      const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0] || 
                 req.socket.remoteAddress || 
                 "unknown";
      
      // Vérifier le rate limit
      if (isRateLimited(ip)) {
        res.status(429).json({
          message: "Trop de requêtes. Veuillez réessayer dans une minute.",
        });
        return;
      }
      
      const parsed = ContactBody.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message:
            "Votre message est incomplet. Veuillez vérifier votre nom, votre email et votre message.",
        });
        return;
      }
      const body = parsed.data;

      
      // Honeypot and spam detection. Autofill tools can fill the honeypot too, so the
      // refusal is told: a success would make a real message disappear.
      if (body.website || looksLikeSpam(body.name) || looksLikeSpam(body.message)) {
        res.status(400).json({
          message: "Votre message semble invalide. Veuillez réessayer.",
        });
        return;
      }
      
      if (containsLink(body.name) || containsLink(body.message)) {
        res.status(400).json({ message: LINK_ERROR_MESSAGE });
        return;
      }
      
      // Human verification comes last because a token can only be used once
      const verification = body.turnstileToken
        ? await verifyTurnstileToken(body.turnstileToken, ip)
        : "rejected";
      if (verification === "unavailable") {
        res.status(503).json({
          message:
            "La vérification anti-robot est momentanément indisponible. Veuillez réessayer plus tard.",
        });
        return;
      }
      if (verification !== "valid") {
        res.status(400).json({
          message: "La vérification anti-robot a échoué. Veuillez réessayer.",
        });
        return;
      }
      
      await MailService.getInstance().sendMail(body);
      res.status(201).json({ message: `Le message a été envoyé avec succès.` });
    } catch {
      res.status(500).json({
        message: `Une erreur est survenue, veuillez réessayer plus tard.`,
      });
    }
  } else {
    res.setHeader("Allow", "POST");
    res.status(405).json({ message: `Méthode non autorisée.` });
  }
}
