import { loader } from "@monaco-editor/react"
import * as monaco from "monaco-editor/editor"
import "monaco-editor/features/register.all"
import "monaco-editor/languages/definitions/cpp/register"
import EditorWorker from "monaco-editor/editor/editor.worker?worker"

self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
}

loader.config({ monaco })
