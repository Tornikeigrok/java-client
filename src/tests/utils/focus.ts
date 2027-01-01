import { act } from '@testing-library/react';

export const returnToTab = () => act(async () => {
    window.dispatchEvent(new Event('visibilitychange'));
});
