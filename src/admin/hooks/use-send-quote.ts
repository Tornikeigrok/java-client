import { useMutation } from '@tanstack/react-query';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';

interface SendQuoteBody {
    price: number;
    organizerNote: string;
    /** ISO timestamp. */
    expiresAt: string;
}

export function useSendQuote(bookingId: number) {
    return useMutation<unknown, ApiError, SendQuoteBody>({
        mutationFn: (body) => apiRequest(`/api/admin/send-quote/${bookingId}`, 'POST', body),
    })
}
