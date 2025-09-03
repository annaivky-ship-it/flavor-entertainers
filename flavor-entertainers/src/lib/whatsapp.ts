export async function sendWhatsApp(toPhone: string, text: string) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN || '';
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
  if (!token || !phoneNumberId) throw new Error('WhatsApp API not configured');
  const url = `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`;
  const payload = {
    messaging_product: 'whatsapp',
    to: toPhone.replace(/^\+/, ''),
    type: 'text',
    text: { preview_url: false, body: text },
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`WhatsApp API failed: ${await res.text()}`);
  return await res.json();
}