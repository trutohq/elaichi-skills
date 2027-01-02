# Changelog

All notable changes to the Elaichi Agent Skills are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Skills are content artifacts, not code, so versioning tracks **observable changes
to the guidance an agent receives** — added skills and references, restructured
content, corrected facts, breaking removals.

Dates are `YYYY-MM-DD`.

## [Unreleased]

### Added

- `elaichi-automations`: the `decide` step, which asks the organization's
  decision model yes/no, pick-one and score questions about a piece of data,
  once or for each item of a list, with its answers ready for a `branch`.
  The step table, the definition reference and when to choose it over `agent`.

- Perplexity and Grok (grok.com and Grok Bot) as AI clients: setup steps in
  `elaichi-clients` and its per-client reference, rows in the app map and the
  first hour, and in every client list.

- `scripts/generate-endpoints.mjs`, which writes the operation lists in
  `elaichi-api/references/endpoints.md` from the published OpenAPI
  description, and `--check`, which fails when the file is not what the spec
  gives. `scripts/endpoint-notes.json` carries the access rules the spec's
  descriptions leave out, per operation, and `scripts/endpoint-ignored.json`
  the sentences that use a word of access without saying who may call. Any
  other such sentence is printed, and `scripts/generate-endpoints.test.mjs`
  fails when one is missing.

### Changed

- `elaichi-api` endpoint list: every published operation, one section per area
  in the spec's order, each line with the spec's summary and the sentences of
  its description that speak of access; removed operations say what they
  answer now. Agents, workflows, collections, dashboards, knowledge and spend
  are published now, so the "not in the schema yet" table is gone and a "Plans
  and sessions" section says which routes need Black and which need a
  signed-in person.
- Corrected: API token and SCIM token management, billing checkout and
  portal, the pending access request count and the organization security
  summary are internal and no longer listed.

- Corrected in every skill that says it:
  - The sidebar button and its dialog are called **Connect your AI**.
  - A workflow's destructive step no longer needs an `approve` step before it
    can be published. It gives a `destructive_step` warning.
  - What makes a workflow's step wait for a person: an `approve` step, the
    organization's payment policy, its rules (Governance → Rules), or an agent's
    own rules. `elaichi-automations` has the full list.
  - An `approve` step cannot sit inside a `foreach`.
  - The in-app chat is called **Ask Elaichi**, at `/ask`. The app map adds Home,
    Agents and Governance → Rules.
  - One `run_code` run may take 330 seconds, not 30.
  - Picking toolboxes for a client limits the tools it runs, not what it reads
    in Elaichi. `elaichi-clients` has the steps to keep clients apart.
  - A verified email domain lets people choose to join. It does not add them
    by itself.
  - Spend controls are in Settings → Payment approvals, in Settings → Billing,
    on a workflow's Details tab and in an agent's Settings, each with who can
    change it. They are no longer under Governance.
  - Approvers decide in Elaichi or in Slack. The email only links there.
  - There are 63 permissions, not 58. The list adds `agent:create`,
    `agent:share`, `agent:manage`, `collection:unlock` and `collection:erase`,
    and the role counts are current.
  - A dry run shows which write or destructive tool steps a rule would stop.
- The app map links the guides for workflows, approvals, runs, collections,
  dashboards, knowledge, files, access requests and payment approvals.

- Positioning wording: Elaichi is described as an agent platform for people and
  teams, worth it for one person across several AI clients, not only for
  companies. The README, both plugin manifests and the `elaichi` and
  `elaichi-conventions` skills now say so, and the README notes that Personal
  is free for one person.
- `elaichi-mcp`: `run_code`'s per-org cap is now a monthly allowance by plan
  (100 on Personal, 750 on Gold, 1,200 on Black, a trial counting as Black),
  not 1,000 a day; a refused run comes back on the 1st (UTC).
- `elaichi-mcp`: results now say that Gemini's web app, which fails on a large
  answer, loses rows from a connected tool's result or a `run_code` reply over
  about 28,000 characters as sent, and that `elaichi_note` says what was kept.
  Every other client still keeps its rows.
- `elaichi-mcp`: a tool's file argument now teaches one source order. A
  `file_…` already in hand or downloaded from the app, then `file.create` for
  text you wrote, then the client's automatic upload (`file.upload_link` with a
  shell, `file.import_attachment` in ChatGPT), then `file.import_url` for a
  public address, and the manual `file.upload_request` page only as a last
  resort. The three newer tools are described as "use only if listed in
  `tools/list`, else fall through".
