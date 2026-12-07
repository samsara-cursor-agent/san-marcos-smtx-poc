export type ObservationType =
  | "roadDefect"
  | "utilityCut"
  | "guardrail"
  | "streetlight"
  | "signage"
  | "stormDrain"
  | "graffiti"
  | "vegetation"
  | "blight"
  | "illegalDumping"
  | "littering"
  | "highVegetationWeeds"
  | "fire"
  | "other";

export type ReportType = {
  label: string;
  observationType: ObservationType;
  /** When true, the form shows a free-text field for a custom issue type. */
  allowCustom?: boolean;
};

export type ReportCategory = {
  label: string;
  types: ReportType[];
};

/**
 * Exact Ground Intelligence “Entity type” options from the Samsara dashboard.
 * Keep labels aligned with the UI so mapping stays obvious.
 */
export const SAMSARA_ENTITY_TYPES: ReportType[] = [
  { label: "Road defect", observationType: "roadDefect" },
  { label: "Utility cut", observationType: "utilityCut" },
  { label: "Guardrail", observationType: "guardrail" },
  { label: "Streetlight", observationType: "streetlight" },
  { label: "Signage", observationType: "signage" },
  { label: "Storm drain", observationType: "stormDrain" },
  { label: "Graffiti", observationType: "graffiti" },
  { label: "Vegetation", observationType: "vegetation" },
  { label: "Blight", observationType: "blight" },
  { label: "Illegal dumping", observationType: "illegalDumping" },
  { label: "Littering", observationType: "littering" },
  { label: "High vegetation / weeds", observationType: "highVegetationWeeds" },
  { label: "Fire", observationType: "fire" },
  { label: "Other", observationType: "other", allowCustom: true },
];

const OTHER_TYPE: ReportType = {
  label: "Other",
  observationType: "other",
  allowCustom: true,
};

/** SMTX Connect–style category → type tree, covering every Samsara entity type. */
export const REPORT_CATEGORIES: ReportCategory[] = [
  {
    label: "Road",
    types: [
      { label: "Pot Hole Repair", observationType: "roadDefect" },
      { label: "Road defect", observationType: "roadDefect" },
      { label: "Sidewalk Repairs", observationType: "roadDefect" },
      { label: "Street Light Repair", observationType: "streetlight" },
      { label: "Streetlight", observationType: "streetlight" },
      { label: "Street Sign Repair or Replace", observationType: "signage" },
      { label: "Traffic Signal Repair", observationType: "signage" },
      { label: "Signage", observationType: "signage" },
      { label: "Guardrail", observationType: "guardrail" },
      { label: "Utility cut", observationType: "utilityCut" },
      { label: "Storm drain", observationType: "stormDrain" },
      OTHER_TYPE,
    ],
  },
  {
    label: "Trash",
    types: [
      { label: "Illegal Dumping", observationType: "illegalDumping" },
      { label: "Illegal dumping", observationType: "illegalDumping" },
      { label: "Litter Pickup", observationType: "littering" },
      { label: "Littering", observationType: "littering" },
      { label: "Overflowing Bin", observationType: "littering" },
      OTHER_TYPE,
    ],
  },
  {
    label: "Property Standards",
    types: [
      { label: "Blight / Nuisance", observationType: "blight" },
      { label: "Blight", observationType: "blight" },
      { label: "Graffiti", observationType: "graffiti" },
      { label: "High Weeds", observationType: "highVegetationWeeds" },
      { label: "High vegetation / weeds", observationType: "highVegetationWeeds" },
      OTHER_TYPE,
    ],
  },
  {
    label: "Parks",
    types: [
      { label: "Parks Maintenance Issue", observationType: "vegetation" },
      { label: "Vegetation", observationType: "vegetation" },
      { label: "Playground / Facility Damage", observationType: "other" },
      OTHER_TYPE,
    ],
  },
  {
    label: "Parking/Vehicle",
    types: [
      { label: "Abandoned Vehicles (Police)", observationType: "other" },
      { label: "Illegal Parking", observationType: "other" },
      OTHER_TYPE,
    ],
  },
  {
    label: "Spill/Release",
    types: [
      { label: "Fluid Spill on Roadway", observationType: "other" },
      { label: "Storm Drain Concern", observationType: "stormDrain" },
      { label: "Storm drain", observationType: "stormDrain" },
      { label: "Utility Cut / Dig Site", observationType: "utilityCut" },
      { label: "Utility cut", observationType: "utilityCut" },
      OTHER_TYPE,
    ],
  },
  {
    label: "Safety",
    types: [
      { label: "Fire", observationType: "fire" },
      { label: "Dead Animal Removal", observationType: "other" },
      OTHER_TYPE,
    ],
  },
  {
    label: "Other",
    types: [
      // Full GI list so every watchpoint check is reachable from SMTX.
      ...SAMSARA_ENTITY_TYPES,
    ],
  },
];

const LABEL_TO_OBSERVATION: Map<string, ObservationType> = (() => {
  const map = new Map<string, ObservationType>();
  for (const entity of SAMSARA_ENTITY_TYPES) {
    map.set(entity.label.toLowerCase(), entity.observationType);
  }
  for (const category of REPORT_CATEGORIES) {
    for (const type of category.types) {
      map.set(type.label.toLowerCase(), type.observationType);
    }
  }
  return map;
})();

export function typeAllowsCustom(
  categoryLabel: string,
  typeLabel: string,
): boolean {
  const category = REPORT_CATEGORIES.find((c) => c.label === categoryLabel);
  const type = category?.types.find((t) => t.label === typeLabel);
  return Boolean(type?.allowCustom) || typeLabel === "Other";
}

/**
 * Resolve Samsara observationType for a citizen selection.
 * Known GI / SMTX labels map directly; Other + custom text, or any unknown
 * selection, becomes `other`.
 */
export function resolveObservationType(
  typeLabel: string,
  customType?: string,
): { displayType: string; observationType: ObservationType } {
  const trimmedType = typeLabel.trim();
  const trimmedCustom = customType?.trim() ?? "";

  if (!trimmedType) {
    return {
      displayType: trimmedCustom || "Other",
      observationType: "other",
    };
  }

  if (trimmedType === "Other") {
    return {
      displayType: trimmedCustom || "Other",
      observationType: "other",
    };
  }

  // Direct lookup (case-insensitive) against known SMTX + Samsara labels.
  const mapped = LABEL_TO_OBSERVATION.get(trimmedType.toLowerCase());
  if (mapped) {
    // Even known labels that are not GI entity types already map via the table
    // (e.g. Abandoned Vehicles → other).
    return { displayType: trimmedType, observationType: mapped };
  }

  // Typed / freeform / unknown dropdown value → Other watchpoint check.
  return {
    displayType: trimmedCustom || trimmedType,
    observationType: "other",
  };
}

/** @deprecated Prefer resolveObservationType */
export function findObservationType(
  categoryLabel: string,
  typeLabel: string,
): ObservationType | null {
  const category = REPORT_CATEGORIES.find((c) => c.label === categoryLabel);
  const type = category?.types.find((t) => t.label === typeLabel);
  if (type) return type.observationType;
  return LABEL_TO_OBSERVATION.get(typeLabel.toLowerCase()) ?? null;
}

/** San Marcos, TX — default pin for demos when the reporter has not set coordinates. */
export const DEFAULT_LOCATION = {
  latitude: 29.883272,
  longitude: -97.941394,
  label: "Downtown San Marcos, TX",
} as const;
