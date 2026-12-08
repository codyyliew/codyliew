export type EmailParts = {
  mailbox: string;
  domainLabels: string[];
};

export type ContactEmail = {
  address: string;
  href: string;
};

export function assembleEmail(parts: EmailParts): ContactEmail {
  const address = [parts.mailbox, parts.domainLabels.join(".")].join("@");
  return { address, href: `mailto:${address}` };
}
