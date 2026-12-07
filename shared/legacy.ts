/**
 * Legacy GreenWaveCoin (GWC) deployment.
 *
 * These hosts, contracts, repositories, and CDN paths belong to the previous
 * project. They are being retired and are not FolkCompute (FLKC).
 * Do not describe them as the current token, and do not quote a price for them.
 */

export const LEGACY_GWC_COORDINATOR_URL = "https://api.greenwavecoin.com";

export const LEGACY_GWC_TOKEN = "0x7709cD433dCCf28467d2c9084f4d4db89f3E87B2" as const;
export const LEGACY_GWC_ESCROW = "0x6a5e4DE78a5Be75c308fCb5833ECC35412511D86" as const;
export const LEGACY_GWC_TIMELOCK = "0xC3F5B6f9E9b531146D23F702AbE930318159Ed02" as const;
export const LEGACY_GWC_REWARD_ESCROW_V2 = "0xB73385634051a14Be22B2973Fc530A122e3548B0" as const;

/** Previous project repository. Not the FolkCompute client. */
export const LEGACY_GWC_GITHUB = "https://github.com/xDejaVu89/greenwavecoin";

export const LEGACY_GWC_POLYGONSCAN = `https://polygonscan.com/address/${LEGACY_GWC_TOKEN}`;

/** Historical marketing images. Filenames are CDN paths from the previous brand. */
export const LEGACY_GWC_HERO_IMAGE =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663681352275/7AUMafBNxaAid4r9BoRGkg/gwc-hero-bg-MU4q4n4srDYMwMvkQ8mBvB.webp";
export const LEGACY_GWC_NETWORK_IMAGE =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663681352275/7AUMafBNxaAid4r9BoRGkg/gwc-network-diagram-ZPrtzAM9yS2Z6x4KovBGvG.webp";
export const LEGACY_GWC_WORKER_IMAGE =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663681352275/7AUMafBNxaAid4r9BoRGkg/gwc-worker-screenshot-RTajZKyu8p4RZSSjuvYYdi.webp";

/**
 * Server and browser coordinator base URL.
 * `COORDINATOR_URL` / `VITE_COORDINATOR_URL` override this.
 * When unset, callers keep reading the legacy GreenWaveCoin API.
 */
export function resolveCoordinatorUrl(configured?: string | null): { url: string; legacy: boolean } {
  const trimmed = configured?.trim().replace(/\/$/, "") ?? "";
  if (trimmed) return { url: trimmed, legacy: false };
  return { url: LEGACY_GWC_COORDINATOR_URL, legacy: true };
}
