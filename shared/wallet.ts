import { z } from "zod";

/** EIP-55-agnostic check: 0x plus 40 hex characters. */
export const ETH_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

export const ethAddressSchema = z
  .string()
  .trim()
  .regex(ETH_ADDRESS_RE, "Wallet must be 0x followed by 40 hex characters.");

/** Empty input is omitted. A non-empty value must be a 20-byte hex address. */
export const optionalEthAddressSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .transform((value) => {
    const trimmed = (value ?? "").trim();
    return trimmed.length === 0 ? undefined : trimmed;
  })
  .refine((value) => value === undefined || ETH_ADDRESS_RE.test(value), {
    message: "Wallet must be 0x followed by 40 hex characters.",
  });
