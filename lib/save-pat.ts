import { fetchPATOwner } from "@/lib/github-rest";
import {
  PAT_INVALID_MESSAGE,
  PAT_OWNER_MESSAGE,
  patInputError,
  patOwnerMatches,
} from "@/lib/pat-form";
import { savePAT } from "@/lib/secure-storage";

export class PatSaveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PatSaveError";
  }
}

/** Validates a PAT, checks that it belongs to `login`, then stores it. */
export async function saveOwnedPAT(raw: string, login: string): Promise<string> {
  const inputError = patInputError(raw);
  if (inputError) throw new PatSaveError(inputError);

  const pat = raw.trim();
  let owner: string;
  try {
    owner = await fetchPATOwner(pat);
  } catch {
    throw new PatSaveError(PAT_INVALID_MESSAGE);
  }

  if (!patOwnerMatches(login, owner)) {
    throw new PatSaveError(PAT_OWNER_MESSAGE);
  }

  await savePAT(pat);
  return pat;
}