- Every skill's "when to use it" text moved from the `whenToUse` frontmatter
  key into `description`. The Claude plugin directory accepts only the keys
  Claude Code reads, and Claude picks a skill by its description anyway.
  `manifest/skills.json` keeps its `whenToUse` field, now taken from
  `description`.
- The Claude plugin declares its MCP server inline in `plugin.json`
  (`type: "http"`), and links the privacy policy.

### Removed

- `rules/elaichi.mdc`, `scripts/generate-rule.mjs` and `mcp.json`. The
  directory refuses file types and config fields it does not list. The Cursor
  rule is generated in trutohq/elaichi-cursor-plugin now, which already owns
  the Cursor install.

### Added

- `elaichi-mcp`: `elaichi__file__read` reads a file's content over MCP alone
  (elaichi `file-read-mcp`). An image comes back as an image block, text
  inline, anything else as a 10-minute download link that needs no sign-in.
  `link_only: true` returns only the link. A saved-file tool result now
  carries that `download_url` too, so a shell agent can `curl` it with no
  second call. The Files section, the operations catalog and Tool discovery
  say to use these instead of opening a file's `url`, which needs a
  signed-in browser.

### Changed

- `elaichi-api`, `elaichi-conventions`, `elaichi-mcp` and the Cursor rule say
  the MCP rate limit is counted per OAuth grant, so refreshing
  the token does not reset it; a request without a valid token is counted per
  client IP. They used to say "per OAuth access token".
- `elaichi-clients`, `elaichi-mcp`, `elaichi-conventions`, `elaichi-governance`,
  `elaichi-toolboxes`, `elaichi` and the Cursor rule describe the redesigned MCP
  consent screen. The scopes read **Use your connected apps**,
  **See your organization**, **Make changes** and **Delete things**. It is one
  page with no "Step 1 of 2" and no Continue; toolboxes are a row under Use your
  connected apps. "All my tools" is now **Everything I can use**, because it
  includes system toolboxes as well as the person's own (Edit toolboxes offers
  **Everything I can use** or **Only these toolboxes**). The buttons are
  **Don't allow** and **Allow**. Scope ids are unchanged.
- The console now calls automations **workflows**, and the skills follow. Prose
  in every skill, the README and the plugin description says "workflow", and
  the quoted console labels are now **Workflows** (sidebar, Settings →
  Organization). Everything an agent types is unchanged: the
  `elaichi-automations` skill slug (`elaichi:elaichi-automations`), the
  `elaichi__automation__*` tool and `automation.*` operation names, the
  `automation:*` permissions, `auto_` ids, `/automation` and `/automations`
  routes, API paths and `automations_*` error codes. `elaichi-automations`
  and `elaichi` (Concepts) say so once, so an agent that meets "automation" in
  a tool name knows it is the same thing.
- On the free Personal plan only the organization's creator can use it. Members added during the trial stay, but every other member
  is refused `403 plan_single_user`, over the API and MCP alike, with a
  message naming the creator, until the organization buys Gold or Black.
  Covered in `elaichi` (Plans and its "three things" list), the `elaichi`
  first-hour reference, the error tables in `elaichi-api`,
  `elaichi-conventions` and the Cursor rule, and a troubleshooting row in
  `elaichi-clients`.
- Synthetic tools are on every plan (`elaichi`, `elaichi-toolboxes`, its
  `synthetic-tools` reference, the `elaichi` first-hour reference). The free
  Personal plan holds up to 10 in the organization and refuses the 11th with
  `409 plan_limit_reached`, `details.limit` `synthetic_tools`; Gold and Black
  have no limit. Gold's list no longer names synthetic tools. A synthetic tool
  still cannot be shared on its own, and sharing a toolbox that pins one still
  needs Gold. `synthetic_tools` joins the `details.limit` values in
  `elaichi-api`, `elaichi-conventions` and the Cursor rule.

### Added

- `elaichi-clients`: Microsoft Copilot is a supported client, reached
  through a Copilot Studio agent that has Elaichi's endpoint as an MCP tool
  (OAuth, dynamic discovery) and is published to Microsoft Copilot. A row
  in the per-client table, a full section in **Setting up each client**, and a
  troubleshooting row. It shows as unverified. GitHub Copilot (VS Code) is
  also documented there, with its own row, section and two troubleshooting
  rows. The works-with lists in `elaichi`, `elaichi-conventions`,
  `elaichi-mcp`, `elaichi-toolboxes`, `elaichi-governance` and the Cursor rule
  now name Microsoft Copilot.

