# Oversight: audit log, approvals, notifications and limits

## The audit log

**Governance → Audit logs.** Append-only. Every organization has it, on
every plan.

**Everyone can read it, at one of two scopes.** The response says which in
`scope`:

| Scope | Who | What they see |
|---|---|---|
| `org` | Anyone holding `audit:view` (Org Owner, Org Admin, Auditor) | Every event in the organization |
| `own` | Everyone else | Their own events, plus events on connections they own or can edit, including other members' tool calls through those connections |

So "only admins can see the audit log" is wrong, and "a member sees what
everyone did" is wrong too. At `own` scope, a missing event is not proof it
never happened, only that it is outside what this person may see.

**In the console** you can filter by free text, category (Authentication,
Assistant, MCP, Toolboxes, Files, Connections, Access, Org, Other), actor,
action kind (Created, Updated, Deleted, Read, Other) and time range.

**Over MCP**, `elaichi__audit__list` takes only `limit`, `cursor` and
`connection_id`. There is no filter by actor, action or date there, so a
question like "who deleted X last Tuesday" means paging back from the newest
entry. Say so rather than implying a targeted search. `connection_id` narrows to
one connection, for its owner, its `edit` holders, or `audit:view` holders.

### Who did it

Every row carries `actor_kind`:

| `actor_kind` | Meaning |
|---|---|
| `user` | A member, including calls their MCP client made on their behalf |
| `ai_assistant` | Ask Elaichi, during a conversation |
| `automation` | A workflow run, acting for the person it runs as |
| `staff` | Elaichi support, either acting directly or signed in as a member |
| `system` | No acting person, for example SCIM provisioning |

The field also allows `scim` and `api_token`, but today those calls are recorded as `system` and `user`.

Rows written through Elaichi's operations also carry `metadata.surface`: `app`
(Ask Elaichi, with a person in the chat), `mcp` (an MCP client on a
standing grant), `console` (a person in the console) or `api` (an organization
API token).

**A tool call from Claude, ChatGPT, Perplexity, Grok, Cursor, Microsoft Copilot or another MCP client is recorded as
`actor_kind: "user"` with surface `mcp`** and the client's id. So when someone
asks whether their admin can see what an agent did: yes, as the person whose
client did it, with the client named.

### What a tool call row records

The acting person, the toolbox, the tool, the connector and the connection the
call actually reached, whether approval was needed and how it was given, whether
a person edited the arguments, the outcome, what the call touched, and a
one-sentence `tool_call.summary` ("Updated a page in Notion"). Report that
summary rather than raw ids.

It does **not** record argument values, except the one path argument that names
the object (recorded as the target). On failure it keeps an error code, not the
vendor's message.

A member who has left shows as a former member, by id. Rows are eventually
consistent: a new one can take a moment to appear.

## Logging destinations

**Settings → Logging**, `logging:manage`. Forwards audit and tool-call events to
your own log service. It needs the **Black** plan; on Personal and Gold the tab shows a lock.

- Each destination can filter by type: `tool_call`, `auth`, `admin`.
- **Only Datadog delivers today.** Splunk HEC and Microsoft Sentinel are listed
  as "coming soon".
- Delivery is queued and batched, with retries.

## Notifications

**Settings → Notifications**, `notification:manage`. For people, not for a log
store.

A destination is a **Slack** channel (through **Add to Slack**, or an incoming
webhook URL) or an **email** address. Each one picks which events it wants, for
example a connection needing reconnecting, a member joining or leaving, role and
restriction changes, a new or repointed custom connector, an API token created
or revoked, or an access request filed. Each destination has a test send.

Set one up early: hear that a connection broke from Slack, not from the person
whose agent stopped working.

## Approvals

"Who approves what" depends on where the call comes from. Elaichi has no
admin-written rule today that pauses a whole class of AI client writes for an
approver.

| Caller | The approval |
|---|---|
| **An MCP client** (Claude, ChatGPT, Perplexity, Grok, Cursor, Microsoft Copilot and others) | The scopes the person granted on Elaichi's consent screen are the standing approval. Elaichi adds no per-call prompt over MCP. Any per-call confirmation is the client's own. |
| **Ask Elaichi** | Writes stop at an approval card (Deny, Always allow, Allow once). Deletes ask every time. In Slack, the card goes to the requester's direct message with only Approve and Deny. |
| **A workflow** | An `approve` step is the author's way to ask. The organization's payment policy and its rules, or an agent's own rules, can also ask or block (below). When none of them applies, a step that sends, changes or deletes something runs without asking. A destructive step with no approval before it gives a warning and can still be published. Approvers decide in the **Approvals** inbox or in Slack, and the email links to the inbox. An approval in front of a destructive step or a payment is given in Elaichi only. See [What makes a step wait](../../elaichi-automations/references/authoring.md#what-makes-a-step-wait-for-a-person). |

What an admin can use to make workflows ask, whoever builds them:

- **Payment approvals** (**Settings → Payment approvals**): until a policy is
  saved, every payment a workflow makes needs one approval.
- **Rules** (**Governance → Rules**): a rule covers every workflow, or only
  agents, and makes the actions it names ask, stop, or keep to a limit. To make
  all workflows ask before deletes, add a rule here. Reading needs
  `restriction:view`, changing needs `restriction:manage`. Rules do not reach
  calls an AI client makes itself.
- **An agent's own settings**: its rules, and **Without asking**. A new agent
  asks before it changes or sends anything in a connected app; reads do not ask.

What an admin can use today to hold AI clients back:

- **Restrictions** block a connector or tool for a role or a person, for every
  client and workflow.
- **Consent scopes**: "Use your connected apps" runs every tool in the apps,
  reads, writes and deletes. "Delete things" covers Elaichi's
  own data only. To hold a client to reads, pick toolboxes of read tools at consent, or block the
  write tools with a restriction. More in **elaichi-mcp**.

Every approval decision is audited, and a tool call row says how it was
approved.

## Spend

Spend has no Governance tab. Its controls sit where they are used, and only
where the organization has workflows turned on:

| Control | Where | Who can change it |
|---|---|---|
| **Payment approvals**: when a workflow's payment needs one or two approvals, who approves, and which tools count as payments | **Settings → Payment approvals** | `spend:manage` |
| **Spend caps**: the most workflows can pay per period and per payment | **Settings → Payment approvals** | `spend:manage` |
| **One workflow's run time** a month, in minutes | The workflow → **Details** tab → Usage → **Set a limit** | `spend:manage` |
| **Usage budget** for the month, with emails at 50%, 80% and 100%; paid Black only | **Settings → Billing** | `billing:manage` |
| **One agent's budget** a month: run minutes, estimated AI cost, or both | The agent → **Settings** → **Budget** | Whoever can manage the agent |

On the Black trial there is no usage budget. Runs wait once the 1,000 included
minutes of the month are used.

Org Owner and Billing Admin hold both permissions. An Org Admin holds
`spend:manage` only, so they cannot set the budget. Seeing payment approvals and
caps needs `spend:view`, and changing them also asks the person to confirm it is
them. AI surfaces only read all of these.

Older limits on runs, steps, tool calls, agent tokens, fetches or notifications
may still be listed. They do nothing once the organization bills by use.

Guide: [Spend and payment approvals](https://elaichi.ai/docs/guides/settings/spend-and-payment-approvals)

Web access was removed: Elaichi no longer fetches websites, and its
Governance tab and policy are gone. A restriction rule made earlier for web
access lists as **Web access (removed)** and can still be deleted.
