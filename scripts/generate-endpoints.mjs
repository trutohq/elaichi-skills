// Writes the operation lists in skills/elaichi-api/references/endpoints.md
// from the published OpenAPI description at api.elaichi.ai.
//
//   node scripts/generate-endpoints.mjs                 fetch the spec, rewrite the file
//   node scripts/generate-endpoints.mjs --check         fail if the file is not what the spec gives
//   node scripts/generate-endpoints.mjs --spec <file>   read a saved copy of the spec instead
//
// The spec is the referee for which operations exist (check-endpoints.mjs
// diffs the two), so the list is generated rather than typed: one `## <tag>`
// section per spec tag, in the spec's order, each with a block between
// `<!-- endpoints:<tag> -->` and `<!-- /endpoints -->` that this script owns.
// Everything outside those blocks is hand-written and kept as it is: the text
// above the first section, the prose under each block, and any section with no
// block (plan notes and the like), which stays after the tag sections.
//
// Each line is the method, the path, the spec's summary and, after a `|`, the
// sentences of the spec's description that speak of access, word for word: all
// of them, except the ones endpoint-ignored.json lists with a reason. So a new
// or reworded sentence is printed until somebody has read it.
// endpoint-notes.json adds what the spec does not say (a rule from Elaichi's
// code, a filter, a size limit) for single operations.
// generate-endpoints.test.mjs covers the choice of sentences.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const SPEC = 'https://api.elaichi.ai/schema/openapi.json'
const root = join(import.meta.dirname, '..')
const doc = join(root, 'skills', 'elaichi-api', 'references', 'endpoints.md')
const notesFile = join(import.meta.dirname, 'endpoint-notes.json')
const ignoredFile = join(import.meta.dirname, 'endpoint-ignored.json')
const VERBS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
const PATH_PAD_CAP = 48

const BLOCK = /<!-- endpoints:(.+?) -->\n[\s\S]*?<!-- \/endpoints -->\n?/
const CONTENTS = /<!-- contents -->\n[\s\S]*?<!-- \/contents -->\n?/

// "i.e." and friends end in a full stop but never end a sentence.
const ABBREVIATION = /\b(i\.e|e\.g|etc|vs|cf)\.$/i

