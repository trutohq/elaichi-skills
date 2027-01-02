# The first hour

From nothing to an AI client running real tools, in the order that avoids
rework.

## 1. Sign in and create the organization

Open [app.elaichi.ai](https://app.elaichi.ai). There are no passwords — sign
in with Google, a six-digit code sent by email, a passkey, or your company's
SSO.

Your account is global; the **organization** is the workspace. Whoever creates
it becomes its Org Owner. You are asked for a **region** — United States, European Union, or
Asia-Pacific — at create time. **It cannot be changed afterwards**: it is not
a field on the organization update, so moving means a new organization. Pick
the one your data should live in.

A new organization starts on a **14-day Black trial**, no card needed. After it
the organization moves to the free **Personal** plan (one person, 10
connections across 3 connectors, 10 synthetic tools, 1,000 tool calls a month)
unless someone buys Gold or Black. Nothing is deleted when that happens, but
only the organization's creator can use it on Personal: members invited during
the trial stay, and are refused with `plan_single_user` until it upgrades.
Settings → Billing shows the countdown; the **elaichi** skill's Plans section has what each plan holds.

## 2. Connect one account and prove the loop

Do not start with governance. Start by making one thing work end to end,
because it is the fastest way to find out what you actually need.

Connections → **Add connection** → search for a product you use → sign in with
it and approve what it asks for. (Connectors is the browse-only catalog; the
Connect button is not there.)

Then decide who reaches it. The default is **just you**. A shared inbox,
helpdesk or CRM usually wants the whole organization or one team; a personal
calendar does not.

A toolbox appears for that connection immediately. Nothing to publish.

## 3. Connect your own AI client

Click **Connect your AI** at the bottom of the sidebar and copy the endpoint. Add
it to [Claude](https://elaichi.ai/docs/guides/mcp-servers/claude),
[ChatGPT](https://elaichi.ai/docs/guides/mcp-servers/chatgpt),
[Perplexity](https://elaichi.ai/docs/guides/mcp-servers/perplexity),
[Grok](https://elaichi.ai/docs/guides/mcp-servers/grok),
[Cursor](https://elaichi.ai/docs/guides/mcp-servers/cursor) or another MCP
client.

On the consent screen, pick the organization, then look at the boxes. Every
scope the client asked for starts ticked except **Delete things**. For most people **See your organization** and **Use your
connected apps** are enough; untick **Make changes** unless you want
the client to reshape the organization. Leave Delete off until something
genuinely needs it. Adding a scope later means connecting the client again.

Then paste this into the client — it confirms the connection and gets you
moving:

> Elaichi is connected. List the Elaichi tools you have, then help me connect
> my first app. If a sign-in comes up, stop and tell me. I approve the access
> myself.

The last two sentences matter. A model cannot grant itself access, and without
being told to stop it will report success while a sign-in sits unanswered.

## 4. Decide two things before you invite anyone

Sharing and restrictions need Gold or Black, and Personal has one member, so
this and the next step assume a trial or a paid plan. Both are much cheaper to decide now than to unpick later.

**Which connections are shared, and at what scope.** A connection shared with
the organization is reachable by everyone in it. A connection left private is
reachable by nobody else — including, later, by whoever has to clean up when
its owner leaves. Shared team accounts should be owned by someone who will
still be there.

**Whether you want restrictions.** By default everyone with the Member role can
connect anything in the catalog and run anything on it. If there are products
your organization should not be reaching through an agent at all, Governance →
Restrictions is where that is stated, and it applies everywhere including MCP.

A useful starting shape: leave it open, watch the audit log for a week, then
restrict what surprises you.

## 5. Invite people

Settings → People → invite by email, with a role assigned up front.

Roles are exclusive — one each. The common shape:

- **Member** for most people. Connect accounts, build toolboxes, run tools.
- **Team Admin** for whoever manages a group.
- **People Admin** for whoever handles joiners and leavers.
- **Org Admin** for a second pair of hands on everything but billing.
- **Auditor** for compliance — read-only everywhere, and a free seat.

Two ways to skip invites entirely: **verify your email domain**, so
Elaichi offers your organization to colleagues who sign in with that email and
they choose to join, with a default role; or set up **SCIM** so your directory
creates, updates and deactivates members for you.

## 6. Curate, once you know what people actually do

The per-connection toolboxes are fine to start with. Build a deliberate one
when you notice a job being done repeatedly, and you want:

- **fewer tools**, so the model picks better
- **better names**, describing the job rather than the API
- **locked inputs** — a fixed board, folder, or pipeline the model cannot
  wander out of

Then choose how to hand it out:

- **Share the toolbox at `use`** when people should run *your* accounts. They
  never see the credentials and lose access the moment you revoke the share.
- **Share a template at `use`** when people should bring their own accounts.
  They stamp their own toolbox from your design.

## 7. Turn on the boring things

| Thing | Where | Why now |
|---|---|---|
| Two-factor or passkeys | Settings → Security | Two minutes, and it covers every sign-in |
| Single sign-on | Settings → SSO and SCIM | Before headcount grows, not after |
| Require two-factor for everyone | Settings → Organization → Security | One switch, and it covers every member |
| Notifications | Settings → Notifications | Know when a connection breaks, not when someone complains |

## 8. If your organization is on Black

The workflow platform comes with Black, trial included, and a new
organization has it switched on. If it was switched off, someone who can manage
the organization turns it on in **Settings → Organization → Workflows**.
Home, Agents, Workflows, Approvals, Dashboards, Collections and Knowledge then
appear in the sidebar. On Personal or Gold they do not, and the way in is
Settings → Billing.

Start small: one workflow that reads, on a schedule, writing to one
collection. Add writes once the reads look right, and put an approval in front
of anything that sends, changes or deletes something. Elaichi does not add one
for you. Without one, only the organization's payment policy or rules can make
the step wait. The **elaichi-automations** and **elaichi-data**
skills carry the detail.

## What to check when it does not work

| Symptom | First thing to check |
|---|---|
| The client shows no tools at all | The person's role may lack `tool:execute` (Guest, Billing Admin and Auditor do) |
| The client shows Elaichi's own operations but nothing else | **Use your connected apps** was not granted, or nothing they can use is connected and active yet |
| One expected tool is missing | Connection status first, restrictions second. Use your connected apps covers deletes in the apps too |
| A newly connected app has not appeared | Most clients cache the tool list. Start a new conversation, or reconnect |
| A tool call or an add is refused with `plan_limit_reached` | The Personal plan's member, connection, connector, synthetic tool or monthly tool-call limit. Settings → Billing shows how full each is, and buying Gold or Black lifts them |
| A call is refused after consent | The scope it needed was not granted. Connect the client again and tick it — Settings → Connected apps cannot add a scope |

Longer version in the **elaichi-clients** skill.
