
export type EditorMode = "quick" | "manual";

export type Priority =
  | "normal"
  | "urgent"
  | "critical"
  | "date";

export interface RequestItemV2 {
  id: string;
  name: string;
  unit: string;
  quantity: string;
  description: string;
  url: string;
  priority: Priority;
  requiredDate: string | null;
}

export interface RequestDraftV2 {
  version: 2;
  purpose: string;
  department: string;
  signers: string[];
  items: RequestItemV2[];
  updatedAt: string;
}

export const DRAFT_VERSION = 2;

export const PRIORITIES: Record<
  Priority,
  { label: string; color: string; description: string }
> = {
  normal: {
    label: "Не срочно",
    color: "#16a34a",
    description: "Плановая закупка. Можно приобрести в обычном порядке.",
  },
  urgent: {
    label: "Срочно",
    color: "#eab308",
    description: "Товар желательно получить как можно быстрее.",
  },
  critical: {
    label: "Критически срочно",
    color: "#dc2626",
    description: "Задержка может привести к простою или срыву работ.",
  },
  date: {
    label: "К конкретной дате",
    color: "#64748b",
    description: "Товар должен поступить до указанного дня.",
  },
};

export function draftStorageKey(userId: number): string {
  return `pantera:v2:draft:user:${userId}`;
}

export function emptyDraft(): RequestDraftV2 {
  return {
    version: DRAFT_VERSION,
    purpose: "",
    department: "supply",
    signers: [],
    items: [],
    updatedAt: new Date().toISOString(),
  };
}

export function newItem(
  priority: Priority = "normal",
  requiredDate: string | null = null,
): RequestItemV2 {
  return {
    id: crypto.randomUUID(),
    name: "",
    unit: "шт",
    quantity: "1",
    description: "",
    url: "",
    priority,
    requiredDate: priority === "date" ? requiredDate : null,
  };
}

export function readDraft(
  userId: number,
): RequestDraftV2 | null {
  try {
    const raw = localStorage.getItem(
      draftStorageKey(userId),
    );

    if (!raw) return null;

    const value: unknown = JSON.parse(raw);

    if (
      typeof value !== "object" ||
      value === null ||
      !("version" in value) ||
      value.version !== DRAFT_VERSION ||
      !("items" in value) ||
      !Array.isArray(value.items)
    ) {
      return null;
    }

    const draft = value as RequestDraftV2;

    const validItems = draft.items.every(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.unit === "string" &&
        typeof item.quantity === "string" &&
        typeof item.description === "string" &&
        typeof item.url === "string" &&
        Object.prototype.hasOwnProperty.call(
          PRIORITIES,
          item.priority,
        ) &&
        (item.requiredDate === null ||
          typeof item.requiredDate === "string"),
    );

    if (
      !validItems ||
      typeof draft.purpose !== "string" ||
      typeof draft.department !== "string" ||
      !Array.isArray(draft.signers) ||
      !draft.signers.every(
        (signer) => typeof signer === "string",
      )
    ) {
      return null;
    }

    return draft;
  } catch {
    return null;
  }
}

export function writeDraft(
  userId: number,
  draft: RequestDraftV2,
): void {
  localStorage.setItem(
    draftStorageKey(userId),
    JSON.stringify({
      ...draft,
      updatedAt: new Date().toISOString(),
    }),
  );
}

