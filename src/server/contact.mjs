import nodemailer from 'nodemailer';
import { createContactHandler as createHandler, requireMailAddresses, mailUnavailable } from './contact-handler.mjs';

function prepareSmtpDelivery(env, defaultRecipient) {
  const host = env.SMTP_HOST?.trim();
  const port = Number(env.SMTP_PORT || 587);
  const { from, to } = requireMailAddresses(env.SMTP_FROM_EMAIL, env.CONTACT_TO_EMAIL?.trim() || defaultRecipient);
  // Unverschlüsseltes SMTP ausschließlich für den lokalen Testempfänger.
  const localTest = env.CONTACT_SMTP_LOCAL_TEST === 'true' &&
    ['127.0.0.1', '::1'].includes(host) && env.NODE_ENV !== 'production' && to.endsWith('@example.test');

  if (!host || !env.SMTP_USER || !env.SMTP_PASS || !Number.isInteger(port) ||
      (localTest ? port < 1 || port > 65535 : ![465, 587].includes(port))) {
    throw mailUnavailable();
  }
  return {
    from, to, fromName: env.SMTP_FROM_NAME,
    async send(message) {
      const transport = nodemailer.createTransport({
        host, port, secure: port === 465, requireTLS: !localTest && port !== 465,
        ignoreTLS: localTest, auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
        connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
        disableFileAccess: true, disableUrlAccess: true,
      });
      try {
        const info = await transport.sendMail(message);
        if (!info.accepted?.some(address => address.toLowerCase() === to.toLowerCase())) {
          throw new Error('SMTP_RECIPIENT_NOT_ACCEPTED');
        }
      } finally {
        transport.close();
      }
    },
  };
}

export function createContactHandler(options = {}) {
  const handle = createHandler({ ...options, prepareDelivery: prepareSmtpDelivery });
  return input => handle({ env: process.env, ...input });
}
