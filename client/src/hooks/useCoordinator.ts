/**
 * useCoordinator — client-side hooks that fetch directly from the coordinator API.
 * Works on static Vercel deployments (no server/tRPC required).
 */

import { useState, useEffect, useCallback } from "react";
import { configuredCoordinatorUrl } from "@shared/legacy";

/** Set with VITE_COORDINATOR_URL. Unset means the browser does not call a coordinator. */
const COORDINATOR_URL = configuredCoordinatorUrl(import.meta.env.VITE_COORDINATOR_URL);

// ─── Types ───────────────────────────────────────────────────────────────────

export interface NetworkStats {
  networkStatus: "active" | "unknown";
  totalTasksCompleted: number;
  uniqueWorkers: number;
  queueLength: number;
  currentEpoch?: number;
  bestAccuracy?: number;
  tasksThisEpoch?: number;
  epochStart?: string;
}

export interface LeaderEntry {
  rank: number;
  wallet: string;
  validTasks: number;
  totalTasks: number;
  accuracy: number | null;
  lastSeen: number;
}

// ─── useNetworkStats ─────────────────────────────────────────────────────────

export function useNetworkStats(refetchInterval = 30_000) {
  const [data, setData] = useState<NetworkStats | null>(null);
  const [isError, setIsError] = useState(false);

  const fetch_ = useCallback(async () => {
    if (!COORDINATOR_URL) {
      setData(null);
      setIsError(true);
      return;
    }
    try {
      const res = await fetch(`${COORDINATOR_URL}/api/ai/stats`, {
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
      setIsError(false);
    } catch {
      setIsError(true);
    }
  }, []);

  useEffect(() => {
    fetch_();
    const id = setInterval(fetch_, refetchInterval);
    return () => clearInterval(id);
  }, [fetch_, refetchInterval]);

  // Default to "ok" while loading — only show "offline" on confirmed error or explicit "unknown" from coordinator
  const status =
    isError ? "offline" : (data !== null && data.networkStatus === "unknown") ? "offline" : "ok";

  return {
    status,
    queueLength: data?.queueLength ?? 0,
    totalResults: data?.totalTasksCompleted ?? 0,
    uniqueWorkers: data?.uniqueWorkers ?? 0,
    currentEpoch: data?.currentEpoch,
    bestAccuracy: data?.bestAccuracy,
    tasksThisEpoch: data?.tasksThisEpoch,
    epochStart: data?.epochStart,
    isError,
    refetch: fetch_,
  };
}

// ─── useLeaderboard ──────────────────────────────────────────────────────────

export function useLeaderboard(refetchInterval = 60_000) {
  const [data, setData] = useState<LeaderEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const fetch_ = useCallback(async () => {
    if (!COORDINATOR_URL) {
      setData([]);
      setIsLoading(false);
      return;
    }
    try {
      const res = await fetch(`${COORDINATOR_URL}/api/results/leaderboard`, {
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const arr: LeaderEntry[] = Array.isArray(json)
        ? json
        : Array.isArray(json?.leaderboard)
        ? json.leaderboard
        : [];
      setData(arr);
      setUpdatedAt(new Date());
    } catch {
      // keep stale data
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch_();
    const id = setInterval(fetch_, refetchInterval);
    return () => clearInterval(id);
  }, [fetch_, refetchInterval]);

  return { data, isLoading, updatedAt, refetch: fetch_ };
}