### Changed

- `read_tool` (`elaichi-mcp`, `elaichi-clients`, `elaichi-conventions`,
  `elaichi`, `elaichi-automations`, `llms-install.md`, the Cursor rule): a new
  MCP meta-tool, `read_tool { name, arguments }`, runs a connected tool that only
  reads. It is marked read-only, so Claude, ChatGPT and other clients usually
  run it without an approval prompt. The server refuses any `elaichi__*` name, a
  tool whose tier is not `read` (synthetic tools always), and a read whose
  arguments could send the connection's credentials to another address; each
  refusal says to call `execute_tool`. Each `search_tools` row now carries
  `runner`, `"read_tool"` or `"execute_tool"`. `execute_tool` is unchanged. A
  client's per-tool permission now sees `read_tool` and `execute_tool` apart, and
  a "read actions only" setting allows `read_tool` and blocks `execute_tool` and
  `run_code`, so the ChatGPT note that said it did not make connected apps
  read-only is gone. Over MCP only: the in-app Elaichi Agent has no `read_tool`.
- `elaichi-clients` (consent screen table): the three scope rows now quote
  Elaichi's corrected consent copy. An AI client cannot invite anyone, change
  a member's roles, remove someone from the organization, delete a team or
  role, or revoke an invitation or API token, and cannot read the API token
  list: those are step-up gated or app only on MCP, so the screen no longer
  promises them and the table says they stay in the Elaichi web app.

- `elaichi` (app map): the screen "Settings → Assistant" is now **Settings →
  AI models** (still `/settings?tab=assistant`). An organization adds keys for
  several AI providers there, and every model it adds can be picked in the
  Elaichi Agent and in each workflow agent step. Both rows now link to the new
  guide, [Get an AI provider key](/guides/settings/ai-provider-keys), instead of
  the draft `/guides/settings/assistant` page.
- `elaichi-automations`: an `agent` step's `model` is a ref,
  `<provider>:<model id>`, listed by `automation.options` with
  `target: { kind: "step_model" }`. A step that leaves `model` out follows the
  organization default as it is when the step runs. A pinned model that is
  removed later runs on the default and records an `agent_model_fallback` run
  warning.
- `elaichi-mcp`: a trimmed `search_tools` schema now names what it left out.
  Optional parameters lose their descriptions first, and any dropped are listed
  by name in `x_truncated.omitted_properties`. Elaichi checks only required
  arguments, so the old line saying a missing optional one gets a validation
  error naming it was wrong, and is gone. A query that is a tool's exact name
  returns its whole schema. A `detail: "summary"` row can be called with its
  `required` keys.
- `elaichi-mcp`: results are also kept under 30,000 characters by shortening
  long prose. Rows, ids, links and cursors are never cut, `elaichi_note` says
  what happened, and `run_code` still reads a connected app's result whole.
- `elaichi-api`: the Automations row lists `GET /automation/models`, the AI
  models an agent step can use (`automation:create` or `automation:manage`).
  The `/assistant/models` and `/assistant/providers` routes are not listed:
  that file calls the in-app agent's `/assistant/*` internal.
- Plans (`elaichi`, `elaichi-conventions`, `elaichi-api`, `elaichi-clients`,
  `elaichi-mcp`, `elaichi-connections`, `elaichi-toolboxes`,
  `elaichi-governance`, `elaichi-automations`, `elaichi-data`,
  `llms-install.md`): there are three cumulative plans, **Personal** (free, one
  person: 1 member, 10 connections across 3 connectors, 1,000 connected-tool
  calls a month), **Gold** and **Black**. Black is on sale and self-serve, and
  the automation platform, approvals, collections, dashboards, knowledge bases,
  the Elaichi Agent, BYOK and logging destinations are Black features, no
  longer "early access, by invitation". Every new workspace starts on a 14-day
  Black trial with Black's free usage as a hard stop, then moves to Personal.
  `subscription_required` now means the plan is on hold; `plan_limit_reached`
  (409) is added, and `feature_not_available` names the plan that unlocks the
  feature. Over MCP a call past Personal's monthly limit is an error result
  with a "See plans" card: tell the person, link the plan page, do not retry
  (a sixth kind of refusal in `elaichi-mcp`).

