const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const config = require('../config/config');
const logger = require('../core/utils/logger');

const LOGO_PATH = path.resolve(__dirname, '../../../frontend/public/llc-logo.png');

/**
 * Build a minimal, clean HTML email layout using either EMAIL_LOGO_URL
 * or an inline CID image without filename metadata.
 */
function buildEmailLayout({
  badgeText,
  badgeBg = '#EEF2FF',
  badgeColor = '#182B5E',
  heading,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  ctaColor = '#182B5E',
  secondaryNote,
}) {
  const hasLocalLogo = fs.existsSync(LOGO_PATH);
  const logoSrc = config.email.logoUrl || (hasLocalLogo ? 'cid:llc-logo' : '');
  const logoHtml = logoSrc
    ? `<img src="${logoSrc}" alt="Language Learning Campus" width="44" height="44" style="display: block; width: 44px; height: 44px; object-fit: contain; border-radius: 50%; border: 1px solid #E2E8F0; background: #ffffff;" />`
    : '';

  const ctaHtml = ctaLabel && ctaUrl
    ? `
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 26px 0 22px;">
        <tr>
          <td style="background: ${ctaColor}; border-radius: 6px;">
            <a href="${ctaUrl}" style="display: inline-block; padding: 12px 24px; color: #ffffff; font-size: 14px; font-weight: 700; text-decoration: none; letter-spacing: 0.01em;">
              ${ctaLabel}
            </a>
          </td>
        </tr>
      </table>
    `
    : '';

  const linkFallbackHtml = ctaUrl
    ? `
      <p style="margin: 0 0 8px; font-size: 12px; color: #64748B; line-height: 1.5;">
        If the button doesn't work, copy and paste this link into your browser:
      </p>
      <p style="margin: 0 0 18px; font-size: 12px; color: #182B5E; word-break: break-all; line-height: 1.5;">
        <a href="${ctaUrl}" style="color: #182B5E; text-decoration: underline;">${ctaUrl}</a>
      </p>
    `
    : '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F4F6FA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1E293B;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4F6FA; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 560px; background-color: #ffffff; border: 1px solid #E2E8F0; border-radius: 10px; overflow: hidden;">
          <!-- Top Accent -->
          <tr>
            <td style="height: 4px; background-color: #182B5E; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Brand Header -->
          <tr>
            <td style="padding: 24px 32px 18px; border-bottom: 1px solid #F1F5F9;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  ${logoHtml ? `<td style="padding-right: 12px; vertical-align: middle;">${logoHtml}</td>` : ''}
                  <td style="vertical-align: middle;">
                    <div style="font-size: 15px; font-weight: 800; color: #182B5E; letter-spacing: -0.01em;">
                      Language Learning Campus
                    </div>
                    <div style="font-size: 11px; font-weight: 600; color: #D9381E; text-transform: uppercase; letter-spacing: 0.08em; margin-top: 2px;">
                      Kalmunai · Sri Lanka
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 28px 32px 24px;">
              ${
                badgeText
                  ? `<div style="display: inline-block; padding: 4px 10px; border-radius: 999px; background-color: ${badgeBg}; color: ${badgeColor}; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 14px;">${badgeText}</div>`
                  : ''
              }
              <h1 style="margin: 0 0 14px; font-size: 22px; line-height: 1.3; font-weight: 800; color: #182B5E; letter-spacing: -0.02em;">
                ${heading}
              </h1>
              <div style="font-size: 14px; line-height: 1.65; color: #334155;">
                ${bodyHtml}
              </div>
              ${ctaHtml}
              ${linkFallbackHtml}
              ${
                secondaryNote
                  ? `<p style="margin: 16px 0 0; font-size: 12px; line-height: 1.5; color: #64748B;">${secondaryNote}</p>`
                  : ''
              }
            </td>
          </tr>

          <!-- Minimal Footer -->
          <tr>
            <td style="padding: 18px 32px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; font-size: 12px; color: #64748B; line-height: 1.5;">
              <div style="font-weight: 700; color: #182B5E;">Language Learning Campus</div>
              <div>Main Street, Kalmunai, Sri Lanka · +94756206756</div>
              <div>languagelearningcampus.llc@gmail.com</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Transactional Email Service Wrapper
 * Sends real SMTP emails via Nodemailer when SMTP credentials are configured,
 * and falls back to console logging in local development if SMTP is unconfigured.
 */
class EmailService {
  constructor() {
    this.transporter = null;
  }

  isSmtpConfigured() {
    return Boolean(config.email.smtpHost && config.email.smtpUser && config.email.smtpPass);
  }

  getTransporter() {
    if (!this.isSmtpConfigured()) {
      return null;
    }

    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: config.email.smtpHost,
        port: config.email.smtpPort,
        secure: config.email.smtpPort === 465,
        auth: {
          user: config.email.smtpUser,
          pass: config.email.smtpPass,
        },
      });
    }

    return this.transporter;
  }

  async dispatchEmail({ to, subject, text, html, fallbackLabel, fallbackUrl }) {
    const transporter = this.getTransporter();

    if (!transporter) {
      logger.warn(`[EMAIL] SMTP not configured; simulated ${fallbackLabel} email to ${to}`, {
        recipient: to,
        url: fallbackUrl || undefined,
      });

      if (!config.isProduction) {
        console.log('--------------------------------------------------');
        console.log(`✉️ [EMAIL SIMULATION] ${fallbackLabel}`);
        console.log(`To: ${to}`);
        if (fallbackUrl) console.log(`Link: ${fallbackUrl}`);
        console.log('--------------------------------------------------');
      }

      return { success: true, simulated: true, messageId: `mock-${Date.now()}` };
    }

    const fromAddress = config.email.from.includes('<')
      ? config.email.from
      : `"Language Learning Campus" <${config.email.from}>`;

    const attachments =
      !config.email.logoUrl && fs.existsSync(LOGO_PATH)
        ? [
            {
              content: fs.readFileSync(LOGO_PATH),
              filename: false,
              contentType: 'image/png',
              cid: 'llc-logo',
              contentDisposition: 'inline',
            },
          ]
        : [];

    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text,
      html,
      attachments,
    });

    logger.info(`[EMAIL] Sent ${fallbackLabel} email to ${to}`, {
      recipient: to,
      messageId: info.messageId,
    });

    return { success: true, simulated: false, messageId: info.messageId };
  }

  /**
   * Send email verification link
   * @param {string} toEmail
   * @param {string} rawToken
   * @param {string} fullName
   */
  async sendVerificationEmail(toEmail, rawToken, fullName = 'Student') {
    const verificationUrl = `${config.cors.origin}/verify-email?token=${rawToken}`;

    return await this.dispatchEmail({
      to: toEmail,
      subject: 'Verify Your Email — Language Learning Campus',
      fallbackLabel: `Verification Email for ${fullName}`,
      fallbackUrl: verificationUrl,
      text: `Hello ${fullName},\n\nThank you for registering with Language Learning Campus.\nPlease verify your email address by opening the link below:\n\n${verificationUrl}\n\nThis link expires in 24 hours.\n\nLanguage Learning Campus`,
      html: buildEmailLayout({
        badgeText: 'Email Verification',
        heading: 'Verify your email address',
        bodyHtml: `
          <p style="margin: 0 0 12px;">Hello <strong>${fullName}</strong>,</p>
          <p style="margin: 0;">Thank you for registering with <strong>Language Learning Campus</strong>. Please confirm your email address below to activate your student portal account.</p>
        `,
        ctaLabel: 'Verify Email Address',
        ctaUrl: verificationUrl,
        secondaryNote: 'This verification link expires in 24 hours. If you did not create an account, you can safely ignore this email.',
      }),
    });
  }

  /**
   * Send password reset link
   * @param {string} toEmail
   * @param {string} rawToken
   * @param {string} fullName
   */
  async sendPasswordResetEmail(toEmail, rawToken, fullName = 'User') {
    const resetUrl = `${config.cors.origin}/reset-password?token=${rawToken}`;

    return await this.dispatchEmail({
      to: toEmail,
      subject: 'Reset Your Password — Language Learning Campus',
      fallbackLabel: `Password Reset Email for ${fullName}`,
      fallbackUrl: resetUrl,
      text: `Hello ${fullName},\n\nWe received a request to reset your password.\nOpen the link below to set a new password:\n\n${resetUrl}\n\nThis link expires in 1 hour. If you did not request this, you can safely ignore this email.\n\nLanguage Learning Campus`,
      html: buildEmailLayout({
        badgeText: 'Password Reset',
        badgeBg: '#FEE2E2',
        badgeColor: '#D9381E',
        heading: 'Reset your password',
        bodyHtml: `
          <p style="margin: 0 0 12px;">Hello <strong>${fullName}</strong>,</p>
          <p style="margin: 0;">We received a request to reset your Language Learning Campus account password. Click the button below to choose a new password.</p>
        `,
        ctaLabel: 'Reset Password',
        ctaUrl: resetUrl,
        ctaColor: '#D9381E',
        secondaryNote: 'This link expires in 1 hour. If you did not request a password reset, no changes have been made.',
      }),
    });
  }

  /**
   * Send initial registration received notification
   */
  async sendRegistrationConfirmation(toEmail, registrationNumber, courseName, batchName) {
    const loginUrl = `${config.cors.origin}/login`;

    return await this.dispatchEmail({
      to: toEmail,
      subject: `Application Received (${registrationNumber}) — Language Learning Campus`,
      fallbackLabel: `Registration Confirmation (${registrationNumber})`,
      text: `Thank you for applying to Language Learning Campus.\n\nRegistration Number: ${registrationNumber}\nCourse: ${courseName}\nBatch: ${batchName}\nStatus: PENDING\n\nYou can sign in to the Student Portal at ${loginUrl} to track your admission status.\n\nLanguage Learning Campus`,
      html: buildEmailLayout({
        badgeText: 'Application Received',
        heading: 'Your registration has been submitted',
        bodyHtml: `
          <p style="margin: 0 0 16px;">Thank you for applying to <strong>Language Learning Campus</strong>. Your application is currently under review.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px 16px;">
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Registration No.</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #182B5E; text-align: right;">${registrationNumber}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Course</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #182B5E; text-align: right;">${courseName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Batch</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #182B5E; text-align: right;">${batchName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Status</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #B45309; text-align: right;">PENDING</td>
            </tr>
          </table>
        `,
        ctaLabel: 'Open Student Portal',
        ctaUrl: loginUrl,
      }),
    });
  }

  /**
   * Send seat confirmation email when admin confirms a student's registration
   */
  async sendSeatConfirmedEmail({
    toEmail,
    fullName = 'Student',
    registrationNumber,
    courseName,
    batchName,
    schedule,
    note,
  }) {
    const loginUrl = `${config.cors.origin}/login`;

    return await this.dispatchEmail({
      to: toEmail,
      subject: `Seat Confirmed (${registrationNumber}) — Language Learning Campus`,
      fallbackLabel: `Seat Confirmed (${registrationNumber})`,
      text: `Hello ${fullName},\n\nGreat news! Your seat at Language Learning Campus has been CONFIRMED.\n\nRegistration Number: ${registrationNumber}\nCourse: ${courseName}\nBatch: ${batchName}\nSchedule: ${schedule || 'Flexible'}\n${note ? `Note: ${note}\n` : ''}\nYou can sign in to your Student Portal at ${loginUrl}.\n\nLanguage Learning Campus`,
      html: buildEmailLayout({
        badgeText: 'Seat Confirmed',
        badgeBg: '#DCFCE7',
        badgeColor: '#116530',
        heading: 'Your seat is officially confirmed',
        bodyHtml: `
          <p style="margin: 0 0 12px;">Hello <strong>${fullName}</strong>,</p>
          <p style="margin: 0 0 16px;">Congratulations! Your admission to <strong>Language Learning Campus</strong> has been confirmed.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px 16px;">
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Registration No.</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #182B5E; text-align: right;">${registrationNumber}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Course</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #182B5E; text-align: right;">${courseName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Batch</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #182B5E; text-align: right;">${batchName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Schedule</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #182B5E; text-align: right;">${schedule || 'Flexible'}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-size: 13px; color: #64748B;">Status</td>
              <td style="padding: 4px 0; font-size: 13px; font-weight: 700; color: #116530; text-align: right;">CONFIRMED</td>
            </tr>
          </table>
          ${
            note
              ? `<p style="margin: 14px 0 0; padding: 10px 12px; background-color: #F8FAFC; border-left: 3px solid #182B5E; font-size: 13px; color: #334155;"><strong>Campus Note:</strong> ${note}</p>`
              : ''
          }
        `,
        ctaLabel: 'View Student Dashboard',
        ctaUrl: loginUrl,
        ctaColor: '#116530',
        secondaryNote: 'Please bring your registration number when visiting the campus reception for your student badge and course materials.',
      }),
    });
  }
}

module.exports = new EmailService();
