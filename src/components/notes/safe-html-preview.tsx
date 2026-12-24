"use client";

import * as React from "react";
import DOMPurify from "dompurify";

export function SafeHtmlPreview({ html }: { html: string }) {
  const sanitized = React.useMemo(() => {
    if (typeof window === "undefined") return "";
    return DOMPurify.sanitize(html, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ["style", "script", "iframe", "object", "embed", "form"],
      ADD_ATTR: ["style", "class", "target", "rel"],
    });
  }, [html]);

  return (
    <div
      className="prose-editor"
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}