- `elaichi-mcp`, `elaichi-governance`, `elaichi-connections`: the six step-up
  operations (`invite.create`, `invite.delete`, `member.set_roles`,
  `member.delete`, `role.delete`, `team.delete`) are no longer on the MCP tool
  list at any scope. The server `instructions` still name them under "Only in
  the Elaichi app".
- `elaichi-automations`, `elaichi-mcp`: `automation.session.messages` is
  renamed `automation.session.list_messages`.
- Scopes (`elaichi-clients`, `elaichi-conventions`, `elaichi-mcp`,
  `elaichi-governance`, `elaichi`): "Run your connected tools" (`mcp:tools`)
  runs every connected tool, deletes included. "Delete data and remove access"
  (`mcp:destructive`) covers Elaichi's own data only. A deleting tool is no
  longer left out of `search_tools` for a missing Delete scope.
- `elaichi-clients` and `elaichi-mcp` (scopes and refusals): a two-factor
  refusal is fixed by setting up two-factor and trying again. The client no
  longer needs to be connected again.

### Removed

- Web access. `elaichi-automations`: the `fetch` step, an agent
  step's `web_fetch` and the `web` block are gone; a stored one fails with
  `web_access_removed`. `elaichi-governance`, `elaichi`, `elaichi-api`,
  `elaichi-mcp`: the Governance → Web access tab, `/web-access-policy` and the
  `web_access_policy.get` / `.check` operations are gone. An older `elaichi.web`
  restriction rule lists as "Web access (removed)" and can be deleted.

## [0.2.0] — 2026-10-10

Every skill re-checked against the product as it runs today, and two new
skills for features that had no guidance at all.

### Added

- `skills/elaichi-automations` — automations (workflows): checking they are on
  for the organization, choosing between an automation, a synthetic tool or a
  plain tool call, whose access a run uses, the draft → validate → dry run →
  publish → enable loop over MCP, the seven trigger types and every step type,
  runs, approvals, sessions, settings and run input, webhooks and samples,
  usage limits, and who can see, run and manage. References: **Writing a
  definition**, **Operating automations**, **Worked example**.
- `skills/elaichi-data` — collections (shared tables), dashboards and public
  links, and knowledge bases: when to use each, building them over MCP, draft
  and publish, why a widget runs as its viewer, what a public link shows,
  reviewed versus unreviewed knowledge and the search `gate`. References:
  **Collections**, **Dashboards**, **Knowledge**.
- `elaichi-toolboxes`: a **Toolbox skills** reference — when to write one (in
  the same `toolbox.create` call, whenever the toolbox is for a specific job),
  what goes in it, naming tools by catalog `tool_name`, the 10,000-character
  limit, staleness and `skill_tool_issues`, and reading a skill before using a
  toolbox.
- `elaichi-governance`: **People and identity** (app-only actions, joining,
  domains, SSO, SCIM, group mappings, offboarding, support access) and
  **Oversight** (audit log scopes, logging destinations, notifications,
  approvals, web access, spend) references.
- `elaichi-mcp`: Code Mode (`run_code`); the full `search_tools` result
  (`toolbox` filter, `detail: "summary"`, `skills`, restricted rows,
  `blocked_connections`); files in and out of tools; MCP Apps cards; the five
  kinds of refusal and filing an access request with `request_access.arguments`.
- `elaichi-connections`: bring-your-own OAuth apps, remote MCP connectors, the
  blocked and app-unavailable states, repair actions, and connecting from an
  agent.
- `elaichi-api`: published, internal and invite-only route groups, rebuilt from
  the live OpenAPI schema.
- `elaichi-clients`: setup for any MCP client, the consent screen's org and
  toolbox steps, and a longer no-tools troubleshooting ladder.
- `elaichi` and `elaichi-conventions`: words, app-map entries, id prefixes and
  error codes for the automation platform, the Elaichi Agent, files and spend.

### Changed

- Automations, collections, dashboards and knowledge are described as early
  access by invitation, switched on in Settings → Organization → Automations —
  not "not available", and never with a date.
- Inviting, changing roles, removing members, and deleting roles or teams are
  marked "Only in the Elaichi app": they need a fresh sign-in and are refused on
  every AI surface. Access requests are approved in the app only.
- Offboarding deletes every connection a leaving member owns; admins pick
  replacements to keep tools working, and transferring before they leave is the
  only way to keep a connection.
- Restrictions layer: a person's own rule only narrows what their role allows,
  and teams are not a restriction target. Restricted tools are named in
  `search_tools` with a `restricted` flag, not invisible.
