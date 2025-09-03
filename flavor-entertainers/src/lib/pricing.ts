export type CalcInput = {
  basePriceCents: number;
  extensionMinutes: number;
  hourlyRateCents?: number;
};

export function calcEarnings({
  basePriceCents,
  extensionMinutes,
  hourlyRateCents = 17000,
}: CalcInput) {
  // Business takes 30% of booking; 70% performer
  const basePerformer = Math.round(basePriceCents * 0.7);
  // Extension at 1.5x normal rate (minutes prorated)
  const extRatePerMin = (hourlyRateCents * 1.5) / 60;
  const extFee = Math.round(extRatePerMin * extensionMinutes);

  const totalPerformer = basePerformer + extFee;
  const referral = Math.round(totalPerformer * 0.1);
  const net = totalPerformer - referral;
  const businessRevenue = Math.round(basePriceCents * 0.3) + referral;
  return {
    performer: {
      basePerformer,
      extFee,
      totalPerformer,
      referral,
      net,
    },
    businessRevenue,
  };
}