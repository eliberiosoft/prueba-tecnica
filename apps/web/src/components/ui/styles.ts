const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';

const BUTTON_BASE = `inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap shadow-xs transition-colors disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${FOCUS_RING}`;

export const BUTTON = {
  primary: `${BUTTON_BASE} bg-indigo-600 text-white hover:bg-indigo-500 disabled:hover:bg-indigo-600`,
  secondary: `${BUTTON_BASE} border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 disabled:hover:bg-white aria-disabled:hover:bg-white`,
  danger: `${BUTTON_BASE} bg-red-600 text-white hover:bg-red-500 disabled:hover:bg-red-600`,
} as const;

const ACTION_LINK_BASE = `rounded-sm text-sm font-medium underline-offset-4 hover:underline ${FOCUS_RING}`;

export const ACTION_LINK = {
  default: `${ACTION_LINK_BASE} text-indigo-700 hover:text-indigo-900`,
  danger: `${ACTION_LINK_BASE} cursor-pointer text-red-700 hover:text-red-900`,
} as const;

export const FIELD_LABEL = 'block text-sm font-medium text-gray-900';

export const CONTROL_BASE =
  'rounded-md border border-gray-300 bg-white text-sm text-gray-900 shadow-xs placeholder:text-gray-500 focus:border-indigo-600 focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 aria-invalid:border-red-600 aria-invalid:focus:outline-red-600';

export const FIELD_CONTROL = `block w-full px-3 py-2 ${CONTROL_BASE}`;
