export type EmailScenario =
  | 'registered_pending'
  | 'verified'
  | 'duplicate_upi'
  | 'wrong_screenshot'
  | 'invalid_utr'
  | 'incorrect_amount'
  | 'rejected_custom';

export type RejectionReasonCode = Exclude<
  EmailScenario,
  'registered_pending' | 'verified'
>;

export const REJECTION_REASON_PRESETS: Record<
  RejectionReasonCode,
  { label: string; defaultText: string }
> = {
  wrong_screenshot: {
    label: 'Wrong / Blurry Payment Screenshot',
    defaultText:
      'The uploaded payment screenshot does not clearly show an official UPI receipt for AAROHAN-2K27 (wrong image, cropped, or unreadable).',
  },
  invalid_utr: {
    label: 'Invalid / Mismatched 12-Digit UTR',
    defaultText:
      'The 12-digit UPI Transaction ID / UTR entered is invalid or does not match our bank/UPI statement.',
  },
  duplicate_upi: {
    label: 'Duplicate UPI / Same UTR Used Twice',
    defaultText:
      'The submitted 12-digit UPI Transaction ID / UTR has already been used for another registration. Duplicate payment references are not accepted.',
  },
  incorrect_amount: {
    label: 'Incorrect Payment Amount',
    defaultText:
      'The paid amount does not match the required per-person fee for your selected event and team size.',
  },
  rejected_custom: {
    label: 'Other Custom Reason',
    defaultText: '',
  },
};
