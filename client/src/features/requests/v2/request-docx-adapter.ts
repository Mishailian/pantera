
import type {
  RequestDraftV2,
  RequestItemV2,
} from "./request-draft";

export interface DocxUserV2 {
  full_name: string;
  role_label: string;
}

export interface DocxRequestDataV2 {
  id: string;
  comment: string;
  created_at_formatted: string;
  created_by_user: DocxUserV2;
  items: Array<{
    name: string;
    unit: string;
    quantity: number;
    description: string;
    deadline: string | null;
  }>;
}

function formatItemName(item: RequestItemV2): string {
  const name = item.name.trim();

  switch (item.priority) {
    case "urgent":
      return `[СРОЧНО] ${name}`;

    case "critical":
      return `[КРИТИЧНО] ${name}`;

    default:
      return name;
  }
}

export function prepareDocxRequest(
  draft: RequestDraftV2,
  user: DocxUserV2,
): DocxRequestDataV2 {
  if (!draft.items.length) {
    throw new Error("Добавь хотя бы одну позицию.");
  }

  const items = draft.items.map((item, index) => {
    const number = index + 1;
    const name = item.name.trim();
    const unit = item.unit.trim();
    const quantity = Number(item.quantity);

    if (!name) {
      throw new Error(
        `Позиция №${number}: укажи наименование.`,
      );
    }

    if (!unit) {
      throw new Error(
        `Позиция №${number}: укажи единицу измерения.`,
      );
    }

    if (
      !Number.isFinite(quantity) ||
      quantity <= 0
    ) {
      throw new Error(
        `Позиция №${number}: количество должно быть больше нуля.`,
      );
    }

    if (
      item.priority === "date" &&
      !item.requiredDate
    ) {
      throw new Error(
        `Позиция №${number}: выбери конкретную дату.`,
      );
    }

    return {
      name: formatItemName(item),
      unit,
      quantity,
      description: [
        item.description.trim(),
        item.url.trim(),
      ]
        .filter(Boolean)
        .join("\n"),
      deadline:
        item.priority === "date"
          ? item.requiredDate
          : null,
    };
  });

  const date = new Intl.DateTimeFormat("ru-RU")
    .format(new Date());

  return {
    id: "ПРОЕКТ",
    comment: draft.purpose.trim(),
    created_at_formatted: date,
    created_by_user: {
      full_name: user.full_name,
      role_label: user.role_label,
    },
    items,
  };
}

