import { describe, expect, it } from "vitest";
import { assembleEmail } from "./contactEmail";

describe("assembleEmail", () => {
  it("joins the mailbox and domain labels into the full address and a mailto href", () => {
    expect(assembleEmail({ mailbox: "someone", domainLabels: ["mail", "example", "org"] })).toEqual({
      address: "someone@mail.example.org",
      href: "mailto:someone@mail.example.org",
    });
  });
});
