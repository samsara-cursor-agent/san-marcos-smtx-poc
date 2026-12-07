import { requireIdentity } from "../../../../cursor/identity";
import {
  DEFAULT_LOCATION,
  REPORT_CATEGORIES,
  resolveObservationType,
  typeAllowsCustom,
} from "@/lib/categories";
import { createWatchpoint } from "@/lib/samsara";
import {
  formatWatchpointName,
  formatWatchpointNote,
  nextSmtxTicketNumber,
} from "@/lib/watchpoint-format";

type ReportBody = {
  category?: string;
  type?: string;
  customType?: string;
  details?: string;
  address?: string;
  latitude?: number | string;
  longitude?: number | string;
  fullName?: string;
  phone?: string;
  email?: string;
  photoName?: string | null;
  consent?: boolean;
};

function parseCoordinate(value: number | string | undefined, fallback: number): number | null {
  if (value === undefined || value === null || value === "") return fallback;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return n;
}

export async function POST(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  let body: ReportBody;
  try {
    body = (await request.json()) as ReportBody;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const category = body.category?.trim() ?? "";
  const type = body.type?.trim() ?? "";
  const customType = body.customType?.trim() ?? "";
  const details = body.details?.trim() ?? "";
  const address = body.address?.trim() ?? "";
  const fullName = body.fullName?.trim() ?? "";
  const phone = body.phone?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const photoName = body.photoName?.trim() || null;

  if (!category || !REPORT_CATEGORIES.some((c) => c.label === category)) {
    return Response.json({ error: "Select a valid category." }, { status: 400 });
  }
  if (!type) {
    return Response.json({ error: "Select a report type." }, { status: 400 });
  }
  if (typeAllowsCustom(category, type) && !customType) {
    return Response.json(
      { error: "Describe the issue type when Other is selected." },
      { status: 400 },
    );
  }

  const { displayType, observationType } = resolveObservationType(type, customType);

  if (!details || details.length > 1000) {
    return Response.json(
      { error: "Details are required (max 1000 characters)." },
      { status: 400 },
    );
  }
  if (!body.consent) {
    return Response.json({ error: "Consent is required to submit." }, { status: 400 });
  }

  const latitude = parseCoordinate(body.latitude, DEFAULT_LOCATION.latitude);
  const longitude = parseCoordinate(body.longitude, DEFAULT_LOCATION.longitude);
  if (latitude === null || longitude === null) {
    return Response.json({ error: "Latitude and longitude must be numbers." }, { status: 400 });
  }
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return Response.json({ error: "Coordinates are out of range." }, { status: 400 });
  }

  const ticketId = nextSmtxTicketNumber();
  const watchpointName = formatWatchpointName({ type: displayType });
  const note = formatWatchpointNote({
    details,
    address,
    ticketId,
  });

  const submission = {
    ticketId,
    watchpointName,
    category,
    type,
    customType: customType || null,
    displayType,
    observationType,
    details,
    address,
    latitude,
    longitude,
    fullName,
    phone,
    email,
    photoName,
    submittedBy: {
      sub: identity.sub,
      email: identity.email,
      name: identity.name,
      simulated: "simulated" in identity ? identity.simulated : false,
    },
    submittedAt: new Date().toISOString(),
  };

  console.info("[reports] submission received", submission);

  const result = await createWatchpoint({
    name: watchpointName,
    note,
    observationType,
    latitude,
    longitude,
    mode: "justOnce",
  });

  if (!result.ok) {
    console.error("[reports] watchpoint create failed", {
      ticketId,
      status: result.status,
      message: result.message,
    });
    return Response.json(
      {
        error: "Could not create watchpoint on the demo dashboard.",
        detail: result.message,
        ticketId,
      },
      { status: 502 },
    );
  }

  console.info("[reports] watchpoint created", {
    ticketId,
    watchpointId: result.watchpoint.id,
    sample: result.sample,
    dashboardUrl: result.watchpoint.samsaraDashboardUrl,
  });

  return Response.json(
    {
      ok: true,
      ticketId,
      sample: result.sample,
      watchpoint: {
        id: result.watchpoint.id,
        name: result.watchpoint.name,
        observationType: result.watchpoint.observationType,
        location: result.watchpoint.location,
        status: result.watchpoint.status,
        mode: result.watchpoint.mode,
        samsaraDashboardUrl: result.watchpoint.samsaraDashboardUrl,
        createdAtTime: result.watchpoint.createdAtTime,
      },
      message: result.sample
        ? "Sample mode: set SAMSARA_API_TOKEN to create a real watchpoint on your dashboard."
        : "Report submitted. A watchpoint was created on your Samsara dashboard.",
    },
    { status: 201, headers: { "cache-control": "private, no-store" } },
  );
}
