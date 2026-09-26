// o gdb devolve o mesmo endereço em formatos diferentes:
// "0x7ffc1234" no address, "0x7ffc1234 <x>" ou "(int *) 0x7ffc1234" no value de um ponteir
// extrai só o hexa e normaliza (sem zeros à esquerda, minúsculo) pra ponteiro e alvo
// virarem a mesma chave no Map e no id do handle. retorna null pra NULL (0x0).
function parseAddress(raw?: string): string | null {
  const hex = raw?.match(/0x[0-9a-fA-F]+/)?.[0]

  if (!hex) return null

  const n = BigInt(hex)
  return n === 0n ? null : n.toString(16)
}

function handleId(addr: string, side: "left" | "right"): string {
  return `${addr}:${side}`
}

export { handleId, parseAddress }
