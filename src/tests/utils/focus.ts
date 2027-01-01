import { act } from '@testing-library/react';

export const returnToTab = () => act(async () => {
    window.dispatchEvent(new Event('visibilitychange'));
});

export const reconnect = () => act(async () => {
    window.dispatchEvent(new Event('offline'));
    window.dispatchEvent(new Event('online'));
});
