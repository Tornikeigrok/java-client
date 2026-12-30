import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/utils/api-request';
import { POINTS_ENDPOINT } from '../constants/settings-constants';

export interface Points {
  points: number;
  pointsPerVisit: number;
  pointsPerWorkplaceVisit: number;
  freeVisitAt: number;
}

export function usePoints() {
  return useQuery<Points>({
    queryKey: [POINTS_ENDPOINT],
    queryFn: () => apiRequest(POINTS_ENDPOINT, 'GET'),
  });
}
