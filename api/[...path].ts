/**
 * Vercel Node function for /api/*.
 * The static Vite build does not run Express. This file does.
 * Long-lived jobs (the coordinator refresh interval) stay in `pnpm start`.
 */
import { createApp } from "../server/_core/app";

export default createApp();
