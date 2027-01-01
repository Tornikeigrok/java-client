import type { ApiError } from '@/lib/utils/api-request';
import type { VisitorContactType } from '@/lib/utils/input-validation';
import { CONTACT_ERRORS, OTHER_SERVICE, VISITOR_COPY as COPY } from '../constants/contact-constants';

export const FIELD_BOX =
  'relative overflow-hidden rounded-xl border border-[#1C1A17]/15 bg-[#F5F2EB] transition-[border-color,background-color] duration-300 not-focus-within:hover:border-[#1C1A17]/35 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-[#4E5D41] after:transition-[scale] after:duration-700 after:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:after:transition-none';

export const INPUT_BOX = `${FIELD_BOX} focus-within:border-[#4E5D41]/60 focus-within:bg-white focus-within:after:scale-x-100 has-aria-invalid:border-[#B4432F]! has-aria-invalid:after:bg-[#B4432F]`;

export const sendProblem = ({ status }: ApiError) =>
  status === undefined ? CONTACT_ERRORS.network : status === 429 ? CONTACT_ERRORS.tooMany : CONTACT_ERRORS.generic;

export function visitorMessage({ name, phone, zip, service, other, message }: VisitorContactType) {
  const details = [
    [COPY.name, name],
    [COPY.phone, phone],
    [COPY.zip, zip],
    [COPY.service, service === OTHER_SERVICE && other ? `${service}: ${other}` : service],
  ];
  const lines = details.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return `${lines.join('\n')}\n\n${message}`;
}
