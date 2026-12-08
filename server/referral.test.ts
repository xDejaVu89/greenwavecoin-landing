import { describe, it, expect } from "vitest";
import { ETH_ADDRESS_RE, ethAddressSchema, optionalEthAddressSchema } from "@shared/wallet";

const VALID = "0x7709cD433dCCf28467d2c9084f4d4db89f3E87B2";

describe("wallet address", () => {
  it("accepts 0x plus 40 hex characters", () => {
    expect(ETH_ADDRESS_RE.test(VALID)).toBe(true);
    expect(ethAddressSchema.parse(VALID)).toBe(VALID);
  });

  it("rejects a length-only string", () => {
    expect(ETH_ADDRESS_RE.test("0x" + "g".repeat(40))).toBe(false);
    expect(ethAddressSchema.safeParse("not-an-address").success).toBe(false);
    expect(ethAddressSchema.safeParse("0x1234").success).toBe(false);
  });

  it("treats a blank wallet as omitted", () => {
    expect(optionalEthAddressSchema.parse("")).toBeUndefined();
    expect(optionalEthAddressSchema.parse(undefined)).toBeUndefined();
    expect(optionalEthAddressSchema.parse(`  ${VALID}  `)).toBe(VALID);
  });

  it("rejects a non-empty wallet that is not 20 bytes of hex", () => {
    expect(optionalEthAddressSchema.safeParse("0xnothex").success).toBe(false);
  });
});
