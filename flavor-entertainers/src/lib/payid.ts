export function buildPayIdInstruction(amountCents: number, bookingRef: string) {
  const dollars = (amountCents / 100).toFixed(2);
  const payid = process.env.BUSINESS_PAYID || '';
  const business = process.env.BUSINESS_NAME || 'Flavor Entertainers';
  const reference = `FE-${bookingRef}`;
  const steps = [
    'Open your banking app',
    'Choose “PayID” payment',
    `PayID: ${payid}`,
    `Amount: $${dollars}`,
    `Reference: ${reference}`,
    'Confirm and complete',
  ];
  return { business, payid, amount: dollars, reference, steps };
}