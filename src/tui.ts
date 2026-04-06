// Minimal TUI plugin contract - vendored to avoid monorepo type leakage
export interface TuiPluginModule {
  id: string
  tui: TuiPlugin
}

export type TuiPlugin = (
  api: TuiPluginApi,
  options?: Record<string, unknown>,
) => void | Promise<void>

export interface TuiPluginApi {
  theme: {
    install: (path: string) => Promise<void>
    set: (name: string) => void | Promise<void>
    has: (name: string) => boolean
    selected: string
  }
  event: {
    on: (event: string, handler: (event: Event) => void) => () => void
  }
  lifecycle: {
    onDispose: (fn: () => void) => void
  }
  state: {
    session: {
      status: (id: string) => { type: string } | null
      messages: (id: string) => Array<{ role: string; time: { completed?: number } }>
    }
  }
}

interface Event {
  properties: {
    status?: { type: string }
    sessionID?: string
    info?: { sessionID?: string }
  }
}
