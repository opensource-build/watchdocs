type Node = { id: string; label: string; type: string }
type Edge = { from: string; to: string }
export function simulate(nodes: Node[], edges: Edge[]) {
  const ids = new Map(nodes.map((n) => [n.id, n]))
  const incoming = new Map(nodes.map((n) => [n.id, 0]))
  const outgoing = new Map<string, string[]>()
  for (const { from, to } of edges) {
    if (!ids.has(from) || !ids.has(to)) return { error: "Missing endpoint." }
    incoming.set(to, incoming.get(to)! + 1)
    outgoing.set(from, [...(outgoing.get(from) ?? []), to])
  }
  const queue = nodes.filter((n) => !incoming.get(n.id))
  if (!nodes.length) return { error: "Add a trigger to start." }
  if (queue.some((n) => !["http", "manual", "schedule", "webhook"].includes(n.type)))
    return { error: "Connect each branch to a trigger." }
  for (const n of queue) {
    for (const id of outgoing.get(n.id) ?? []) {
      const count = incoming.get(id)! - 1
      incoming.set(id, count)
      if (!count) queue.push(ids.get(id)!)
    }
  }
  return queue.length === nodes.length
    ? { steps: queue.map((n) => n.label || n.type) }
    : { error: "Cycle detected. Remove the loop before simulating." }
}
