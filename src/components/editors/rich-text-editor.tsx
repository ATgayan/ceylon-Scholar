"use client";

import * as React from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Code,
  Code2,
  Columns2,
  Copy,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo,
  Sparkles,
  Table as TableIcon,
  Type,
  Underline as UnderlineIcon,
  Undo,
  Wand2,
  WrapText,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/utils/constants";
import { cn, formatBytes, getPublicStorageUrl } from "@/lib/utils/cn";
import {
  formatHtml,
  hasCustomHtmlStyling,
  HTML_NOTE_SNIPPETS,
} from "@/lib/utils/html-format";
import { SafeHtmlPreview } from "@/components/notes/safe-html-preview";
import { ConfirmDialog } from "@/components/ui/overlays";

export type NoteEditorMode = "visual" | "html" | "split" | "preview";

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Start writing structured educational notes...",
  mode: controlledMode,
  onModeChange,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  mode?: NoteEditorMode;
  onModeChange?: (mode: NoteEditorMode) => void;
}) {
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const snippetsMenuRef = React.useRef<HTMLDivElement>(null);

  const [internalMode, setInternalMode] = React.useState<NoteEditorMode>(() =>
    hasCustomHtmlStyling(value) ? "split" : "visual"
  );
  const mode = controlledMode ?? internalMode;
  const setMode = React.useCallback(
    (next: NoteEditorMode) => {
      if (onModeChange) onModeChange(next);
      else setInternalMode(next);
    },
    [onModeChange]
  );

  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [wordWrap, setWordWrap] = React.useState(true);
  const [snippetsOpen, setSnippetsOpen] = React.useState(false);
  const [confirmVisualSwitch, setConfirmVisualSwitch] = React.useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      Image.configure({
        allowBase64: false,
      }),
      Table.configure({
        resizable: false,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "prose-editor px-4 py-3 text-sm",
      },
    },
    onUpdate({ editor: current }) {
      onChange(current.getHTML());
    },
  });

  // Close snippets dropdown on outside click
  React.useEffect(() => {
    if (!snippetsOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (
        snippetsMenuRef.current &&
        !snippetsMenuRef.current.contains(e.target as Node)
      ) {
        setSnippetsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [snippetsOpen]);

  const applyModeChange = (next: NoteEditorMode) => {
    if (next === mode) return;

    if (mode === "visual" && (next === "html" || next === "split")) {
      const currentHtml = editor?.getHTML() ?? value;
      onChange(formatHtml(currentHtml));
      setMode(next);
      return;
    }

    if ((mode === "html" || mode === "split" || mode === "preview") && next === "visual") {
      if (hasCustomHtmlStyling(value)) {
        setConfirmVisualSwitch(true);
        return;
      }
      editor?.commands.setContent(value || "<p></p>", { emitUpdate: false });
      setMode("visual");
      return;
    }

    setMode(next);
  };

  const handleConfirmSwitchToVisual = () => {
    setConfirmVisualSwitch(false);
    editor?.commands.setContent(value || "<p></p>", { emitUpdate: false });
    setMode("visual");
    toast.info("Switched to Visual mode.");
  };

  const insertIntoTextarea = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      const next = value ? `${value}\n\n${snippet}` : snippet;
      onChange(next);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const next = `${before}${snippet}${after}`;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      insertIntoTextarea("  ");
    }
  };

  const handleFormatHtml = () => {
    const formatted = formatHtml(value);
    onChange(formatted);
    toast.success("HTML formatted.");
  };

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("HTML copied to clipboard.");
    } catch {
      toast.error("Could not copy HTML.");
    }
  };

  const handleSetLink = () => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt(
      "Enter link URL (https://...)",
      previousUrl ?? "https://"
    );
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!/^https?:\/\//i.test(url.trim())) {
      toast.error("Please enter a valid http:// or https:// URL.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const handleUploadImage = async (file: File) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Unsupported file format. Use PNG, JPG, WebP, GIF, or SVG.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error(`File exceeds ${formatBytes(MAX_IMAGE_SIZE_BYTES)} limit.`);
      return;
    }

    setUploadingImage(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
      const { data, error } = await supabase.storage
        .from("note-images")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });
      if (error) throw error;
      const url = getPublicStorageUrl("note-images", data.path);
      if (url) {
        if (mode === "visual" && editor) {
          editor.chain().focus().setImage({ src: url, alt: file.name }).run();
        } else {
          const safeAlt = file.name.replace(/"/g, "&quot;");
          insertIntoTextarea(
            `<img src="${url}" alt="${safeAlt}" style="max-width:100%; height:auto; border-radius:8px; margin:12px 0;" />`
          );
        }
        toast.success("Image uploaded and inserted into note.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to upload image to note-images bucket."
      );
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const openImagePicker = () => {
    imageInputRef.current?.click();
  };

  const isHtmlMode = mode === "html" || mode === "split";
  const lineCount = value ? value.split("\n").length : 1;
  const charCount = value.length;

  const toolBtn = (
    active: boolean,
    onClick: () => void,
    title: string,
    icon: React.ReactNode,
    disabled = false
  ) => (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 disabled:opacity-40 cursor-pointer",
        active && "bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
      )}
    >
      {icon}
    </button>
  );

  const modes: { id: NoteEditorMode; label: string; icon: React.ReactNode }[] = [
    { id: "visual", label: "Visual", icon: <Type className="h-3.5 w-3.5" /> },
    { id: "html", label: "HTML", icon: <Code2 className="h-3.5 w-3.5" /> },
    { id: "split", label: "Split", icon: <Columns2 className="h-3.5 w-3.5" /> },
    { id: "preview", label: "Preview", icon: <Eye className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-input bg-white shadow-xs">
      <input
        ref={imageInputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleUploadImage(f);
        }}
      />

      {/* Mode Switcher Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-slate-100/70 px-3 py-2">
        <div
          role="tablist"
          aria-label="Note editor mode"
          className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs"
        >
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => applyModeChange(m.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                mode === m.id
                  ? "bg-primary text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          {isHtmlMode && hasCustomHtmlStyling(value) && (
            <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 ring-1 ring-emerald-200 sm:inline">
              Custom HTML styling preserved
            </span>
          )}
          <span className="font-mono">
            {isHtmlMode ? `${lineCount} lines · ` : ""}
            {charCount.toLocaleString()} chars
          </span>
        </div>
      </div>

      {/* Mode-specific Toolbar */}
      {mode === "visual" && editor && (
        <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-slate-50/90 px-2 py-1.5">
          {toolBtn(
            editor.isActive("heading", { level: 1 }),
            () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
            "Heading 1",
            <Heading1 className="h-4 w-4" />
          )}
          {toolBtn(
            editor.isActive("heading", { level: 2 }),
            () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
            "Heading 2",
            <Heading2 className="h-4 w-4" />
          )}
          {toolBtn(
            editor.isActive("heading", { level: 3 }),
            () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
            "Heading 3",
            <Heading3 className="h-4 w-4" />
          )}

          <span className="mx-1 h-5 w-px bg-slate-200" />

          {toolBtn(
            editor.isActive("bold"),
            () => editor.chain().focus().toggleBold().run(),
            "Bold",
            <Bold className="h-4 w-4" />
          )}
          {toolBtn(
            editor.isActive("italic"),
            () => editor.chain().focus().toggleItalic().run(),
            "Italic",
            <Italic className="h-4 w-4" />
          )}
          {toolBtn(
            editor.isActive("underline"),
            () => editor.chain().focus().toggleUnderline().run(),
            "Underline",
            <UnderlineIcon className="h-4 w-4" />
          )}

          <span className="mx-1 h-5 w-px bg-slate-200" />

          {toolBtn(
            editor.isActive("bulletList"),
            () => editor.chain().focus().toggleBulletList().run(),
            "Bullet List",
            <List className="h-4 w-4" />
          )}
          {toolBtn(
            editor.isActive("orderedList"),
            () => editor.chain().focus().toggleOrderedList().run(),
            "Numbered List",
            <ListOrdered className="h-4 w-4" />
          )}
          {toolBtn(
            editor.isActive("blockquote"),
            () => editor.chain().focus().toggleBlockquote().run(),
            "Blockquote",
            <Quote className="h-4 w-4" />
          )}
          {toolBtn(
            editor.isActive("codeBlock"),
            () => editor.chain().focus().toggleCodeBlock().run(),
            "Code Block",
            <Code className="h-4 w-4" />
          )}

          <span className="mx-1 h-5 w-px bg-slate-200" />

          {toolBtn(
            editor.isActive("link"),
            handleSetLink,
            "Insert Link",
            <Link2 className="h-4 w-4" />
          )}
          <button
            type="button"
            title="Upload & Insert Image"
            disabled={uploadingImage}
            onClick={openImagePicker}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
          >
            {uploadingImage ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
          </button>
          {toolBtn(
            editor.isActive("table"),
            () =>
              editor
                .chain()
                .focus()
                .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                .run(),
            "Insert 3×3 Table",
            <TableIcon className="h-4 w-4" />
          )}

          <span className="mx-1 h-5 w-px bg-slate-200" />

          {toolBtn(
            false,
            () => editor.chain().focus().undo().run(),
            "Undo",
            <Undo className="h-4 w-4" />,
            !editor.can().undo()
          )}
          {toolBtn(
            false,
            () => editor.chain().focus().redo().run(),
            "Redo",
            <Redo className="h-4 w-4" />,
            !editor.can().redo()
          )}
        </div>
      )}

      {isHtmlMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-slate-50/90 px-2.5 py-1.5">
          <div className="flex flex-wrap items-center gap-1">
            {/* Snippets Picker */}
            <div className="relative" ref={snippetsMenuRef}>
              <button
                type="button"
                onClick={() => setSnippetsOpen((prev) => !prev)}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Insert Block</span>
              </button>

              {snippetsOpen && (
                <div className="absolute left-0 top-9 z-30 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Styled Note Templates
                  </p>
                  {HTML_NOTE_SNIPPETS.map((snippet) => (
                    <button
                      key={snippet.id}
                      type="button"
                      onClick={() => {
                        insertIntoTextarea(
                          value.endsWith("\n") || !value
                            ? `${snippet.html}\n`
                            : `\n${snippet.html}\n`
                        );
                        setSnippetsOpen(false);
                        toast.success(`Inserted "${snippet.label}".`);
                      }}
                      className="flex w-full flex-col items-start rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-emerald-50 cursor-pointer"
                    >
                      <span className="text-xs font-medium text-slate-900">
                        {snippet.label}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {snippet.description}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={uploadingImage}
              onClick={openImagePicker}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
            >
              {uploadingImage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span>Image</span>
            </button>

            <button
              type="button"
              onClick={handleFormatHtml}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>Format</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            {toolBtn(
              wordWrap,
              () => setWordWrap((prev) => !prev),
              "Toggle word wrap",
              <WrapText className="h-4 w-4" />
            )}
            {toolBtn(
              false,
              () => void handleCopyHtml(),
              "Copy HTML",
              <Copy className="h-4 w-4" />
            )}
          </div>
        </div>
      )}

      {/* Editor Body */}
      {mode === "visual" && (
        editor ? (
          <EditorContent editor={editor} />
        ) : (
          <div className="min-h-[360px] p-4 text-xs text-slate-400">
            Loading editor...
          </div>
        )
      )}

      {mode === "html" && (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleTextareaKeyDown}
          spellCheck={false}
          placeholder="<h2>Lesson Title</h2>&#10;<div style=&quot;background:#ecfdf5; padding:12px; border-radius:8px;&quot;>Write styled HTML here...</div>"
          className={cn(
            "min-h-[420px] w-full resize-y bg-[#0f172a] p-4 font-mono text-[13px] leading-relaxed text-emerald-100 placeholder:text-slate-500 focus:outline-none",
            wordWrap ? "whitespace-pre-wrap break-words" : "whitespace-pre overflow-x-auto"
          )}
        />
      )}

      {mode === "split" && (
        <div className="grid grid-cols-1 divide-y divide-border xl:grid-cols-2 xl:divide-x xl:divide-y-0">
          <div className="flex flex-col">
            <div className="flex items-center justify-between bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-slate-400">
              <span>HTML Source</span>
              <span>Tab inserts 2 spaces</span>
            </div>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              spellCheck={false}
              placeholder="<h2>Lesson Title</h2>&#10;<p>Write styled HTML here...</p>"
              className={cn(
                "min-h-[480px] flex-1 resize-y bg-[#0f172a] p-4 font-mono text-[13px] leading-relaxed text-emerald-100 placeholder:text-slate-500 focus:outline-none",
                wordWrap ? "whitespace-pre-wrap break-words" : "whitespace-pre overflow-x-auto"
              )}
            />
          </div>

          <div className="flex flex-col bg-white">
            <div className="flex items-center justify-between border-b border-border bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500">
              <span>Live Sanitized Preview</span>
              <span>Inline styles enabled</span>
            </div>
            <div className="max-h-[600px] min-h-[480px] overflow-y-auto p-5">
              {value.trim() ? (
                <SafeHtmlPreview html={value} />
              ) : (
                <p className="text-xs text-slate-400">
                  Start typing HTML or insert a styled block to see the live preview.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === "preview" && (
        <div className="min-h-[380px] bg-white p-6">
          {value.trim() ? (
            <SafeHtmlPreview html={value} />
          ) : (
            <p className="text-xs text-slate-400">Nothing to preview yet.</p>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmVisualSwitch}
        onOpenChange={setConfirmVisualSwitch}
        title="Switch back to Visual mode?"
        description="Your HTML contains custom styling (inline styles, classes, or layout containers like <div>). Switching to the Visual editor will simplify the markup and remove custom styles. Use Split or Preview mode to keep your styling intact."
        confirmLabel="Switch Anyway"
        destructive
        onConfirm={handleConfirmSwitchToVisual}
      />
    </div>
  );
}
