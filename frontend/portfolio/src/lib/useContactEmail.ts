import { useSyncExternalStore } from "react";
import { assembleEmail, type ContactEmail } from "@/lib/contactEmail";
import { emailParts } from "@/lib/portfolioData";

let assembledEmail: ContactEmail | null = null;

function readAssembledEmail(): ContactEmail {
  assembledEmail ??= assembleEmail(emailParts);
  return assembledEmail;
}

const subscribeToNothing = () => () => {};
const readServerEmail = () => null;

export function useContactEmail(): ContactEmail | null {
  return useSyncExternalStore(subscribeToNothing, readAssembledEmail, readServerEmail);
}
