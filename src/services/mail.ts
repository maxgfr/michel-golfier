import nodemailer, { type Transporter } from "nodemailer";
import { ContactBody } from "../../pages/api/contact";
import { generateMailTemplate, generateMailText } from "../utils/mail";

export class MailService {
  private static instance: MailService;
  private transporter: Transporter;

  protected constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_SERVER,
      port: parseInt(process.env.SMTP_PORT ?? "", 10),
      secure: false,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  public static getInstance(): MailService {
    if (!MailService.instance) {
      MailService.instance = new MailService();
    }

    return MailService.instance;
  }

  public async sendMail(
    body: ContactBody,
    subject = "Nouveau message de votre site"
  ): Promise<void> {
    const html = generateMailTemplate(body.name, body.email, body.message);
    await this.transporter.sendMail({
      from: process.env.FROM_EMAIL,
      to: process.env.TO_EMAIL,
      // Answering the message answers its author
      replyTo: body.email,
      subject,
      text: generateMailText(body.name, body.email, body.message),
      html,
    });
  }
}
