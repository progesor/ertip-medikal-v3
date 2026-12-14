"use client";

import { FieldLabel, useField, useTheme } from "@payloadcms/ui";
import type { CodeFieldClientProps } from "payload";
import { Bold, Eye, Heading2, Italic, List, PencilLine, SlidersHorizontal, Table } from "lucide-react";
import { lazy, Suspense, useId, useState, useRef } from "react";
import "md-editor-rt/lib/style.css";
const MdEditor = lazy(async () => {
  const { config, MdEditor } = await import("md-editor-rt");
  // The package otherwise loads a fullscreen script from a public CDN on every mount.
  config({
    editorExtensions: {
      screenfull: {
        instance: {
          get isEnabled() {
            return document.fullscreenEnabled;
          },
          get isFullscreen() {
            return Boolean(document.fullscreenElement);
          },
          request: () => document.documentElement.requestFullscreen(),
          exit: () => document.exitFullscreen(),
          on: (_event: string, handler: EventListener) =>
            document.addEventListener("fullscreenchange", handler),
          off: (_event: string, handler: EventListener) =>
            document.removeEventListener("fullscreenchange", handler),
        },
      },
    },
  });
  return { default: MdEditor };
});
const StudioText = lazy(() => import("./StudioText"));

const tools = [
  { icon: Heading2, label: "Ara başlık", before: "## ", after: "", sample: "Başlık", line: true },
  { icon: Bold, label: "Kalın", before: "**", after: "**", sample: "Metin" },
  { icon: Italic, label: "İtalik", before: "*", after: "*", sample: "Metin" },
  { icon: List, label: "Madde işaretleri", before: "- ", after: "", sample: "Madde", line: true },
  {
    icon: Table,
    label: "Tablo",
    before: "| ",
    after: " | Değer |\n| --- | --- |\n| Malzeme |  |\n",
    sample: "Özellik",
    line: true,
  },
];
export function MarkdownEditor({ field, path, readOnly }: CodeFieldClientProps) {
  const { value = "", setValue, disabled, showError, errorMessage } = useField<string>({ path });
  const { theme } = useTheme();
  const id = useId();
  const inputId = "field-" + path.replaceAll(".", "-");
  const ref = useRef<HTMLTextAreaElement>(null);
  const [mode, setMode] = useState<"edit" | "preview" | "advanced">("edit");
  const locked = Boolean(readOnly || disabled);
  function format(tool: (typeof tools)[number]) {
    const el = ref.current;
    if (!el || locked) return;
    const { selectionStart: start, selectionEnd: end, value: text } = el;
    const selection = text.slice(start, end) || tool.sample;
    const before = (tool.line && start && text[start - 1] !== "\n" ? "\n" : "") + tool.before;
    const content = tool.icon === List ? selection.replaceAll("\n", "\n- ") : selection;
    const after = tool.after + (tool.line && end < text.length && text[end] !== "\n" ? "\n" : "");
    setValue(text.slice(0, start) + before + content + after + text.slice(end));
    requestAnimationFrame(() => {
      el.focus({ preventScroll: true });
      el.setSelectionRange(start + before.length, start + before.length + content.length);
    });
  }
  return (
    <div className="ertip-description studio-editor">
      <div className="ertip-description__header">
        <FieldLabel
          htmlFor={inputId}
          path={path}
          label={field.label}
          localized={field.localized}
          required={field.required}
        />
      </div>
      <div className="studio-editor-body">
        <div className="studio-toolbar">
          <div>
            {tools.map((tool) => (
              <button
                type="button"
                key={tool.label}
                aria-label={tool.label}
                title={tool.label}
                disabled={locked || mode !== "edit"}
                onClick={() => format(tool)}
              >
                <tool.icon size={17} />
              </button>
            ))}
          </div>
          <div>
            <button
              type="button"
              title="Gelişmiş düzenleyici"
              aria-pressed={mode === "advanced"}
              onClick={() => setMode(mode === "advanced" ? "edit" : "advanced")}
            >
              <SlidersHorizontal size={15} />
              Gelişmiş
            </button>
            <button
              type="button"
              aria-pressed={mode === "preview"}
              onClick={() => setMode(mode === "preview" ? "edit" : "preview")}
            >
              {mode === "preview" ? (
                <>
                  <PencilLine size={15} />
                  Düzenle
                </>
              ) : (
                <>
                  <Eye size={15} />
                  Ön izleme
                </>
              )}
            </button>
          </div>
        </div>
        <Suspense fallback={<p role="status">Yükleniyor…</p>}>
          {mode === "advanced" ? (
            <MdEditor
              editorId={id + "-editor"}
              modelValue={value || ""}
              onChange={setValue}
              theme={theme}
              language="en-US"
              noPrettier
              noHighlight
              noKatex
              noMermaid
              noEcharts
              noUploadImg
              readOnly={locked}
              toolbars={[
                "bold",
                "underline",
                "italic",
                "title",
                "strikeThrough",
                "sub",
                "sup",
                "quote",
                "unorderedList",
                "orderedList",
                "code",
                "link",
                "image",
                "table",
                "revoke",
                "next",
                "=",
                "pageFullscreen",
                "fullscreen",
                "preview",
                "catalog",
              ]}
              style={{ height: "min(55vh, 34rem)" }}
            />
          ) : mode === "preview" ? (
            <StudioText text={value || "Ön izlemek için metin ekleyin."} />
          ) : (
            <textarea
              id={inputId}
              rows={8}
              ref={ref}
              value={value || ""}
              readOnly={locked}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ürünün özelliklerini ve kullanım amacını açıklayın."
            />
          )}
        </Suspense>
        <div className="studio-counter">
          {value?.trim() ? value.trim().split(/\s+/).length : 0} kelime · {value?.length || 0} karakter
        </div>
      </div>
      {showError && <span role="alert">{errorMessage}</span>}
    </div>
  );
}
