/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module '*.sql?raw' {
  const content: string
  export default content
}

declare module 'sql.js' {
  interface SqlJsStatic {
    Database: new (data?: ArrayLike<number>) => Database
  }
  
  interface Database {
    run(sql: string, params?: (string | number | null | Uint8Array)[]): void
    exec(sql: string): QueryExecResult[]
    prepare(sql: string): Statement
    export(): Uint8Array
    close(): void
  }
  
  interface Statement {
    bind(params?: (string | number | null | Uint8Array)[]): void
    step(): boolean
    get(): (string | number | null | Uint8Array)[]
    getColumnNames(): string[]
    free(): void
  }
  
  interface QueryExecResult {
    columns: string[]
    values: (string | number | null | Uint8Array)[][]
  }
  
  export default function initSqlJs(config?: {
    locateFile?: (file: string) => string
  }): Promise<SqlJsStatic>
}
