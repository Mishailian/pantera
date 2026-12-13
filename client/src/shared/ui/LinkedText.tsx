
import { SmartLink } from "./SmartLink";

interface LinkedTextProps {
  text: string;
  className?: string;
}

const URL_PATTERN =
  /https?:\/\/[^\s<>"']+/gi;

export function LinkedText({
  text,
  className = "",
}: LinkedTextProps) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index;
    const fullMatch = match[0];

    if (start > cursor) {
      parts.push(text.slice(cursor, start));
    }

    const url = fullMatch.replace(
      /[.,;!?)}\]]+$/,
      "",
    );

    parts.push(
      <SmartLink
        key={`${start}-${url}`}
        url={url}
      />,
    );

    const punctuation = fullMatch.slice(
      url.length,
    );

    if (punctuation) {
      parts.push(punctuation);
    }

    cursor = start + fullMatch.length;
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return (
    <div
      className={
        "whitespace-pre-wrap break-words " +
        className
      }
    >
      {parts}
    </div>
  );
}

