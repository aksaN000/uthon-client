const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email or password is incorrect",
  USER_ALREADY_EXISTS: "An account with this email already exists. Try logging in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists. Try logging in instead.",
  PASSWORD_TOO_SHORT: "Password must be at least 6 characters",
  INVALID_EMAIL: "Enter a valid email address",
};

export function authErrorMessage(error: { code?: string; message?: string }, fallback: string) {
  return (error.code && MESSAGES[error.code]) || error.message || fallback;
}

export const DEMO_ACCOUNTS = {
  volunteer: { email: "demo.volunteer@uthon.app", password: "Volunteer123", label: "Demo volunteer" },
  organiser: { email: "demo.organiser@uthon.app", password: "Organiser123", label: "Demo organiser" },
} as const;
