export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  /** Coordinator base URL. Empty means the server does not call a coordinator. */
  coordinatorUrl: (process.env.COORDINATOR_URL ?? "").trim().replace(/\/$/, ""),
  /**
   * Optional override for the retiring GreenWaveCoin token.
   * Empty means callers that still display the old contract use the address in shared/legacy.ts.
   * The server does not look up a market price for it.
   */
  legacyTokenAddress: (process.env.LEGACY_TOKEN_ADDRESS ?? "").trim(),
};
