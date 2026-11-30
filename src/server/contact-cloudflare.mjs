import { createContactHandler as createHandler, requireMailAddresses, mailUnavailable } from './contact-handler.mjs';

function prepareCloudflareDelivery(env, defaultRecipient) {
  const binding = env.CONTACT_EMAIL;
  if (!binding || typeof binding.send !== 'function') throw mailUnavailable();
  const { from, to } = requireMailAddresses(env.CONTACT_FROM_EMAIL, env.CONTACT_TO_EMAIL?.trim() || defaultRecipient);

  return {
    from, to, fromName: env.CONTACT_FROM_NAME,
    async send(message) {
      const result = await binding.send({
        from: { email: message.from.address, name: message.from.name },
        to: message.to.address,
        replyTo: { email: message.replyTo.address, name: message.replyTo.name },
        subject: message.subject,
        text: message.text,
      });
      if (!result?.messageId) throw new Error('CLOUDFLARE_EMAIL_NOT_ACCEPTED');
    },
  };
}

export function createContactHandler(options = {}) {
  return createHandler({ ...options, prepareDelivery: prepareCloudflareDelivery });
}
