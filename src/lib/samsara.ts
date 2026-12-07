import type { ObservationType } from "./categories";

const SAMSARA_API_BASE = "https://api.samsara.com";

export type WatchpointMode =
  | "justOnce"
  | "daily"
  | "weekly"
  | "monthly"
  | "every15Minutes"
  | "hourly";

export type CreateWatchpointInput = {
  name: string;
  note: string;
  observationType: ObservationType;
  latitude: number;
  longitude: number;
  mode?: WatchpointMode;
};

export type Watchpoint = {
  id: string;
  name: string | null;
  note: string | null;
  observationType: ObservationType | string;
  location: { latitude: number; longitude: number };
  mode: string;
  status: string;
  samsaraDashboardUrl: string;
  createdAtTime: string;
  monitoringStartTime: string;
  monitoringEndTime: string;
  observationCount: number;
  sample?: boolean;
};

export type CreateWatchpointResult =
  | { ok: true; watchpoint: Watchpoint; sample: boolean }
  | { ok: false; status: number; message: string; sample: boolean };

function sampleWatchpoint(input: CreateWatchpointInput): Watchpoint {
  const id = crypto.randomUUID();
  return {
    id,
    name: input.name,
    note: input.note,
    observationType: input.observationType,
    location: {
      latitude: input.latitude,
      longitude: input.longitude,
    },
    mode: input.mode ?? "justOnce",
    status: "active",
    samsaraDashboardUrl: `https://cloud.samsara.com/fleet/ground-intelligence?tab=monitors&monitorId=${id}`,
    createdAtTime: new Date().toISOString(),
    monitoringStartTime: new Date().toISOString(),
    monitoringEndTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    observationCount: 0,
    sample: true,
  };
}

/**
 * Create a Ground Intelligence watchpoint.
 * Uses SAMSARA_API_TOKEN when set; otherwise returns labeled sample data for local/demo.
 */
export async function createWatchpoint(
  input: CreateWatchpointInput,
): Promise<CreateWatchpointResult> {
  const token = process.env.SAMSARA_API_TOKEN?.trim();
  const body = {
    name: input.name.slice(0, 80),
    note: input.note.slice(0, 280),
    observationType: input.observationType,
    location: {
      latitude: input.latitude,
      longitude: input.longitude,
    },
    mode: input.mode ?? "justOnce",
  };

  if (!token) {
    console.info(
      "[samsara] SAMSARA_API_TOKEN unset — returning sample watchpoint (not sent to Samsara)",
      body,
    );
    return { ok: true, watchpoint: sampleWatchpoint(input), sample: true };
  }

  const response = await fetch(`${SAMSARA_API_BASE}/ground-intelligence/watchpoints`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  let parsed: { data?: Watchpoint; message?: string } = {};
  try {
    parsed = text ? (JSON.parse(text) as typeof parsed) : {};
  } catch {
    parsed = { message: text.slice(0, 500) || "Unexpected response from Samsara" };
  }

  if (!response.ok || !parsed.data) {
    return {
      ok: false,
      status: response.status,
      message: parsed.message || `Samsara API error (${response.status})`,
      sample: false,
    };
  }

  return { ok: true, watchpoint: parsed.data, sample: false };
}
