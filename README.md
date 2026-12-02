# CMemory

Interface do **CMemory: Visualizador Didático de Execução e Memória para Programas em Linguagem C**, Trabalho de Conclusão de Curso em Ciência da Computação (UFPel).

## Funcionalidades

- Editor Monaco com destaque da linha em execução.
- Navegação entre passos pelos controles ou pelas setas ← e → do teclado.
- Pilha de chamadas com argumentos e variáveis locais de cada frame.
- Blocos da heap com origem (`malloc`/`calloc`), tamanho e estado (alocado ou liberado). Blocos liberados continuam visíveis para evidenciar ponteiros pendentes.
- Setas de ponteiros entre variáveis, campos de structs, elementos de vetores e blocos.
- Disposição automática dos blocos (dagre) e posicionamento manual: blocos arrastados ficam fixos nos passos seguintes.
- Console com a saída do programa, os avisos do compilador e os erros de execução (segmentation fault, double free etc.).

## Como funciona

O cliente envia o código para `POST /api/execute` e recebe o rastro completo da execução de uma vez. A navegação entre passos acontece toda no navegador, sem novas requisições. O formato do rastro está em [`app/lib/protocol.ts`](app/lib/protocol.ts).

## Rodando localmente

Requisitos: Node 24+ e o [servidor](https://github.com/PedroPortow/cmemory-server) rodando em `localhost:8080`.

```bash
npm install
npm run dev        # http://localhost:5173
```

Para apontar para outro servidor, defina `VITE_API_URL`:

```bash
VITE_API_URL=https://meu-servidor.exemplo npm run dev
```

Outros comandos:

```bash
npm run build      # build de produção
npm run typecheck
npm run lint
```

## Estrutura

```
app/routes/home/            página principal
app/components/memory-canvas/  diagrama da memória (React Flow + dagre)
app/hooks/use-debug-session/   estado da sessão e navegação entre passos
app/services/api.ts         chamada ao servidor
app/lib/protocol.ts         tipos do rastro de execução, replicados do servidor
```

## Tecnologias

React 19, React Router 8, Vite, TypeScript, Tailwind CSS, ShadCN, Monaco Editor e React Flow.

## Licença

[MIT](LICENSE)
