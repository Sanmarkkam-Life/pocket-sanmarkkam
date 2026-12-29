// webpack's require.context, used by lib/locales.ts to find every file in /locales and, with "lazy",
// by lib/data.ts to find the languages that have books (each file is then loaded only when asked for).
declare namespace NodeJS {
  interface Require {
    context(folder: string, deep: boolean, pattern: RegExp, mode?: "lazy"): { keys(): string[]; (id: string): unknown };
  }
}
