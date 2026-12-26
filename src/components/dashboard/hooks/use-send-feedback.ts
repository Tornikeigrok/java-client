import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { FEEDBACK_ALREADY_SENT_TOAST, FEEDBACK_ENDPOINT, FEEDBACK_SENT_TOAST } from '../constants/dashboard-feedback-constants';

interface FeedbackBody {
  feedback: string;
  stars: number;
}

export function useSendFeedback() {
  const queryClient = useQueryClient();
  const markGiven = () =>
    queryClient.setQueryData<SignInResponse | null>(ME_QUERY_KEY, (user) => user && { ...user, feedbackGiven: true });

  return useMutation<void, ApiError, FeedbackBody>({
    mutationFn: (body) => apiRequest(FEEDBACK_ENDPOINT, 'POST', body),
    onSuccess: () => {
      markGiven();
      toast.success(FEEDBACK_SENT_TOAST.title, { description: FEEDBACK_SENT_TOAST.description });
    },
    onError: ({ status }) => {
      if (status !== 409) return;
      markGiven();
      toast.info(FEEDBACK_ALREADY_SENT_TOAST.title, { description: FEEDBACK_ALREADY_SENT_TOAST.description });
    },
  });
}
