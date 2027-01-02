# App map

Every screen in [app.elaichi.ai](https://app.elaichi.ai), its path, what it
does, and the guide behind it. Use this to answer "where do I do X?" without
guessing.

Docs links are relative to `https://elaichi.ai/docs`. A dash means there is no
guide for that screen yet.

**An area you lack permission for is hidden, not disabled.** If a screen is
missing for one person and present for another, that is roles — check
Settings → People. Rows marked *workflow platform* appear only on a Black
organization (the 14-day trial counts) whose Settings → Organization →
Workflows switch is on. New organizations start with it on.

## Getting around

| Thing | Where |
|---|---|
| Organization switcher | Top of the sidebar |
| Profile menu, sign out | Bottom of the sidebar |
| Connect an AI client | **Connect your AI**, at the bottom of the sidebar |
| Command palette — navigate *and* create | **⌘K** / **Ctrl+K** |
| Show/hide sidebar | **⌘B** |
| Guide for the page you are on | **Help** in the header |
| Unsaved changes | A bar at the bottom of the screen — save or discard before navigating |

Guide: [Getting around](/guides/basics/getting-around)

The sidebar has **Home**, **Ask Elaichi**, **Approvals** and **Agents** at the
top. Below them are three sections that fold: **Connect** (Connections,
Connectors, Toolboxes, Knowledge), **Automate** (Workflows, Dashboards,
Collections) and **Governance** (Restrictions, Rules, Audit log, Access
requests). **Connect your AI** and **Settings** are at the bottom. Without the
workflow platform there is no Home, Approvals, Agents, Knowledge, Automate or
Rules.

## Ask Elaichi

| Task | Where | Guide |
|---|---|---|
| Chat with Ask Elaichi | **Ask Elaichi** (`/ask`), or **⌘⇧A** for a panel beside the page | [Use Ask Elaichi](/guides/assistant/using-the-assistant) |
| Add AI provider keys and choose models | Settings → **AI models** | [Get an AI provider key](/guides/settings/ai-provider-keys) |
| Let people tag `@Elaichi` in Slack | Settings → **Slack** | — |

Ask Elaichi is part of Black. On Personal and Gold, its row and these two
Settings tabs are hidden for everyone, whatever their role. The way to drive
Elaichi with AI there is the person's own client over the MCP endpoint — see
the **elaichi-clients** skill.

## Agents

*Workflow platform*. An agent does one job again and again. It is a different
screen from the Ask Elaichi chat.

| Task | Where | Guide |
|---|---|---|
| See what needs you, over every agent | **Home** (`/home`) | [Create and run an agent](/guides/agents/create-an-agent) |
| See your agents, or make one | **Agents** (`/agents`) → **New agent** | [Create and run an agent](/guides/agents/create-an-agent) |
| Add a ready-made agent | Agents → the library (`/agents/library`) | [Create and run an agent](/guides/agents/create-an-agent) |
| Open one agent, pause it or turn it on | `/agents/<id>` | [Create and run an agent](/guides/agents/create-an-agent) |
| Choose what it may do without asking | The agent → Settings → **Without asking** | [Create and run an agent](/guides/agents/create-an-agent) |
| Set its monthly budget | The agent → Settings → **Budget** | [Create and run an agent](/guides/agents/create-an-agent) |

## Connections

| Task | Where | Guide |
|---|---|---|
| Authorize a new account | Connections → **Add connection** | [Connect an account](/guides/connections/connecting-an-account) |
| Check health, reconnect | Connections (`/connections`) | [Manage connections](/guides/connections/manage-connections) |
| Browse what a connection exposes | Connections → the connection (`/connections/<id>`) | [Manage connections](/guides/connections/manage-connections) |
| Share with a person, team, or everyone | The connection → **Manage access** | [Connect an account](/guides/connections/connecting-an-account) |
| Hand a connection to a colleague | **Manage access** → **Transfer ownership** | [Transfer and offboard](/guides/connections/transferring-and-offboarding) |
| Decide what happens when someone leaves | Settings → People → remove member | [Transfer and offboard](/guides/connections/transferring-and-offboarding) |

## Connectors

| Task | Where | Guide |
|---|---|---|
| Search the catalog, inspect a product's tools | Connectors (`/connectors/all`) — browsing only, there is no Connect button here | [Browse connectors](/guides/connectors/browse-connectors) |
| See the org's own connectors | Connectors → filter to **Custom only** (`/connectors/custom`) | [Build a custom connector](/guides/connectors/build-a-custom-connector) |
| Author a connector from scratch | **New connector** → **Build from config** | [Build a custom connector](/guides/connectors/build-a-custom-connector) |
| Add a remote MCP server as a connector | **New connector** → **Add remote MCP server** | — |
| Fork a catalog connector | The connector → **Fork** | [Share, fork, and pull](/guides/connectors/sharing-and-forking) |
| Turn methods into tools | The connector's documentation editor | [Build a custom connector](/guides/connectors/build-a-custom-connector) |
| Take upstream changes into a fork | The fork → **Pull from upstream** | [Share, fork, and pull](/guides/connectors/sharing-and-forking) |

## Toolboxes

| Task | Where | Guide |
|---|---|---|
| See your toolboxes | Toolboxes (`/toolboxes`) | [Use your toolboxes](/guides/toolboxes/toolboxes) |
| Build one, add entries, freeze parameters | Toolboxes → **New toolbox** | [Use your toolboxes](/guides/toolboxes/toolboxes) |
| Build a reusable design with no accounts | Toolboxes → Templates (`/toolboxes/templates`) | [Templates](/guides/toolboxes/templates) |
| Stamp your own toolbox from a template | The template → **Use this template** | [Templates](/guides/toolboxes/templates) |
| Chain several calls into one tool | Toolboxes → Synthetic tools (`/toolboxes/synthetic`) | [Synthetic tools](/guides/toolboxes/synthetic-tools) |
| Share, and understand what that delegates | The toolbox → **Manage access** | [How toolboxes work](/guides/toolboxes/overview) |

## Workflow platform

All of these are *workflow platform* screens. The guides cover the screens; the
**elaichi-automations** and **elaichi-data** skills carry the detail an agent
needs.

| Task | Where | Guide |
|---|---|---|
| See and build workflows | **Workflows** (`/automations`) → **New workflow**, which starts from a sentence | [Build a workflow](/guides/workflows/build-a-workflow) |
| Open one workflow, its runs and settings | `/automations/<id>` | [Build a workflow](/guides/workflows/build-a-workflow) |
| Review and publish a version | `/automations/<id>/publish` | [Build a workflow](/guides/workflows/build-a-workflow) |
| Read one run, step by step | `/automations/<id>/runs/<runId>` | [Read a run](/guides/workflows/read-a-run) |
| Follow a session across runs | `/automations/<id>/sessions/<sessionId>` | — |
| Approve or reject a paused step | **Approvals** (`/approvals`), with a badge counting what waits on you | [Approve a request](/guides/workflows/approve-a-request) |
| Limit one workflow's run time each month | The workflow → **Details** tab → Usage → **Set a limit** | [Spend and payment approvals](/guides/settings/spend-and-payment-approvals) |
| Store and edit records | **Collections** (`/collections`, one at `/collections/<id>`, a table at `/collections/<id>/tables/<tableKey>`) | [Collections](/guides/data/collections) |
| Build and view dashboards | **Dashboards** (`/dashboards` → **New dashboard**, one at `/dashboards/<id>`) | [Dashboards](/guides/data/dashboards) |
| Edit a dashboard by hand | `/dashboards/<id>/edit` | [Dashboards](/guides/data/dashboards) |
| Turn public dashboard links on or off | Settings → Organization → Workflows → **Public links** | [Dashboards](/guides/data/dashboards) |
| Keep documents agents search | **Knowledge** (`/knowledge` → **New knowledge base**, one at `/knowledge/<id>`) | [Knowledge](/guides/data/knowledge) |
| Set payment approvals and spend caps | Settings → **Payment approvals** (`/settings?tab=payments`) | [Spend and payment approvals](/guides/settings/spend-and-payment-approvals) |
| See usage and set the monthly usage budget | Settings → **Billing** (`/settings?tab=plan`). The budget is for paid Black only | [Spend and payment approvals](/guides/settings/spend-and-payment-approvals) |

A public dashboard link opens at `https://app.elaichi.ai/p/<token>` with no
sign-in.

Some organizations also see **Apps** (`/apps`): packages of
workflows, toolboxes, collections and dashboards that others install as their
own copies. It sits behind a switch of its own.

## Governance

Every member sees Governance. It opens on the first tab their permissions
allow.

| Task | Where | Guide |
|---|---|---|
| Allow or block connectors and tools | Governance → **Restrictions** (`/governance/restrictions`) | [Set restrictions](/guides/governance/set-restrictions) |
| Make agents and workflows ask first, stop, or keep to a limit | Governance → **Rules** (`/governance/rules`). *Workflow platform*; needs `restriction:view`, and `restriction:manage` to change them. Payments have their own page, Settings → Payment approvals | — |
| See who did what | Governance → **Audit log** (`/governance/audit-logs`) — shown as **Your activity** to people without audit permission | [Read the audit log](/guides/governance/read-the-audit-log) |
| Ask for access to something you were refused | The refusal itself, or Governance → **Access requests** | [Access requests](/guides/governance/access-requests) |
| Approve or deny someone's access request | Governance → **Access requests** (`/governance/access-requests`), with a badge on the sidebar row | [Access requests](/guides/governance/access-requests) |
| Forward events to your own tooling | Settings → Logging | [Forward audit events](/guides/settings/logging) |

## Settings → People

People has its own pages, with Members, Roles and Teams tabs.

| Task | Where | Guide |
|---|---|---|
| Invite by email, manage pending invites | Settings → People (`/settings/people`) | [Invite and manage people](/guides/members/invite-and-manage-people) |
| Change someone's role | Settings → People → the member | [Roles and permissions](/guides/members/roles) |
| Create a custom role | Settings → People → Roles (`/settings/people/roles`) | [Roles and permissions](/guides/members/roles) |
| Group people | Settings → People → Teams (`/settings/people/teams`) | [Teams](/guides/members/teams) |
| Remove someone safely | Settings → People → remove member | [Transfer and offboard](/guides/connections/transferring-and-offboarding) |

## Settings

Settings is grouped into General, Access, Organization and Your account. Most
sections are `/settings?tab=<value>`.

| Section | `tab` | For | Guide |
|---|---|---|---|
| Organization | `organization` | Name, logo, slug, data region, organization id; the org's two-factor requirement and Elaichi support access; the Workflows switch where offered; deleting the organization | [Organization profile](/guides/settings/organization-profile) |
| People | — | Its own pages, above | [Invite and manage people](/guides/members/invite-and-manage-people) |
| Billing | `plan` | The three plans, the trial countdown, Personal's limits as they fill, subscription and payment, upgrade from Gold to Black, and the monthly usage budget on paid Black | [Manage billing](/guides/settings/billing) |
| Payment approvals | `payments` | Which workflow payments wait for a person, who approves them, which tools count as payments, and spend caps. For other actions, use Governance → Rules. *Workflow platform*; needs `spend:view` | [Spend and payment approvals](/guides/settings/spend-and-payment-approvals) |
| SSO and SCIM | `sso` | SAML or OIDC, enforcing it, SCIM users and groups, group-to-role mapping | [Set up single sign-on](/guides/settings/single-sign-on), [SCIM provisioning](/guides/sso/scim-provisioning) |
| Domains | `domains` | Prove you own an email domain so colleagues can choose to join without an invite | [Verify a domain](/guides/settings/verify-a-domain) |
| API tokens | `tokens` | Tokens for scripts and integrations | [Create API tokens](/guides/settings/api-tokens) |
| AI models | `assistant` | AI provider keys and models for Ask Elaichi and workflow agent steps. Black only | [Get an AI provider key](/guides/settings/ai-provider-keys) |
| Slack | `slack` | Connect a Slack workspace so people can tag `@Elaichi`. Black only | — |
| Notifications | `notifications` | Post events to Slack or email | [Send event notifications](/guides/settings/notifications) |
| Logging | `logging` | Forward audit events to Datadog (Splunk and Microsoft Sentinel are listed as coming soon). A Black feature, so it shows a lock on Personal and Gold | [Forward audit events](/guides/settings/logging) |
| Security | `security` | Your own two-factor and passkeys | [Secure your account](/guides/settings/security) |
| Connected apps | `connected-apps` | The AI clients you authorized, what they reach, and which toolboxes each may use (one app at `/settings/connected-apps/<id>`) | [Connected apps](/guides/settings/connected-apps) |
| Files | — | Files you uploaded and files your tool calls produced (`/settings/files`) | [Files](/guides/data/files) |

## Account and sign-in

| Task | Where | Guide |
|---|---|---|
| Create an account | [app.elaichi.ai](https://app.elaichi.ai) → sign up | [Create an account](/guides/basics/create-account) |
| Sign in | Google, a six-digit code sent by email, a passkey, or company SSO. There are no passwords | [Sign in](/guides/basics/sign-in) |
| Two-factor prompt | After sign-in, when enabled | [Two-factor sign-in](/guides/basics/two-factor-sign-in) |
| Re-confirm before a sensitive change | Wherever Elaichi asks "Confirm it's you" | [Confirming sensitive actions](/guides/basics/confirming-sensitive-actions) |
| Create an organization | After sign-in, or from the switcher | [Create an organization](/guides/basics/create-an-organization) |
| Accept an invite | The emailed link, or **Your invites** after signing in | [Accept an invite](/guides/basics/accept-an-invite) |
| Move between organizations | The sidebar switcher | [Switching organizations](/guides/basics/switching-organizations) |
| Approve an AI client | The consent screen the client opens (`/oauth/consent`) | [How it works](/guides/mcp-servers/how-it-works) |

## Connecting AI clients

| Task | Where | Guide |
|---|---|---|
| Copy your endpoint | **Connect your AI**, at the bottom of the sidebar | [How it works](/guides/mcp-servers/how-it-works) |
| Add it to Claude | Claude → Customize → Connectors → **Add custom connector** | [Claude](/guides/mcp-servers/claude) |
| Add it to ChatGPT | ChatGPT → Plugins → **Add** → **Add custom MCP server** | [ChatGPT](/guides/mcp-servers/chatgpt) |
| Add it to Perplexity | Perplexity → Plugins → **Add custom** → **Add MCP connector** → **Remote** | [Perplexity](/guides/mcp-servers/perplexity) |
| Add it to Grok | grok.com/connectors → **New Connector** → **Custom**, or Grok Bot → **Connect apps** → **Add a custom connector** | [Grok](/guides/mcp-servers/grok) |
| Add it to Cursor | Cursor → Customize → MCPs → **New MCP Server** | [Cursor](/guides/mcp-servers/cursor) |
| Review, narrow or revoke an authorized client | Settings → Connected apps | [Connected apps](/guides/settings/connected-apps) |

Other MCP clients and the full steps: the **elaichi-clients** skill.
