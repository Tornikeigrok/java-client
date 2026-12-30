export const SAVE_ADDRESS_ENDPOINT = '/api/auth/address';
export const ADDRESS_PARAM = 'add';
export const ADDRESS_PARAM_VALUE = 'address';

export const ADDRESS_COPY = {
  label: 'Your address',
  body: 'Needed before you book a visit.',
  add: 'Add address',
  edit: 'Edit address',
};

export const ADDRESS_MODAL_COPY = {
  title: 'Where should we come?',
  body: 'Your organizer brings the plan. All we need is the door.',
  visitTo: 'Visit to',
  fields: {
    street: { label: 'Street address', placeholder: '12 Main St' },
    unit: { label: 'Unit (optional)', placeholder: 'Apt 4B' },
    city: { label: 'City', placeholder: 'New York' },
    state: { label: 'State', placeholder: 'Choose' },
    zip: { label: 'ZIP code', placeholder: '10001' },
  },
  save: 'Save address',
  saving: 'Saving address…',
  errors: {
    invalid: 'We couldn’t accept that address. Please check each line and try again.',
    network: 'We couldn’t reach the server. Check your connection and try again.',
    generic: 'We couldn’t save your address. Please try again.',
  },
};

export const ADDRESS_SAVED_TOAST = {
  title: 'Address saved.',
  description: 'Your organizer will know just where to go.',
};

export const US_STATES = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
  ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'], ['FL', 'Florida'],
  ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'],
  ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'],
  ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'],
  ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'],
  ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'],
  ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'],
  ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'],
  ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'],
  ['WY', 'Wyoming'],
] as const;