- The permission catalog is rebuilt: 58 permissions, with the automation, data,
  apps, spend and `team:create` families. Team admins can delete their team and
  appoint admins.
- MCP calls are audited as the person (surface `mcp`); `ai_assistant` marks the
  in-app Agent only.
- `search_tools` ranking is described as BM25F with stemming, synonyms and typo
  tolerance, and it includes synthetic tools that are toolbox entries.
- The consent screen pre-ticks every requested scope except Delete; adding a
  scope means connecting the client again. A connected tool that deletes needs
  `mcp:destructive` as well as `mcp:tools`.
- API tokens cannot use the API-token routes, and browser-only actions answer
  `403`, not `428`.
- Frozen values are visible to the model but cannot be changed — never freeze
  secrets. Synthetic tools are owner-only.
### Changed

- **All my tools** now covers every toolbox shared with the user at `use` or
  above, not only the connections they own or were shared. `elaichi-mcp`'s
  scopes and connections references and `elaichi`'s concepts say so, and the
  missing-tool ladder now checks for a shared toolbox before calling a missing
  connection a setup problem: a toolbox's pinned connection never appears in
  the recipient's connection list.

## [0.1.0] — 2026-09-17

First release. Eight skills, a Claude Code plugin, and a Cursor rule.

### Added

- `skills/elaichi` — the umbrella. What Elaichi is, the vocabulary
  (connector, connection, tool, toolbox, template, synthetic tool, MCP
  endpoint, role, restriction, team), the three-step path to a working agent,
  where every area lives in the app, and the routing table to the other
  skills. References: **Concepts**, **App map**, **First hour**.
- `skills/elaichi-mcp` — the flagship. Why `tools/list` never lists connected
  tools, how `search_tools` ranks lexically and what that means for phrasing,
  the two-namespace cost model, the `connection` argument, the five-rung
  missing-tool ladder, scopes and refusals, and the caps that truncate a
  result silently. References: **Tool discovery**, **Connections and
  accounts**, **Diagnosing a missing tool**, **Scopes and refusals**,
  **Control-plane operations**.
- `skills/elaichi-clients` — connecting Claude, ChatGPT and Cursor: the one-connection model, what each consent scope covers, the
  first prompt to paste, and a troubleshooting table for the "no tools
  appeared" cases. Reference: **Setting up each client**.
- `skills/elaichi-connections` — the connect flow, owner versus access, the
  five connection statuses and why only `active` contributes tools,
  transfer and the delegation it breaks, the offboarding decision table, and
  authoring or forking a custom connector. Reference: **Connection
  lifecycle**.
- `skills/elaichi-toolboxes` — toolbox versus template, stamping, per-entry
  renaming and frozen parameters with their precedence, what sharing at `use`
  actually delegates, and building synthetic tools. References: **Curating a
  toolbox**, **Synthetic tools**.
- `skills/elaichi-governance` — the eight built-in roles and the full
  permission catalog, restrictions including the empty-allow-rule trap and
  the four enforcement points, access requests, the audit log with
  `actor_kind`, and SSO/SCIM. References: **Roles and permissions**,
  **Restrictions**.
- `skills/elaichi-api` — writing code against `api.elaichi.ai`: token format
  and the organization header, the cursor list envelope, error codes, the
  `can_*` capability fields and why never to re-derive them, strict-CRUD URL
  conventions, rate limits and id prefixes. References: **Endpoints**,
  **Patterns**.
- `skills/elaichi-conventions` — the same base facts condensed to one page,
  for agents that want them always in context.
- `rules/elaichi.mdc` — the Cursor always-applied rule, carrying the
  conventions content.
- `manifest/skills.json` plus `scripts/generate-manifest.mjs`, and
  `scripts/generate-rule.mjs`, which derives the Cursor rule from the
  `elaichi-conventions` skill so the two cannot drift.
- `scripts/check-links.mjs` — fails on a relative link or `#anchor` that does
  not resolve, because a dead link in a References table silently removes
  content rather than erroring.
- `scripts/check-endpoints.mjs` — diffs `elaichi-api/references/endpoints.md`
  against the live OpenAPI description at `api.elaichi.ai`, in both
  directions. The endpoint list is the one page here that goes stale when
  Elaichi ships rather than when anybody edits, so the published spec is the
  referee. It runs weekly and on demand, not on pull requests, because it
  needs the network.
- CI that fails on a stale manifest, a stale rule, or a broken link.
