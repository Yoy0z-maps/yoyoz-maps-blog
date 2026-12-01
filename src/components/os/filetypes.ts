/** Languages the Code Editor can actually run. */
export type RunLang = "javascript" | "typescript" | "python";

export type FileType = {
  /** Display name, e.g. "TypeScript". */
  label: string;
  /** lowlight (highlight.js) grammar name. */
  hl: string;
  /** Short tag drawn on the file icon. */
  badge?: string;
  color?: string;
  ink?: string;
  markdown?: boolean;
  /** Opens in the Code Editor by default. */
  code?: boolean;
  run?: RunLang;
};

const t = (
  label: string,
  hl: string,
  badge: string,
  color: string,
  extra: Partial<FileType> = {},
): FileType => ({ label, hl, badge, color, code: true, ...extra });

const JS = t("JavaScript", "javascript", "JS", "#F7DF1E", { ink: "#222", run: "javascript" });
const JSX = t("JavaScript JSX", "javascript", "JSX", "#F7DF1E", { ink: "#222" });
const TS = t("TypeScript", "typescript", "TS", "#3178C6", { run: "typescript" });
const TSX = t("TypeScript JSX", "typescript", "TSX", "#3178C6");
const PY = t("Python", "python", "PY", "#3776AB", { run: "python" });
const MD: FileType = { label: "Markdown", hl: "markdown", badge: "MD", color: "#4a6fa5", markdown: true };
const XML = t("XML", "xml", "XML", "#E37933");

const BY_EXT: Record<string, FileType> = {
  js: JS,
  mjs: JS,
  cjs: JS,
  jsx: JSX,
  ts: TS,
  mts: TS,
  cts: TS,
  tsx: TSX,
  py: PY,
  md: MD,
  markdown: MD,
  json: t("JSON", "json", "{ }", "#7a7a7a"),
  css: t("CSS", "css", "CSS", "#663399"),
  scss: t("SCSS", "scss", "SCSS", "#CD6799"),
  html: t("HTML", "xml", "HTML", "#E34F26"),
  xml: XML,
  plist: XML,
  svg: XML,
  entitlements: XML,
  xcstrings: t("JSON", "json", "{ }", "#7a7a7a"),
  swift: t("Swift", "swift", "SWIFT", "#F05138"),
  kt: t("Kotlin", "kotlin", "KT", "#7F52FF"),
  kts: t("Kotlin", "kotlin", "KTS", "#7F52FF"),
  java: t("Java", "java", "JAVA", "#B07219"),
  gradle: t("Gradle", "java", "GRADLE", "#02303A"),
  podspec: t("Ruby", "ruby", "RB", "#CC342D"),
  rb: t("Ruby", "ruby", "RB", "#CC342D"),
  sh: t("Shell", "bash", "SH", "#4EAA25"),
  yml: t("YAML", "yaml", "YML", "#CB171E"),
  yaml: t("YAML", "yaml", "YML", "#CB171E"),
  sql: t("SQL", "sql", "SQL", "#E38C00"),
  mmd: t("Mermaid", "plaintext", "MMD", "#FF3670"),
  c: t("C", "c", "C", "#555555"),
  h: t("C", "c", "H", "#555555"),
  cpp: t("C++", "cpp", "C++", "#00599C"),
  go: t("Go", "go", "GO", "#00ADD8"),
  rs: t("Rust", "rust", "RS", "#DEA584", { ink: "#222" }),
};

export function extOf(name: string) {
  let base = name.toLowerCase();
  // "install.sh.example" behaves like its inner extension.
  if (base.endsWith(".example")) base = base.slice(0, -".example".length);
  const dot = base.lastIndexOf(".");
  // dotfiles such as ".gitignore" have no extension
  return dot > 0 ? base.slice(dot + 1) : "";
}

export function fileTypeOf(name: string): FileType | null {
  return BY_EXT[extOf(name)] ?? null;
}

export const isMarkdown = (name: string) => !!fileTypeOf(name)?.markdown;
export const isCode = (name: string) => !!fileTypeOf(name)?.code;

export const RUN_LANGS: { id: RunLang; label: string; ext: string; cmd: string }[] = [
  { id: "python", label: "Python 3", ext: "py", cmd: "python3" },
  { id: "javascript", label: "JavaScript", ext: "js", cmd: "node" },
  { id: "typescript", label: "TypeScript", ext: "ts", cmd: "tsc" },
];

export const HL_OF: Record<RunLang, string> = {
  javascript: "javascript",
  typescript: "typescript",
  python: "python",
};
