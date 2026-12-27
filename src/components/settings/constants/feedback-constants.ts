export const FEEDBACK_ENDPOINT = '/api/feedback';
export const MAX_FEEDBACK_LENGTH = 1000;

export const FEEDBACK_COPY = {
  title: 'How are we',
  accent: 'doing?',
  body: 'Tell us what’s working and what we could do better. You can send this once, so take your time.',
  rating: 'Your rating',
  message: 'Your feedback',
  placeholder: 'What stood out, good or bad?',
  submit: 'Send feedback',
  sending: 'Sending…',
};

export const FEEDBACK_PANEL_COPY = {
  label: 'Share your experience',
  open: 'Leave a review',
  given: 'We have your review',
  thanks: 'Thank you for taking the time.',
};

export const STAR_RATINGS = [
  { value: '1', label: '1 star' },
  { value: '2', label: '2 stars' },
  { value: '3', label: '3 stars' },
  { value: '4', label: '4 stars' },
  { value: '5', label: '5 stars' },
];

export const FEEDBACK_SENT_TOAST = { title: 'Thank you.', description: 'Your feedback is on its way to us.' };
export const FEEDBACK_ALREADY_SENT_TOAST = { title: 'We already have your feedback.', description: 'Thank you for taking the time.' };
export const FEEDBACK_ERROR = 'That didn’t go through. Please try again in a moment.';
