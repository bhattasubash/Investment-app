import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService implements OnModuleInit {
  private transporter!: nodemailer.Transporter;
  private fromEmail!: string;
  private fromName!: string;

  constructor(
    @Inject(ConfigService) private configService: ConfigService,
  ) {
    this.initTransporter();
  }

  private initTransporter() {
    const host = this.configService.get<string>('SMTP_HOST') || 'smtp.gmail.com';
    const portRaw = this.configService.get<any>('SMTP_PORT') || 587;
    const port = Number(portRaw);
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASSWORD');

    this.fromEmail = this.configService.get<string>('SMTP_FROM_EMAIL') || 'mismatch2026@gmail.com';
    this.fromName = this.configService.get<string>('SMTP_FROM_NAME') || 'Investment Platform';

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user && pass ? { user, pass } : undefined,
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  async onModuleInit() {
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASSWORD');
    
    if (!user || !pass) {
      console.warn('⚠️ [MailService] SMTP credentials are not fully configured. Email delivery will be stubbed.');
      return;
    }

    try {
      await this.transporter.verify();
      console.log('✅ SMTP Mail Transporter verified and ready.');
    } catch (err: any) {
      console.error('⚠️ [MailService] SMTP connection verification failed:', err.message || err);
      console.warn('⚠️ [MailService] Email delivery will be unavailable until SMTP credentials are corrected. Server will continue.');
    }
  }

  /**
   * Helper utility to render a responsive, modern HTML email shell.
   */
  private getHtmlLayout(title: string, bodyContent: string, buttonText?: string, buttonUrl?: string): string {
    const buttonHtml = (buttonText && buttonUrl) ? `
      <div style="margin: 32px 0; text-align: center;">
        <a href="${buttonUrl}" style="background-color: #6366f1; color: #ffffff; padding: 12px 24px; font-weight: 600; text-decoration: none; border-radius: 8px; display: inline-block; font-size: 15px; box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.2);">
          ${buttonText}
        </a>
      </div>
    ` : '';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; color: #1f2937;">
        <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03); border: 1px solid #e5e7eb;">
          <!-- Header -->
          <div style="background-color: #0f172a; padding: 32px; text-align: center; border-bottom: 4px solid #6366f1;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; text-transform: uppercase;">
              Investment Platform
            </h1>
          </div>
          <!-- Content -->
          <div style="padding: 40px 32px;">
            <h2 style="margin-top: 0; margin-bottom: 20px; font-size: 20px; font-weight: 700; color: #111827; letter-spacing: -0.02em;">
              ${title}
            </h2>
            <div style="font-size: 16px; line-height: 1.6; color: #4b5563; margin-bottom: 24px;">
              ${bodyContent}
            </div>
            ${buttonHtml}
            <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #f3f4f6; font-size: 14px; color: #9ca3af; line-height: 1.5;">
              This email was sent automatically by the system. If you did not request this, please secure your account.
            </div>
          </div>
          <!-- Footer -->
          <div style="background-color: #f9fafb; padding: 24px 32px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #f3f4f6;">
            &copy; ${new Date().getFullYear()} Investment Platform. All rights reserved.
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Public health-check probe: calls nodemailer's transporter.verify()
   * which opens a real SMTP connection and checks credentials.
   * Throws on failure (caller decides what to do); resolves silently if healthy.
   */
  async verifyTransporter(): Promise<void> {
    await this.transporter.verify();
  }

  async sendMail(options: {
    to: string;
    subject: string;
    html: string;
    text: string;
  }) {
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASSWORD');

    if (!user || !pass) {
      console.log('--------------------------------------------------');
      console.log(`[STUBBED EMAIL SENDER] to: ${options.to}`);
      console.log(`Subject: ${options.subject}`);
      console.log(`Text: ${options.text}`);
      console.log('--------------------------------------------------');
      return;
    }

    // Defensive: ensure 'to' is explicitly provided and not empty. Fall back to the
    // configured fromEmail only if no recipient is available (should not happen).
    const toAddress = options.to && options.to.trim() !== '' ? options.to : this.fromEmail;

    console.log(`[MailService] Dispatching email. from=${this.fromEmail} to=${toAddress} subject=${options.subject}`);

    const delivery = await this.transporter.sendMail({
      from: `"${this.fromName}" <${this.fromEmail}>`,
      to: toAddress,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });

    console.log(
      `[MailService] SMTP delivery accepted=${delivery.accepted.join(',') || 'none'} ` +
      `rejected=${delivery.rejected.join(',') || 'none'} messageId=${delivery.messageId}`,
    );
  }

  /**
   * Helper to send custom themed emails directly.
   */
  async sendStyledMail(options: {
    to: string;
    subject: string;
    title: string;
    bodyContent: string;
    text: string;
    buttonText?: string;
    buttonUrl?: string;
  }) {
    const html = this.getHtmlLayout(options.title, options.bodyContent, options.buttonText, options.buttonUrl);
    await this.sendMail({
      to: options.to,
      subject: options.subject,
      html,
      text: options.text,
    });
  }
}
