import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID || '',
  process.env.TWILIO_AUTH_TOKEN || ''
);
const FROM = process.env.TWILIO_PHONE_NUMBER || '';

export async function sendSMS(to: string, body: string) {
  if (!FROM) throw new Error('Twilio from number not configured');
  const msg = await client.messages.create({ to, from: FROM, body });
  return msg.sid;
}