import { createHash } from "node:crypto"
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const run = async (cmd: string[], dir?: string) => {
  const proc = Bun.spawn(cmd, { cwd: dir, stdout: "inherit", stderr: "inherit" })
  const ok = await proc.exited
  if (ok !== 0) throw new Error(`${cmd[0]} failed with exit code ${ok}`)
}

const out = new URL("../release/", import.meta.url)
const themes = new URL("../themes/", import.meta.url)
const root = new URL("..", import.meta.url)
const pkg = await import("../package.json").then((m) => m.default)
const ver = pkg.version as string
const name = `opencode-busy-theme-v${ver}`
const arc = `${name}.tar.gz`
const sum = `${name}.sha256`

const T = "```"
const note = [
  "# Install",
  "",
  "Version 1 supports manual or local installation only. There is no package manager install flow for this release.",
  "",
  "## Steps",
  "",
  `1. Download \`${name}.tar.gz\` and \`${name}.sha256\` from the release page.`,
  `2. Verify the archive checksum: \`sha256sum -c ${name}.sha256\``,
  "3. Extract the archive somewhere you control.",
  "4. Point your OpenCode \`tui.json\` at the extracted \`index.js\` file.",
  "5. Select a bundled theme, \`busy-default\` or \`busy-dimmed\`.",
  "",
  "## Bundle layout",
  "",
  "After extraction, the bundle layout should look like this:",
  "",
  `${T}text`,
  `${name}/`,
  "├── index.js",
  "├── INSTALL.md",
  "├── LICENSE",
  "└── themes/",
  "    ├── busy-default.json",
  "    └── busy-dimmed.json",
  `${T}`,
  "",
  "## Config",
  "",
  `Use a local plugin path in \`tui.json\`. The example below assumes you extracted the archive into \`~/.config/opencode/vendor/${name}/\`.`,
  "",
  `${T}json`,
  "{",
  `  "$schema": "https://opencode.ai/tui.json",`,
  `  "plugin": ["~/.config/opencode/vendor/${name}/index.js"],`,
  '  "theme": "busy-default"',
  "}",
  `${T}`,
  "",
  "To use the dimmed variant instead, switch only the theme name to \`busy-dimmed\`.",
  "",
  "The plugin listens to session status events and automatically swaps to \`busy-default\` when the agent is busy or thinking. When the session returns to idle, it restores your previously selected theme.",
  "",
  "## Behavior",
  "",
  "- Installs both \`busy-default\` and \`busy-dimmed\` themes from the bundled \`themes/\` directory.",
  "- Swaps to \`busy-default\` automatically while the agent is busy or retrying.",
  "- Restores your previous theme when the agent returns to idle.",
  "- Works across multiple concurrent sessions.",
].join("\n")

const dir = fileURLToPath(root)

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./release",
  target: "bun",
  format: "esm",
})

await cp(themes, new URL("themes/", out), { recursive: true })
await cp(new URL("../LICENSE", import.meta.url), new URL("LICENSE", out))
await writeFile(new URL("INSTALL.md", out), note)

await rm(new URL(arc, root), { force: true })
await rm(new URL(sum, root), { force: true })

const tmp = await mkdtemp(join(tmpdir(), "opencode-busy-theme-"))
const stage = join(tmp, name)

await mkdir(stage, { recursive: true })
await cp(new URL("index.js", out), join(stage, "index.js"))
await cp(new URL("LICENSE", out), join(stage, "LICENSE"))
await cp(new URL("INSTALL.md", out), join(stage, "INSTALL.md"))
await cp(new URL("themes/", out), join(stage, "themes"), { recursive: true })

await run(
  [
    "tar",
    "--sort=name",
    "--mtime=@0",
    "--owner=0",
    "--group=0",
    "--numeric-owner",
    "-cf",
    `${name}.tar`,
    "-C",
    tmp,
    name,
  ],
  dir,
)

await run(["gzip", "-n", `${name}.tar`], dir)

const buf = await Bun.file(new URL(arc, root)).arrayBuffer()
const hex = createHash("sha256").update(new Uint8Array(buf)).digest("hex")
await Bun.write(new URL(sum, root), `${hex}  ${arc}\n`)

await rm(tmp, { recursive: true, force: true })
