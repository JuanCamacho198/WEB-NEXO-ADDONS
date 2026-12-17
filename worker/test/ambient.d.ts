declare module 'node:sqlite' {
  type Param = string | number | bigint | null | Uint8Array;
  interface StatementSync {
    all(...params: Param[]): Record<string, unknown>[];
    get(...params: Param[]): Record<string, unknown> | undefined;
    run(...params: Param[]): { changes: number | bigint };
  }
  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
  }
}

interface ImportMeta {
  glob(
    pattern: string,
    options: { query: string; import: string; eager: true },
  ): Record<string, string>;
}
