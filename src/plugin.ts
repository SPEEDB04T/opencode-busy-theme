import type { TuiPlugin, TuiPluginApi, TuiPluginModule } from "./tui.ts"

const id = "community.busy-theme"
const busy = "./themes/busy-default.json"
const alt = "./themes/busy-dimmed.json"
const busyName = "busy-default"

const hot = (event: { properties: { status?: { type: string } } }, retry: boolean) => {
  if (event.properties.status?.type === "busy") return true
  if (retry && event.properties.status?.type === "retry") return true
  return false
}

const alive = (state: TuiPluginApi["state"], sid: string, retry: boolean) => {
  const status = state.session.status(sid)
  if (status) {
    if (status.type === "busy") return true
    if (retry && status.type === "retry") return true
  }
  return state.session.messages(sid).some(
    (m: { role: string; time: { completed?: number } }) =>
      m.role === "assistant" && typeof m.time.completed !== "number",
  )
}

const tui: TuiPlugin = async (api) => {
  await api.theme.install(busy)
  await api.theme.install(alt)

  const prev: { value: string | undefined } = { value: undefined }
  const retry = true

  const sync = () => {
    if (!prev.value) return
    if (api.theme.selected === prev.value) {
      prev.value = undefined
      return
    }
    api.theme.set(prev.value)
    prev.value = undefined
  }

  const subs = [
    api.event.on("session.status", (event) => {
      const sid = event.properties.sessionID
      if (!sid) return
      if (hot(event, retry)) {
        if (!prev.value) prev.value = api.theme.selected
        if (api.theme.selected === busyName) return
        api.theme.set(busyName)
      } else {
        sync()
      }
    }),
    api.event.on("session.idle", (event) => {
      const sid = event.properties.sessionID
      if (!sid) return
      sync()
    }),
    api.event.on("session.deleted", (event) => {
      const sid = event.properties.sessionID
      if (!sid) return
      sync()
    }),
    api.event.on("message.updated", (event) => {
      const sid = event.properties.info?.sessionID
      if (!sid) return
      if (alive(api.state, sid, retry)) {
        if (!prev.value) prev.value = api.theme.selected
        if (api.theme.selected === busyName) return
        api.theme.set(busyName)
      } else {
        sync()
      }
    }),
  ]

  api.lifecycle.onDispose(() => {
    for (const stop of subs) stop()
    prev.value = undefined
  })
}

const plugin: TuiPluginModule & { id: string } = { id, tui }
export { alt, busy, busyName, id, plugin }
export default plugin
