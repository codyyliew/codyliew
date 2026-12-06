import { afterEach, describe, expect, it, vi } from "vitest";
import { LettersApiError, describeFailure, listLetters } from "./letters-api";

function stubResponse(status: number, body: unknown) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("API errors", () => {
  it("uses a string detail as the message", async () => {
    stubResponse(400, { detail: "subject must not be blank" });
    await expect(listLetters()).rejects.toMatchObject({ status: 400, message: "subject must not be blank" });
  });

  it("joins validation issues into one message", async () => {
    stubResponse(422, { detail: [{ msg: "bad recipient" }, { msg: "bad date" }] });
    await expect(listLetters()).rejects.toThrow("bad recipient; bad date");
  });

  it("falls back to the status when the body is not JSON", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>", { status: 502 })));
    await expect(listLetters()).rejects.toThrow("Request failed (502)");
  });
});

describe("describeFailure", () => {
  it("asks the user to sign in again on 401", () => {
    expect(describeFailure(new LettersApiError(401, "nope"))).toMatch(/sign in again/);
  });

  it("reports a network failure as unreachable", () => {
    expect(describeFailure(new TypeError("fetch failed"))).toBe("Could not reach the server.");
  });
});