/** Splits a description into sentences, keeping each one's own words. */
export function sentences(text) {
  const out = []
  let current = ''
  const parts = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/)
  parts.forEach((part, i) => {
    current = current ? `${current} ${part}` : part
    const next = parts[i + 1]
    if (next !== undefined && (ABBREVIATION.test(current) || !/^[A-Z0-9`(*"]/.test(next))) return
    out.push(current)
    current = ''
  })
  return out.filter(Boolean)
}

// Every word the spec uses to say who may call something, or who is refused.
// A sentence with one of them is printed unless endpoint-ignored.json lists it,
// so a rule in new wording shows up in the file instead of being dropped.
const MENTIONS_ACCESS = new RegExp(
  [
    /\b(tokens?|bearer|sessions?|cookies?|credentials?|secrets?|sign(s|ed)?[- ]in|(un)?authenticat\w*|step-up)\b/,
    /\b(own|owned|owners?|creators?|managers?|admins?|administrators?|publishers?|members?|membership|grant\w*|roles?|permissions?|access)\b/,
    /\b(yourself|themselves|nobody|somebody|anybody|anyone|everybody|everyone|person who|people who|same people|visible to|by you|public)\b/,
    /\b(may|allowed|forbidden|refuse[sd]?|only the|you need|you must|requires?|manage|readable|40[134])\b/,
    /\bneed(s|ed)? (`|the caller|only)/,
    /\b(must (own|hold|be)|caller can|cannot (see|edit|open|use|import))\b/,
    /\b(can|could) (see|edit|open|use|read|change|manage|share)\b/,
    /\bcan_[a-z_]+|\b[a-z_]+:[a-z_]+\b/,
  ]
    .map(rule => rule.source)
    .join('|'),
  'i',
)
// The one pair of sentences the spec repeats word for word, said in one.
const STEP_UP =
  'A browser session must also pass a fresh step-up reauthentication in the app (without it the call answers `428 step_up_required`).'
const NOT_CHALLENGED = 'An organization API token is not challenged.'
const STEP_UP_TEXT =
  'A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.'

/** Whether a sentence speaks of access at all. */
export const mentionsAccess = sentence => MENTIONS_ACCESS.test(sentence)

/** The description's access sentences, verbatim, in the order they appear. */
export function accessSentences(description = '', ignored = new Set()) {
  const all = sentences(description)
  const pair = all.includes(STEP_UP) && all.includes(NOT_CHALLENGED)
  const found = []
  for (const sentence of all) {
    if (pair && sentence === NOT_CHALLENGED) continue
    if (pair && sentence === STEP_UP) found.push(STEP_UP_TEXT)
    else if (mentionsAccess(sentence) && !ignored.has(sentence)) found.push(sentence)
  }
  return [...new Set(found)]
}

// `security: []` alone does not mean "no credential": /oauth/revoke has it and
// still authenticates its client. Say so only when the description is silent.
const SPEAKS_OF_CREDENTIALS = /authenticat|credential|secret|token|bearer|assertion|sign(ed)?[- ]in/i

/** What a removed operation answers now, from its own description. */
export function deprecatedNote(op) {
  if (!op.deprecated) return ''
  const answer = (op.description ?? '').match(/answers `?(\d{3})`?(?: `([a-z_]+)`)?/)
  // A summary that already opens with "Removed" needs only the answer.
  const said = /^Removed\b/.test(op.summary ?? '')
  if (!answer) return said ? '' : 'Removed.'
  const answers = `answers ${answer[1]}${answer[2] ? ` ${answer[2]}` : ''}.`
  return said ? `Answers${answers.slice('answers'.length)}` : `Removed: ${answers}`
}

/** Heading anchors, the way GitHub and check-links.mjs make them. */
export const slug = heading =>
  heading
    .replace(/[`*_]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')

/** Every operation of the spec, grouped by its tag, in the spec's tag order. */
export function operationsByTag(spec) {
  const order = (spec.tags ?? []).map(tag => tag.name)
  const groups = new Map(order.map(name => [name, []]))
  for (const [path, item] of Object.entries(spec.paths ?? {})) {
    for (const verb of VERBS) {
      const op = item[verb.toLowerCase()]
      if (!op) continue
      const tag = op.tags?.[0]
      if (!tag) throw new Error(`${verb} ${path} has no tag in the spec`)
      if (!groups.has(tag)) groups.set(tag, [])
      groups.get(tag).push({ key: `${verb} ${path}`, verb, path, op })
    }
  }
  for (const [tag, ops] of groups) if (!ops.length) groups.delete(tag)
  return groups
}

/** One `METHOD path summary | access and notes` line per operation. */
export function renderBlock(ops, notes, ignored) {
  const width = Math.min(PATH_PAD_CAP, Math.max(...ops.map(o => o.path.length)))
  return ops.map(({ key, verb, path, op }) => {
    const extra = notes[key] ?? {}
    const access = accessSentences(op.description, ignored)
    const open = Array.isArray(op.security) && !op.security.length
    if (open && !access.length && !extra.access && !SPEAKS_OF_CREDENTIALS.test(op.description ?? '')) access.push('No credential.')
    const tail = [deprecatedNote(op), ...access]
    if (extra.access && !tail.includes(extra.access)) tail.push(extra.access)
    if (extra.note) tail.push(extra.note)
    const summary = (op.summary ?? '').trim()
    const line = `${verb.padEnd(7)}${path.padEnd(width)}  ${summary}`
    return (tail.filter(Boolean).length ? `${line} | ${tail.filter(Boolean).join(' ')}` : line).trimEnd()
  })
}

/** Splits today's file into the text above the sections and its `## ` sections. */
function parse(text) {
  const lines = text.split('\n')
  const chunks = [[]]
  let fenced = false
  for (const line of lines) {
    if (line.startsWith('```')) fenced = !fenced
    if (!fenced && line.startsWith('## ')) chunks.push([])
    chunks.at(-1).push(line)
  }
  const preamble = chunks[0].join('\n')
  const tagged = new Map()
  const other = []
  for (const chunk of chunks.slice(1)) {
    const body = chunk.slice(1).join('\n')
    const block = body.match(BLOCK)
    if (!block) {
      other.push(chunk.join('\n'))
      continue
    }
    tagged.set(block[1], {
      before: body.slice(0, block.index),
      after: body.slice(block.index + block[0].length),
    })
  }
  return { preamble, tagged, other }
}

/** The whole file: hand-written text kept, generated blocks rebuilt from the spec. */
export function generate(spec, text, notes, ignored) {
  const groups = operationsByTag(spec)
  const known = new Set([...groups.values()].flat().map(o => o.key))
  const stale = Object.keys(notes).filter(key => !known.has(key))
  if (stale.length) throw new Error(`endpoint-notes.json names operations the spec no longer has:\n  ${stale.join('\n  ')}`)

  const { preamble, tagged, other } = parse(text)
  const gone = [...tagged.keys()].filter(tag => !groups.has(tag))
  if (gone.length) {
    throw new Error(
      `endpoints.md has sections for tags the spec no longer has: ${gone.join(', ')}. Move their prose, then delete the sections.`,
    )
  }

  const total = [...groups.values()].reduce((sum, ops) => sum + ops.length, 0)
  const noteHeadings = other.map(chunk => chunk.split('\n')[0].slice(3).trim())
  const contents = [
    '<!-- contents -->',
    `${total} operations in ${groups.size} areas:`,
    [...groups].map(([tag, ops]) => `[${tag}](#${slug(tag)}) ${ops.length}`).join(' · ') + '.',
    ...(noteHeadings.length ? ['', `Also: ${noteHeadings.map(h => `[${h}](#${slug(h)})`).join(' · ')}.`] : []),
    '<!-- /contents -->',
    '',
  ].join('\n')
  const top = CONTENTS.test(preamble)
    ? preamble.replace(CONTENTS, contents)
    : `${preamble.trimEnd()}\n\n${contents}`

  const sections = [...groups].map(([tag, ops]) => {
    const { before = '\n', after = '\n' } = tagged.get(tag) ?? {}
    const block = ['', `<!-- endpoints:${tag} -->`, '```', ...renderBlock(ops, notes, ignored), '```', '<!-- /endpoints -->'].join('\n')
    return `## ${tag}\n${before.trim() ? `\n${before.trim()}\n` : ''}${block}\n${after.trim() ? `\n${after.trim()}\n` : ''}`
  })
  return [top.trimEnd(), ...sections, ...other.map(chunk => chunk.trimEnd() + '\n')].join('\n\n').trimEnd() + '\n'
}

/** The reviewed sentences of endpoint-ignored.json, whatever the reason. */
export function readIgnored() {
  const { $comment, ...byReason } = JSON.parse(readFileSync(ignoredFile, 'utf-8'))
  return new Set(Object.values(byReason).flat())
}

async function main(args) {
  const specAt = args.indexOf('--spec')
  let spec
  if (specAt !== -1) spec = JSON.parse(readFileSync(args[specAt + 1], 'utf-8'))
  else {
    const response = await fetch(SPEC)
    if (!response.ok) throw new Error(`${SPEC} answered ${response.status}`)
    spec = await response.json()
  }
  const notes = JSON.parse(readFileSync(notesFile, 'utf-8'))
  delete notes.$comment
  const ignored = readIgnored()
  const current = readFileSync(doc, 'utf-8')
  const next = generate(spec, current, notes, ignored)
  if (args.includes('--check')) {
    if (next !== current) {
      console.error('endpoints.md is not what the spec gives. Run: node scripts/generate-endpoints.mjs')
      process.exit(1)
    }
    console.log('endpoints.md is what the spec gives.')
    return
  }
  writeFileSync(doc, next)
  console.log(next === current ? 'endpoints.md was already up to date.' : 'endpoints.md rewritten from the spec.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2))
