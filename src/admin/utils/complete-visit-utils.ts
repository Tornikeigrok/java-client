import type { ApiError } from '@/lib/utils/api-request';
import { COMPLETE_VISIT_ERRORS as ERRORS } from '../constants/quote-review-constants';

export function completeVisitProblem({ status }: ApiError) {
  if (status === 400) return ERRORS.tooEarly;
  if (status === 409) return ERRORS.conflict;
  return ERRORS.failed;
}
