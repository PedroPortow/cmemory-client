import type { Monaco } from "@monaco-editor/react"
import type { editor } from "monaco-editor"
import { useState } from "react"
import dracula from "~/theme/dracula.json"

function defineTheme(monaco: Monaco) {
  monaco.editor.defineTheme("dracula", dracula as editor.IStandaloneThemeData)
}

function useEditorTheme() {
  const [theme, setTheme] = useState("dracula")

  return { theme, setTheme, defineTheme }
}

export { useEditorTheme }
