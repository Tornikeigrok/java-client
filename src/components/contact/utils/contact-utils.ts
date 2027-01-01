import type { ApiError } from '@/lib/utils/api-request';
import type { VisitorContactType } from '@/lib/utils/input-validation';
import { CONTACT_ERRORS, VISITOR_COPY as COPY } from '../constants/contact-constants';

export const sendProblem = ({ status }: ApiError) =>
  status === undefined ? CONTACT_ERRORS.network : status === 429 ? CONTACT_ERRORS.tooMany : CONTACT_ERRORS.generic;

export function visitorMessage({ name, phone, zip, service, message }: VisitorContactType) {
  const details = [
    [COPY.name, name],
    [COPY.phone, phone],
    [COPY.zip, zip],
    [COPY.service, service],
  ];
  const lines = details.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return `${lines.join('\n')}\n\n${message}`;
}
