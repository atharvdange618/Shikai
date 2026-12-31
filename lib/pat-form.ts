export const MISSING_TOKEN_MESSAGE = "Enter a token.";
export const PAT_PREFIX_MESSAGE = "Token must start with ghp_ or github_pat_";
export const PAT_INVALID_MESSAGE = "Invalid token. Make sure it has the 'notifications' scope.";
export const PAT_OWNER_MESSAGE = "That token belongs to a different GitHub account.";

export function patInputError(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return MISSING_TOKEN_MESSAGE;
  if (!trimmed.startsWith("ghp_") && !trimmed.startsWith("github_pat_")) {
    return PAT_PREFIX_MESSAGE;
  }
  return null;
}

export function patOwnerMatches(login: string, owner: string): boolean {
  return owner.toLowerCase() === login.toLowerCase();
}
