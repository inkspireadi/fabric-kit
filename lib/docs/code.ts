import { docs } from "../docs";

/*
 * Source files shown on the docs pages. A long file is sent folded (its first
 * lines only); the rest comes from /code/<id> when someone opens it or copies
 * it, so switching pages doesn't carry every engine's full source along.
 */

/** Every file a docs page may show: the theme, and each component's own files and engines. */
export const codeFiles = (): string[] =>
  [...new Set(["styles/fabric.css", ...docs.flatMap(d => [...d.files, ...d.shared])])];

/** A file's id in /code/<id>: its path, one URL segment. */
export const codeId = (file: string) => file.replaceAll("/", "~") + ".json";

export const fileOfId = (id: string) => id.replace(/\.json$/, "").replaceAll("~", "/");

/** Where a file's full highlighted source is served. */
export const codeUrl = (file: string) => `/code/${codeId(file)}`;

export const langOf = (f: string) => (f.endsWith(".css") ? "css" : f.endsWith(".tsx") ? "tsx" : "js");
