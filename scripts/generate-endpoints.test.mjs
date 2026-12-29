// No access rule of the spec may leave endpoints.md in silence.
//
//   node --test scripts/generate-endpoints.test.mjs
//   SPEC_FILE=<file> node --test scripts/generate-endpoints.test.mjs   a saved copy of the spec
//
// Reads the published spec, so like check-endpoints.mjs it needs the network
// unless SPEC_FILE names a copy.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { accessSentences, operationsByTag, readIgnored, renderBlock, sentences } from './generate-endpoints.mjs'

const SPEC = 'https://api.elaichi.ai/schema/openapi.json'
const doc = join(import.meta.dirname, '..', 'skills', 'elaichi-api', 'references', 'endpoints.md')

const spec = process.env.SPEC_FILE
  ? JSON.parse(readFileSync(process.env.SPEC_FILE, 'utf-8'))
  : await (await fetch(SPEC)).json()
const ignored = readIgnored()
const ops = [...operationsByTag(spec).values()].flat()
const lines = new Map()
for (const line of readFileSync(doc, 'utf-8').split('\n')) {
  const match = line.match(/^(GET|POST|PUT|PATCH|DELETE)\s+(\/\S*)/)
  if (match) lines.set(`${match[1]} ${match[2]}`, line)
}

// Written apart from the generator's own word list on purpose: a word dropped
// there must fail here.
const SPEAKS_OF_ACCESS =
  /\b(token|session|credential|owner|manager|permission|401|403|signed-in|authenticates?|admin|yourself|you need|requires)\b|\bcan_[a-z_]+|`[a-z_]+:[a-z_]+`/i

test('every sentence of the spec about access is on its line, or ignored by name', () => {
  const dropped = []
  for (const { key, op } of ops) {
    for (const sentence of sentences(op.description ?? '')) {
      if (!SPEAKS_OF_ACCESS.test(sentence) || ignored.has(sentence)) continue
      // The repeated step-up pair is printed as one shorter sentence.
      if (/^A browser session must also pass a fresh step-up|^An organization API token is not challenged\.$/.test(sentence)) {
        if (!lines.get(key)?.includes('step_up_required')) dropped.push(`${key}: ${sentence}`)
      } else if (!lines.get(key)?.includes(sentence)) dropped.push(`${key}: ${sentence}`)
    }
  }
  assert.deepEqual(dropped, [])
})

test('the ignore list holds no sentence the spec no longer has', () => {
  const said = new Set(ops.flatMap(({ op }) => sentences(op.description ?? '')))
  assert.deepEqual([...ignored].filter(sentence => !said.has(sentence)), [])
})

test('known rules are on their lines', () => {
  const expected = {
    'POST /mcp': 'Session cookies and org API tokens are not accepted here.',
    'POST /oauth/revoke': 'authenticates the client exactly as',
    'POST /organization': '403 `signup_disabled`',
    'POST /access-request/{id}/resolve': 'An admin may not decide their own request',
    'POST /connection': '`403 staff_import_refused`',
    'POST /synthetic-tool/{id}/execute': '403 api_token_limited',
    'POST /connector/{slug}/fork': "Forking a connector the caller's restrictions block is refused",
    'GET /file/{id}/content': 'must also be a current member of the file’s org',
  }
  for (const [key, words] of Object.entries(expected)) {
    assert.ok(lines.get(key)?.includes(words), `${key} should say: ${words}`)
  }
})

test('a rule in wording nobody has seen is printed, not dropped', () => {
  for (const sentence of [
    'A steward holding a console session decides.',
    'Answers `403 region_locked` to callers elsewhere.',
    'Nobody but the publisher sees it.',
  ]) {
    assert.deepEqual(accessSentences(`Lists things. ${sentence}`), [sentence])
  }
})

test('"No credential." is said only when the description is silent about one', () => {
  const line = description =>
    renderBlock([{ key: 'GET /x', verb: 'GET', path: '/x', op: { summary: 'X', description, security: [] } }], {}, new Set())[0]
  assert.match(line('Lists things.'), /No credential\.$/)
  assert.doesNotMatch(line('Authenticates the client by its assertion.'), /No credential/)
  const sentence = 'Send the client secret.'
  const op = { summary: 'X', description: sentence, security: [] }
  const [hidden] = renderBlock([{ key: 'GET /x', verb: 'GET', path: '/x', op }], {}, new Set([sentence]))
  assert.doesNotMatch(hidden, /No credential/)
})
