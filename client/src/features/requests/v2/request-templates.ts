
import type { RequestDraftV2 } from "./request-draft";

export interface RequestTemplateV2 {
  id: string;
  name: string;
  createdAt: string;
  data: Pick<
    RequestDraftV2,
    "purpose" | "department" | "signers" | "items"
  >;
}

function storageKey(userId: number) {
  return `pantera:v2:templates:user:${userId}`;
}

export function getTemplates(
  userId: number,
): RequestTemplateV2[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (template): template is RequestTemplateV2 =>
        typeof template === "object" &&
        template !== null &&
        typeof template.id === "string" &&
        typeof template.name === "string" &&
        typeof template.createdAt === "string" &&
        typeof template.data === "object" &&
        template.data !== null &&
        Array.isArray(template.data.items) &&
        Array.isArray(template.data.signers) &&
        typeof template.data.purpose === "string" &&
        typeof template.data.department === "string",
    );
  } catch {
    return [];
  }
}

function persistTemplates(
  userId: number,
  templates: RequestTemplateV2[],
) {
  localStorage.setItem(
    storageKey(userId),
    JSON.stringify(templates),
  );
}

export function saveTemplate(
  userId: number,
  name: string,
  draft: RequestDraftV2,
): RequestTemplateV2 {
  const template: RequestTemplateV2 = {
    id: crypto.randomUUID(),
    name: name.trim(),
    createdAt: new Date().toISOString(),
    data: {
      purpose: draft.purpose,
      department: draft.department,
      signers: [...draft.signers],
      items: draft.items.map((item) => ({
        ...item,
        id: crypto.randomUUID(),
      })),
    },
  };

  persistTemplates(userId, [
    template,
    ...getTemplates(userId),
  ]);

  return template;
}

export function deleteTemplate(
  userId: number,
  templateId: string,
): void {
  persistTemplates(
    userId,
    getTemplates(userId).filter(
      (template) => template.id !== templateId,
    ),
  );
}

