import { createHash } from 'node:crypto';
import type { ProzorroTender } from './prozorro.types.js';

export function calculateTenderHash(tender: ProzorroTender): string {
  const content = {
    title: tender.title,
    description: tender.description,
    buyerName: tender.procuringEntity?.name,
    amount: tender.value?.amount,
    currency: tender.value?.currency,
    status: tender.status,
    publishedAt: tender.datePublished,
    deadlineAt: tender.tenderPeriod?.endDate,
  };

  return createHash('sha256')
    .update(JSON.stringify(content))
    .digest('hex');
}
