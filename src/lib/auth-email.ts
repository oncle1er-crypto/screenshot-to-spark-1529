type AuthErrorLike = { code?: string | undefined; message?: string | undefined } | null | undefined;

/** Supabase signale un compte non confirmé par un code, parfois seulement dans le message. */
export function needsEmailConfirmation(error: AuthErrorLike): boolean {
  if (!error) return false;
  if (error.code === "email_not_confirmed") return true;
  return /email not confirmed|not confirmed/i.test(error.message ?? "");
}
