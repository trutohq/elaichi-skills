# Endpoints

Every published operation, by area, in the order of the OpenAPI description at
`https://api.elaichi.ai/schema/openapi.json` (also served at `/openapi.json`).
That document is the authority: a route that is not in it is internal, and its
URL is not a stable contract. The file is long, so search it for the path or
the word you need rather than reading it whole.

The lists are generated from the spec by `scripts/generate-endpoints.mjs`;
edit the prose around them, never the lists. Each line is the method, the path,
the spec's summary, then, after a `|`, the sentences of the spec's own
description that speak of access. Some lines add a rule the spec leaves out,
read from Elaichi's code. A line may not hold every condition, and a line with
nothing after the summary does not mean anyone may call it: before you rely on
an operation, read its description in the spec.

Every list endpoint takes `limit` and `cursor` and returns
`{ result, next_cursor, prev_cursor }`. Many take `q`.

"Owner" means the one person who owns the resource. "Edit" means a real `edit`
grant on it (direct, through a team, or org-wide). No org-wide permission stands
in for either unless the line says so.

<!-- contents -->
673 operations in 37 areas:
[Health](#health) 1 · [Schema](#schema) 4 · [Auth](#auth) 1 · [Current user](#current-user) 1 · [Organizations](#organizations) 10 · [Entitlements](#entitlements) 1 · [Permissions](#permissions) 1 · [Roles](#roles) 6 · [Teams](#teams) 9 · [Members](#members) 13 · [Invites](#invites) 4 · [Org domains](#org-domains) 5 · [Audit log](#audit-log) 2 · [Connectors](#connectors) 19 · [Custom connectors](#custom-connectors) 18 · [Connections](#connections) 35 · [Templates](#templates) 12 · [Toolboxes](#toolboxes) 17 · [Synthetic tools](#synthetic-tools) 7 · [Agents](#agents) 119 · [Workflows](#workflows) 64 · [Collections](#collections) 113 · [Dashboards](#dashboards) 69 · [Knowledge](#knowledge) 34 · [MCP control plane](#mcp-control-plane) 3 · [MCP OAuth](#mcp-oauth) 8 · [OAuth discovery](#oauth-discovery) 3 · [Restrictions](#restrictions) 6 · [Spend controls](#spend-controls) 18 · [Access requests](#access-requests) 5 · [Files](#files) 20 · [Logging destinations](#logging-destinations) 6 · [Notification destinations](#notification-destinations) 6 · [SSO connections](#sso-connections) 11 · [SCIM groups](#scim-groups) 2 · [SCIM v2](#scim-v2) 15 · [Group mapping](#group-mapping) 5.

Also: [Plans and sessions](#plans-and-sessions) · [Everything else is internal](#everything-else-is-internal).
<!-- /contents -->

## Health

<!-- endpoints:Health -->
```
GET    /health  Check API health | Public liveness probe.
```
<!-- /endpoints -->


## Schema

<!-- endpoints:Schema -->
```
GET    /schema/openapi.json  Download this OpenAPI document (JSON) | The live specification for this deployment, public and unauthenticated.
GET    /schema/openapi.yml   Download this OpenAPI document (YAML) | No credential.
GET    /openapi.json         Download this OpenAPI document (JSON, root alias) | No credential.
GET    /openapi.yaml         Download this OpenAPI document (YAML, root alias) | No credential.
```
<!-- /endpoints -->


## Auth

<!-- endpoints:Auth -->
```
GET    /auth/saml/{connectionId}/metadata  Get SAML service provider metadata | Public — no credential.
```
<!-- /endpoints -->


## Current user

<!-- endpoints:Current user -->
```
GET    /user/me  Get the current user and their organizations | Any signed-in caller.
```
<!-- /endpoints -->

`GET /user/me` is the "who am I" call. Call it first: it says which
organization ids the caller may send in `X-Organization-Id`.


## Organizations

<!-- endpoints:Organizations -->
```
GET    /organization                          List your organizations | Any signed-in caller: lists the organizations they belong to.
POST   /organization                          Create organization | Needs a person signed in to the Elaichi app. An API token gets 403. Needs public signup to be enabled for the service; otherwise 403 `signup_disabled`.
GET    /organization/{id}                     Get organization | Membership is required.
PATCH  /organization/{id}                     Update organization | Requires `org:manage` and a plan that is not on hold, except a body that sets only `allow_staff_impersonation` and/or `mfa_required`, which is accepted whatever the plan. `mfa_required` is a sign-in policy with its own rules: changing it needs an interactive browser session (an org API token answers 403, and the AI surfaces do not accept the field at all), it is refused to an Elaichi support session, turning it off needs step-up reauthentication in the app (`428 step_up_required`), and turning it on answers `409 mfa_setup_required` when the caller's own session would fail the check; see `can_require_mfa` on the response. `message_branding: false` needs a paid Gold or Black subscription, or Elaichi allowing it for the organization (`403 feature_not_available` otherwise; a trial is not paid); `true` is accepted on any plan that is not on hold, and the change is recorded with its old and new value in the entry's `message_branding` metadata.
DELETE /organization/{id}                     Delete organization | Needs a person signed in to the Elaichi app. An API token gets 403. Requires the `org:delete` permission, which only the Org Owner role holds (an Org Admin is refused with 403 `permission_required`), and step-up reauthentication in the app: without a valid `X-Step-Up-Token` the call answers `428 step_up_required`.
POST   /organization/{id}/restore             Cancel a scheduled deletion | Requires `org:manage`, so an Org Admin can restore and not only the Owner who could delete. Refuses with `409` when the organization is not currently scheduled for deletion or the window has passed, with `403 organization_blocked` when the organization is suspended, and with `subscription_required` when the plan lapsed (the delete canceled the Stripe subscription, so a restore needs a new one).
PUT    /organization/{id}/logo                Upload organization logo | Requires `org:manage` and an active subscription.
DELETE /organization/{id}/logo                Remove organization logo | Requires `org:manage` and an active subscription.
GET    /organization/{id}/billing             Get billing status | Requires the `billing:view` permission.
GET    /organization/{id}/billing/seat-quote  Get what new seats cost | Requires any of `member:manage`, `billing:view`, `sso:manage` or `org:manage`; the amounts are `null` without `billing:view`, when Stripe could not be reached, and when the preview came back truncated.
```
<!-- /endpoints -->


## Entitlements

<!-- endpoints:Entitlements -->
```
GET    /organization/{id}/entitlements  Get effective plan and feature map | Any member may read it.
```
<!-- /endpoints -->


## Permissions

<!-- endpoints:Permissions -->
```
GET    /permission  List permissions | Any member.
```
<!-- /endpoints -->

`GET /permission` pages like any list. Read every page if you need the whole
catalog.


## Roles

<!-- endpoints:Roles -->
```
GET    /role              List roles | Any member may read them — this is what populates a role picker before `PATCH /member/{userId}` or `POST /invite`.
POST   /role              Create role | Authoring custom roles requires the `role:manage` permission and the `custom_roles` plan feature; the predefined system roles stay readable and assignable on every plan. You may only grant permissions you hold yourself — otherwise an admin could mint a role carrying `billing:manage` and assign it to themselves.
GET    /role/{id}         Get role | Any member may read it.
PATCH  /role/{id}         Update role | Requires `role:manage`, the `custom_roles` feature, and that you hold every permission you are granting.
DELETE /role/{id}         Delete role | Requires `role:manage` and the `custom_roles` feature. Sending `reassign_to` at all additionally requires `member:manage` and that you hold every permission the replacement role carries (the `PATCH /member/{userId}` rules), and the target must exist and differ from `id` — checked whether or not anything needs moving. It is further refused if you hold the deleted role yourself, if the replacement is Org Owner and you are not one, or if it would leave no billable member. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
POST   /role/{id}/delete  Delete a role, with a JSON body | The same operation as `DELETE /role/{id}` — same authorization, same guards, same atomic transaction — with a JSON body instead of a query parameter, so a caller can also move SPECIFIC holders onto a role of their own choosing before the rest fall back to `reassign_to`. Each entry's `role_id` is checked against the same grant ceiling as `reassign_to` (never the role being deleted), and each `user_id` must currently hold the role — one that no longer does answers `409` (`role_holder_changed`), so the caller can refresh and retry.
```
<!-- /endpoints -->

Built-in roles cannot be edited or deleted.


## Teams

<!-- endpoints:Teams -->
```
GET    /team                        List teams | Any member may read them.
POST   /team                        Create team | Requires `team:create` (every Member holds it) or `team:manage`. The caller becomes this team's administrator immediately — the same auto-ownership every other created resource gets — whether or not their own id also appears in `member_ids`. There is no way to create a team you do not administer: to stand one up for somebody else, create it and appoint them; a team administrator cannot remove another administrator, themselves included, so taking yourself off afterwards needs a `team:manage` holder.
GET    /team/{id}                   Get team | Any member may read it; `404` when the team does not exist.
PATCH  /team/{id}                   Update team | Allowed for holders of `team:manage` and for administrators of this particular team.
DELETE /team/{id}                   Delete team | Allowed for `team:manage` or an administrator of this team. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
GET    /team/{id}/member            List team members | Any member.
POST   /team/{id}/members           Add team member | Allowed for `team:manage` or an administrator of this team.
PATCH  /team/{id}/members/{userId}  Appoint or remove a team administrator | Appointing (`is_admin: true`) is allowed for `team:manage` or an administrator of this team; standing an administrator down (`is_admin: false`) requires `team:manage`. Nobody may appoint themselves.
DELETE /team/{id}/members/{userId}  Remove team member | A team administrator may remove ordinary members but not another administrator — that needs `team:manage`. Anyone may remove themselves (leave the team).
```
<!-- /endpoints -->

A team row carries counts and a preview. The roster is its own endpoint.


## Members

<!-- endpoints:Members -->
```
GET    /member                       List members | Each row also says whether you may set its member fields (`can_set_attributes`) and, for a `member:manage` reader or on your own row only, carries the values (`attributes`, `external_id`). Any member.
POST   /member/attributes/upsert     Import member field values | Row codes: `member_not_found`, `self_target` (your own row — nobody sets their own), `member_not_manageable` (they hold a permission you lack), `duplicate_row` (a later row for the same member), `attribute_unknown`, `attribute_invalid`, `attribute_scim_managed`, `attribute_too_large`. Requires `member:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
GET    /member-attribute             List member fields | Any member may read it: it names fields, never anyone's values.
POST   /member-attribute             Create member field | Requires `member:manage`.
GET    /member-attribute/{id}        Get member field
PATCH  /member-attribute/{id}        Update member field | Requires `member:manage`.
DELETE /member-attribute/{id}        Delete member field | Requires `member:manage`.
GET    /caller-binding-path          List per-person values | `can_bind` says whether YOU may insert it: true with `member:manage`, else false for a member field or `caller.external_id` (a save that adds one is refused 403 `caller_binding_forbidden`). Any member may read it.
POST   /caller-binding-path/preview  Preview per-person values | `user_id` other than yours needs `member:manage` (403 `permission_required`, checked before the lookup) and must be a member (404 `member_not_found`). Any member may preview themselves.
PATCH  /member/{userId}              Set member role or fields | `attributes` sets the member's field values (see `GET /member-attribute`): same permission, step-up and "not yourself" rules as a role change, and you must hold every permission they hold; no role moves. Requires `member:manage`, and you may only assign a role whose permissions you hold yourself, so a member admin cannot promote anyone (including themselves) past their own level. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
DELETE /member/{userId}              Remove member | Requires `member:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
POST   /member/{userId}/seat         Give a held member a paid seat | Requires `member:manage` and every permission the member holds (the row's `can_give_seat`). A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
GET    /member/{userId}/offboarding  Preview what removing a member would break | Requires `member:manage`.
```
<!-- /endpoints -->

- **A member holds exactly one role.** `PATCH /member/{userId}` takes
  `{ "role_ids": ["role_…"] }` with exactly one id. You cannot change your own
  role, or grant a role with permissions you do not hold.
- **Always call the offboarding preview before a delete.** The delete refuses
  while anything shared lacks a decision, and the preview is the only way to
  see what. Removal always deletes the member's connections. See
  **elaichi-connections** for the decision body.


## Invites

<!-- endpoints:Invites -->
```
GET    /invite              List pending invites | Requires `member:manage`.
POST   /invite              Create invite | An invite is a deferred role assignment, so the same no-escalation rule as `PATCH /member/{userId}` applies: you may only invite with roles whose permissions you already hold. Requires `member:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
POST   /invite/{id}/resend  Resend a pending invite | The caller's own grant ceiling is re-checked against the invite's role, so resending can never hand out a role the caller could not grant. Requires `member:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
DELETE /invite/{id}         Revoke a pending invite | Requires `member:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
```
<!-- /endpoints -->


## Org domains

<!-- endpoints:Org domains -->
```
GET    /org-domain              List org domains | Requires `org:manage` or `sso:view`. Claiming, verifying, editing and removing a domain all require `org:manage`.
POST   /org-domain              Claim org domain | Requires `org:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
PATCH  /org-domain/{id}         Update org domain defaults | Requires `org:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
DELETE /org-domain/{id}         Delete org domain | Requires `org:manage`.
POST   /org-domain/{id}/verify  Verify an org domain | Requires `org:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
```
<!-- /endpoints -->


## Audit log

<!-- endpoints:Audit log -->
```
GET    /audit-log/count  Count audit log events, capped
GET    /audit-log        List audit log events | Open to every member: with `audit:view` it lists every event in the organization; without it, only the caller's own events plus events on connections they own or can edit. Anyone who can edit a connection (the owner, or an `edit` grant direct, through a team, or org-wide) sees every member's tool calls made through it.
```
<!-- /endpoints -->


## Connectors

<!-- endpoints:Connectors -->
```
GET    /connector                            List connectors | Every member sees the platform catalog. A custom connector is listed only for its owner and the members it is shared with, and is absent (and `404` by slug) for everyone else, whatever their role; `connector:view` and `connector:manage` widen nothing. Platform catalog rows omit `can_manage` and carry `can_use: true`; on an org-owned row `can_manage` reflects only an `edit` grant of the caller's own.
GET    /connector/categories                 List distinct connector categories | Requires `connector:view`.
GET    /connector-category                   List the catalog category vocabulary | Requires `connector:view`.
GET    /connector/{slug}                     Get connector detail | Platform catalog connectors need only `connector:view`. A custom connector the caller cannot see is `404`, never `403`.
GET    /connector/{slug}/tools               List the tools a connector defines | A restricted connector answers 403; a custom connector the caller cannot see answers 404 (checked first, so the 403 never confirms it exists). Requires `connector:view`.
GET    /connector/{slug}/oauth-app           Get this org’s OAuth app for a connector | Requires `connector:manage`.
PUT    /connector/{slug}/oauth-app           Set or rotate this org’s OAuth app for a connector | Requires `connector:manage`.
DELETE /connector/{slug}/oauth-app           Remove this org’s OAuth app for a connector | Requires `connector:manage`.
GET    /connector-event/app                  List the apps that have events a workflow can start from
GET    /connector/{slug}/event               List the events of one connector
POST   /connector/{slug}/event               Add an event of your own to a connector | Needs `connector:create`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /connector/{slug}/event/test          Read an event once on an account you may use
GET    /connector/{slug}/event/{key}         Get one event, its fields and a sample
PATCH  /connector/{slug}/event/{key}         Change an event of your own | An event of your own organization: for the person who made it, or somebody with `connector:manage`. One that Elaichi keeps is 403. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /connector/{slug}/event/{key}         Delete an event of your own | An event of your own organization: for the person who made it, or somebody with `connector:manage`. One that Elaichi keeps is 403.
GET    /connector/{slug}/event-address       List the push addresses of your own sign-in app | Needs `connector:manage`.
POST   /connector/{slug}/event-address       Make a push address for your own sign-in app | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `connector:manage`. Paste `url` in the app’s own settings. The signing secret is never answered.
PATCH  /connector/{slug}/event-address/{id}  Set or remove the signing secret of a push address | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `connector:manage`.
DELETE /connector/{slug}/event-address/{id}  Delete a push address | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `connector:manage`.
```
<!-- /endpoints -->

Connectors are named by **slug**. A connector blocked for the caller is
listed and flagged (`restricted`, `restricted_by`), never hidden.
`/oauth-app` applies to catalog connectors that need the organization's own
OAuth app (`byoa: true`). A custom connector answers `404` there. The client
secret is write-only.


## Custom connectors

<!-- endpoints:Custom connectors -->
```
POST   /connector                       Create custom connector | Requires `connector:create` and the `custom_connectors` plan feature.
PATCH  /connector/{slug}                Update custom connector | Org-owned connectors only, and the caller needs edit access (ownership or an `edit` share).
DELETE /connector/{slug}                Delete custom connector | Only the owner may delete: an `edit` grantee gets 403, and a connector with no owner answers 403 `connector_ownerless` to an `edit` grantee until `POST /connector/{slug}/owner` assigns one.
POST   /connector/{slug}/transfer       Transfer connector ownership | Allowed for the current owner only — no `connector:manage` fallback, and an ownerless connector has nobody who may transfer it (403; use `POST /connector/{slug}/owner`).
POST   /connector/{slug}/owner          Assign an owner to an ownerless connector | Requires `connector:manage`. Naming yourself additionally requires a real `edit` grant of your own (`can_claim`) — a bare `connector:manage` never makes its holder the owner of a connector nobody shared with them (403); naming someone else needs no grant of yours, so a `connector:manage` holder who reaches nothing may assign it.
GET    /connector/{slug}/tool           List a remote MCP connector's tool registry | A caller with only `use` access sees just the `active` tools, whatever `status` they ask for. Needs `use` access or better on the connector (a `view` grant answers 403; no access, or a connector with no remote MCP server, answers 404) and the `custom_connectors` plan feature.
PATCH  /connector/{slug}/tool/{name}    Turn a remote MCP connector tool off or on | Needs the connector's own edit access (ownership or an `edit` share) on an org's own connector, `connector:manage` on one Elaichi publishes.
POST   /connector/{slug}/fork           Fork connector into an org-owned copy | Forking a connector the caller's restrictions block is refused, so a fork cannot be used to get around a restriction. Requires `connector:create`.
GET    /connector/{slug}/pull           Preview upstream changes for a forked connector | Owner or an `edit` grant; `connector:manage` does not reach it.
POST   /connector/{slug}/pull           Apply selected upstream changes | Owner or an `edit` grant; `connector:manage` does not reach it.
POST   /connector/{slug}/link-upstream  Link a fork to its upstream | Owner or an `edit` grant; `connector:manage` does not reach it.
DELETE /connector/{slug}/link-upstream  Unlink a fork from its upstream | Needs `connector:manage`, not merely edit on the connector: a restriction on an upstream also binds everything declared downstream of it, so detaching that link would otherwise let a fork's own author shed a block while keeping the connector's live connections.
PUT    /connector/{slug}/logo           Upload a remote MCP connector logo | Needs `edit` access to the connector (the owner, or an `edit` grant), like `PATCH /connector/{slug}`.
PUT    /connector/{slug}/icon           Upload a remote MCP connector icon | Needs `edit` access to the connector (the owner, or an `edit` grant), like `PATCH /connector/{slug}`.
PUT    /connector/{slug}/documentation  Update connector documentation in bulk | Owner or an `edit` grant; `connector:manage` does not reach it.
GET    /connector/{slug}/share          List connector shares | Requires the same access as seeing the shares on the connector itself: `edit` access or `connector:manage`.
POST   /connector/{slug}/share          Share custom connector | Requires `edit` access or ownership, and `connector:share`.
DELETE /connector/{slug}/share/{aclId}  Revoke connector share | The connections they made on it are not deleted, but every call through them is refused until the connector is shared with them again. Needs `edit` access and `connector:share`.
```
<!-- /endpoints -->

All of these need the `custom_connectors` plan feature (Gold or Black). A
custom connector is private until shared; `use` is what lets someone connect an
account through it. Delete is refused while any connection still uses it.


## Connections

<!-- endpoints:Connections -->
```
GET    /connection                                List connections | No organization permission widens this: a private connection (no grants) appears only for its owner, whatever permission an org owner or admin holds, and there is no org-wide listing of connections. `missing_permission` is `read_direct_messages` on an `active` connection whose sign-in lacks that permission, which a reconnect brings, and null otherwise.
POST   /connection                                Create connection | Optional `shares` grants access at creation time: absent or `[]` makes a private connection, reachable only by its owner, and needs only `connection:create`; any non-empty `shares` additionally needs `connection:share`, because a shared connection hands its account to other members the instant it is created. Connecting through an org-owned connector nobody shared with the caller answers 403 `connector_not_shared` (read `can_use` on the connector row to know in advance); a connector an admin restriction blocks is a different 403, flagged `restricted` on the connector. An org API token may import; a browser session needs a step-up approval for `connection.import` (else `428 step_up_required`). Elaichi staff may not (`403 staff_import_refused`). MCP and Ask Elaichi cannot import.
GET    /connection/{id}                           Get connection | Connections the caller cannot see answer 404, never 403, including another member's private connection: the caller must own the connection or hold a grant on it (directly, through a team, or org-wide), even if they hold `connection:manage`. `can_share`, `can_manage` and `can_transfer` say whether the caller may share, edit, or transfer or delete the connection; only ownership or a grant reaches them (see the schema for each).
PATCH  /connection/{id}                           Rename or resume connection | `account_hold` is set when the app warned that it is blocking or challenging the account; every call through it is then refused with `account_held`. Send `account_hold: null` once somebody checked the account in the app: only a signed-in person with `can_manage` may, never an API token (403 `resume_needs_person`), and `can_resume` on the row says so in advance. An API token that sends `faster_updates` gets 403 too. Owner or an `edit` grant.
DELETE /connection/{id}                           Delete connection | Owner only; an `edit` share does not reach delete.
POST   /connection/{id}/reconnect                 Reconnect connection | On an org-owned connector it needs the same `use` level as `POST /connection` (403 `connector_not_shared` once the share was withdrawn). Owner or an `edit` grant; while the connection waits for its first sign-in, owner only.
POST   /connection/{id}/refresh-credentials       Refresh connection credentials | Same permission as reconnect, and only meaningful on a bound, `active` row whose `authentication_method` is refreshable (`oauth2`, `oauth2_client_credentials`, `jwt_bearer`), which is what the row's `can_refresh_credentials` reports.
POST   /connection/{id}/refresh-tools             Refresh a remote MCP connection’s tools | Same mutation bar as reconnect (`can_manage`); render controls on the connection’s `can_refresh_tools`, which is present only on a remote MCP connection. `403` `connector_not_shared` when the connector's owner stopped sharing it; `409`: `not_remote_mcp`, `not_refreshable` (not active or not bound), `needs_reauth` (the server rejected the credential; the connection is moved to `needs_reauth`), or `tools_refresh_failed` (the message is safe to show and is also on the row as `tools_refresh_error`).
POST   /connection/{id}/run-post-install          Re-run connector post-install steps | Same permission as reconnect; the detail read's `can_run_post_install` says whether to offer it.
GET    /connection/{id}/polled                    Read the check-in state of a polled connection | `username` is only for a caller with `can_manage`. `404` when the connector is not one of these.
POST   /connection/{id}/polled/password           Make a new password for a polled connection's software | Requires `can_manage`. The first call makes the sign-in; each later call makes a new password and keeps the username, so a setup file already added keeps working once the new password is typed in. A session opened with the old password ends at its next call.
GET    /connection/{id}/polled/setup-file         Download the setup file for a polled connection's software | Requires `can_manage`.
GET    /connection/{id}/variables                 List connection variables | Requires `can_manage`, not just read access: a `view` or `use` grantee runs tools through the connection, but the answers its owner typed into the connect form are not part of that, so a caller without it gets `403`, deliberately not an empty `200`. `can_manage` here means the owner or a holder of an `edit` grant.
PATCH  /connection/{id}/variables                 Update connection variables | Merge patch over top-level keys, same `can_manage` bar as the read: `set` replaces the keys it names, `unset` deletes the keys it names, and everything else in the account context — the keys this API may not read, the OAuth token blob first among them — is left where it is, so a patch cannot destroy what it cannot see.
GET    /connection/{id}/setup                     Get a connection's setup form | Same `can_manage` bar as the variables.
PUT    /connection/{id}/setup                     Save a connection's setup choices
GET    /connection/{id}/setup/options             List the choices for one setup field
GET    /connection/{id}/tools                     List tools for one connection | A restricted connector answers 403. It resolves the same access as `GET /connection/{id}`: a connection the caller holds no grant on is `404`. A caller who manages the connection may filter by either `status` and sees tools that are turned off; everyone else with access is shown `active` tools only, whatever `status` they send.
POST   /connection/{id}/transfer                  Transfer connection ownership | Allowed for the current owner only. `retain_access: true` prevents that by granting them `use` as an ordinary, listed, revocable share in the same operation; only the connection's owner may use it.
GET    /connection/{id}/transfer-preview          Preview what a connection transfer would touch | Gated on exactly what the transfer itself is gated on, so it never advertises something that would 403.
GET    /connection/{id}/share                     List connection shares | Requires being able to share the connection (owner, `edit` access, or a team admin on a team-granted one); a bare `connection:manage` permission with no grant of the caller's own does not open it.
POST   /connection/{id}/share                     Share a connection | Grants one member, team, or the whole organization access to this connection at a level: `view` < `use` < `edit`. `edit` adds renaming it, changing its settings and, with `connection:share`, sharing it on; deleting and transferring stay with the owner. A private connection (no existing grants) may be shared only by its own owner; no organization permission reaches another member's private connection. Requires `edit` access or ownership, and `connection:share`; being an admin of a team it is shared with adds nothing.
DELETE /connection/{id}/share/{aclId}             Revoke connection share | Requires `can_revoke_share` (`edit` access plus `connection:share`); a bare permission with no grant of the caller's own does not revoke a share.
GET    /connect-link                              List connect links | The caller's own links, newest first. A holder of `connection:manage` may pass `created_by=all` (every link in the organization) or a member's user id.
POST   /connect-link                              Create a connect link | The connection it makes belongs to the caller, private, as if they had connected it themselves, so the same refusals apply as to POST /connection (restriction, `use` on an org-owned connector, `oauth_app_required`, plan limits when used). Needs `connection:create`, and connect links turned on for the organization by Elaichi staff (403 `connect_links_off` otherwise).
GET    /connect-link/scopes                       Scopes a connect link may ask for
GET    /connect-link/{id}/url                     Copy a connect link again | For the link's creator or a holder of `connection:manage`, while the link can still be used (409 `connect_link_not_active` otherwise).
POST   /connect-link/{id}/revoke                  Turn off a connect link | For the link's creator or a holder of `connection:manage`.
GET    /public/connect-link/{token}               Open a connect link (signed out) | No session; the token is the credential.
POST   /public/connect-link/{token}/connect       Start the sign-in of a connect link (signed out) | No session; the token is the credential. Needs a Turnstile token (`turnstile_token`, action `connect_link`).
GET    /public/connect-link/setup/{pass}          Read the setup step of a connect link (signed out) | No session; the setup pass is the credential.
PUT    /public/connect-link/setup/{pass}          Save the setup choices of a connect link (signed out) | No session; the setup pass is the credential.
GET    /public/connect-link/setup/{pass}/options  List the choices for one setup field of a connect link (signed out) | No session; the setup pass is the credential.
GET    /connection/{id}/faster-updates            See how faster updates stand for an account | `slot_host` is null for a caller who may not manage the account.
GET    /connection/{id}/listener                  List the workflows that listen to an account | `automation_name` is null for a workflow the caller cannot see.
```
<!-- /endpoints -->

`POST /connection` and reconnect return a **`connect_url`**: a one-time hosted
sign-in session, not a credential. It is safe to log and safe to hand to a
person. Nothing here ever accepts a secret. Render buttons from the row's
`can_reconnect`, `can_refresh_credentials` and `can_run_post_install` rather
than from `status`.


## Templates

<!-- endpoints:Templates -->
```
GET    /template                                 List templates visible to the caller | No organization permission widens this: an org owner or admin sees exactly the same rows as anyone else.
POST   /template                                 Create a template | Requires `template:create`. `shares` grants access at creation time and additionally needs `template:share`.
GET    /template/starter                         List the starter toolboxes | The built-in starter toolboxes for common jobs and industries, the ones with an app the caller can use first. Requires `toolbox:create`.
GET    /template/{id}                            Get a template | Only the owner or someone with a grant can open a template; anyone else gets `404`, never `403`, including a holder of `template:manage`.
PATCH  /template/{id}                            Update a template | Requires `edit` access or ownership (own grant) — no `template:manage` fallback; a `view`/`use` grantee reads the skill and gets `403` writing it.
DELETE /template/{id}                            Delete a template | Requires ownership — no `template:manage` fallback.
GET    /template/{id}/skill-version              List a template's skill versions | Requires `edit` access or ownership: `404` when the caller cannot see the template, `403` when they can see it below `edit`.
GET    /template/{id}/skill-version/{versionId}  Get one template skill version with its text | Same access rule as the list.
POST   /template/{id}/transfer                   Transfer template ownership | Allowed for the current owner only — no `template:manage` fallback.
GET    /template/{id}/share                      List template shares | Requires owner or `edit` access (own grant) — no `template:manage` fallback.
POST   /template/{id}/share                      Share a template | Requires `edit` access or ownership, and `template:share`.
DELETE /template/{id}/share/{aclId}              Revoke a template share | Requires `can_revoke_share` (`can_share` plus `edit` access) — no `template:manage` fallback.
```
<!-- /endpoints -->


## Toolboxes

<!-- endpoints:Toolboxes -->
```
GET    /toolbox                                 List toolboxes visible to the caller | No organization permission, not even `toolbox:view` or `toolbox:manage`, widens this beyond what the caller owns or was granted, and a private toolbox never appears for anyone but its owner and its grantees.
POST   /toolbox                                 Create a toolbox, or stamp one from a template | Requires `toolbox:create`. Pass `template_id` to stamp it: the template's entries are copied once, at creation time (never a live link), and you need `use` access to the template. `shares` grants access at creation time and additionally needs `toolbox:share`.
GET    /toolbox/connector                       List the connectors used by the caller's toolboxes
GET    /toolbox/{id}                            Get a toolbox with its resolved tools | Returns one toolbox with its resolved entry list (always, even at `view` access, with `unmet`, `tool_available`, `delegation_ok` and `connection_status` computed live) and, only when the caller's access reaches `use`, the resolved `tools[]` that a client reaching this toolbox through MCP would see (a view-only grantee must not see delegated connections' labels). Accepts an automatic id (`global:…` or `connection:…`), which is always fully the caller's own to use. A toolbox the caller neither owns nor was granted is `404`, for everyone, including a holder of `toolbox:view` or `toolbox:manage`, so `access` in the response is always `owner`, `view`, `use` or `edit`. Owner or any grant (`view` or better).
PATCH  /toolbox/{id}                            Update a toolbox | Every skill edit is audited on `toolbox.updated` (`metadata.skill` is `written`, `reaffirmed` or `cleared`, plus `metadata.skill_version_id`, never the text) and kept in `GET /toolbox/{id}/skill-version`; a `view` or `use` grantee reads the skill and gets `403` writing it. Requires `edit` access or ownership (a grant of the caller's own); `toolbox:manage` alone is not enough. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /toolbox/{id}                            Delete a toolbox | Requires ownership — no `toolbox:manage` fallback.
POST   /toolbox/{id}/repin                      Re-pin broken entries onto your own access | It is never automatic and there is no "on behalf of" parameter: re-pinning makes you the authorizer of record for everyone the toolbox is shared with at `use`, so the call itself is your consent. Requires `edit` (or ownership) on the toolbox and `use` on the connection, the same requirement every other pin passes.
POST   /toolbox/{id}/transfer                   Transfer toolbox ownership | Allowed for the current owner only — no `toolbox:manage` fallback.
GET    /toolbox/{id}/share                      List toolbox shares | Requires owner or `edit` access (own grant) — no `toolbox:manage` fallback.
POST   /toolbox/{id}/share                      Share a toolbox | Requires `edit` access or ownership, and `toolbox:share`.
GET    /toolbox/{id}/connected-app              List the OAuth-connected apps that reach this toolbox | Visible to the same people as `GET /toolbox/{id}/share`, because an app reaching a toolbox is as sensitive as who the toolbox is shared with. Requires owner or `edit` access (a grant of the caller's own); `toolbox:manage` alone is not enough.
GET    /toolbox/{id}/agent-building             Read "Build agents" on a toolbox | It belongs to one person: somebody else who added it is never shown and never matters. `available` is false when the organization has no agents, `item` is null when the caller has not added it, and `can_add` says whether they may. Needs access to the toolbox.
PUT    /toolbox/{id}/agent-building             Add or switch "Build agents" on a toolbox | Needs a person signed in to the Elaichi app. An API token gets 403. While it is on, an AI app the caller linked to this toolbox can create, change and test agents, ask a person to publish one, and run and pause them, with the caller's own access, through `toolbox.execute`. Turning it on needs `edit` access to the toolbox and a role with `tool:execute` and `agent:create` or `agent:manage`.
DELETE /toolbox/{id}/agent-building             Take "Build agents" out of a toolbox | Needs a person signed in to the Elaichi app. An API token gets 403. Takes the caller's own "Build agents" out of this toolbox. The next call through it is refused.
GET    /toolbox/{id}/skill-version              List a toolbox's skill versions | Requires `edit` access or ownership: `404` when the caller cannot see the toolbox, `403` when they can see it below `edit`.
GET    /toolbox/{id}/skill-version/{versionId}  Get one toolbox skill version with its text | Same access rule as the list.
DELETE /toolbox/{id}/share/{aclId}              Revoke a toolbox share | Requires `can_revoke_share` (`can_share`, i.e. `edit` access plus `toolbox:share`) — no `toolbox:manage` fallback.
```
<!-- /endpoints -->

Setting entries **replaces the list wholesale**. Send the full intended set,
never a change.


## Synthetic tools

<!-- endpoints:Synthetic tools -->
```
GET    /synthetic-tool               List synthetic tools | Any member; lists only the caller's own.
POST   /synthetic-tool               Create a synthetic tool | Needs `toolbox:create`.
POST   /synthetic-tool/validate      Validate a synthetic tool draft without saving it | Needs `toolbox:create`.
GET    /synthetic-tool/{id}          Get a synthetic tool | Owner only; anyone else gets `404`.
PATCH  /synthetic-tool/{id}          Update a synthetic tool | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`. Needs `toolbox:create` or `toolbox:manage`, and the caller must be its owner.
DELETE /synthetic-tool/{id}          Delete a synthetic tool | Needs `toolbox:create` or `toolbox:manage`, and the caller must be its owner.
POST   /synthetic-tool/{id}/execute  Execute a synthetic tool | An API token limited to chosen items gets `403 api_token_limited` for a tool its limit does not name or when it sends `output_template`, and its answer is always the `detail: "output"` one. Needs `tool:execute`, and the caller must be its owner.
```
<!-- /endpoints -->


## Agents

<!-- endpoints:Agents -->
```
GET    /agent/{id}/rule                                  List agent rules
GET    /agent/{id}/rule/condition                        List available agent rule conditions
POST   /agent/{id}/rule/preview                          Preview agent rules without saving
GET    /agent/{id}/rule/revision                         List past versions of agent rules
GET    /agent/{id}/rule/approval                         List agent rule approvals
GET    /action-rule                                      List organization rules
GET    /action-rule/condition                            List available organization rule conditions
POST   /action-rule/preview                              Preview organization rules without saving
GET    /action-rule/revision                             List past versions of organization rules
GET    /action-rule/approval                             List organization rule approvals
GET    /agent/{id}/rule/history                          List actions held for review, delayed or blocked
GET    /agent/{id}/rule/proposal                         Read a proposed rule change
POST   /agent/{id}/settings/options                      Look up choices for an agent setting
POST   /agent/{id}/settings/suggest                      Propose answers to the open settings from a text. Saves nothing
GET    /connection/{id}/limit                            Read account limits and usage
GET    /agent/{id}/pool                                  List account pools
POST   /agent/{id}/pool                                  Create an empty account pool
PATCH  /agent/{id}/pool/{key}                            Rename an account pool, or say that the agent can do without it
DELETE /agent/{id}/pool/{key}                            Remove an account pool
GET    /agent/{id}/pool/{key}/candidate                  List accounts the caller may add to a pool
GET    /agent/{id}/pool/{key}/consent                    List what the agent does through the accounts of a pool
POST   /agent/{id}/pool/{key}/request                    Ask teammates to add their account to a pool | Needs `can_manage`. Shares the agent at `use` with whoever cannot use it yet, which needs the right to share it; without that nothing is written and the answer is a 403.
PATCH  /agent/{id}/pool/{key}/request                    Say "Not now" to a request for your account
GET    /agent/{id}/pool/{key}/account                    List accounts in a pool
PATCH  /agent/{id}/pool/{key}/account/{aid}              Pause or resume a pool account, or agree again to what the agent does with it | Agreeing (`tools`) takes the owner of the account, signed in to the Elaichi app: an API token gets 403. It may pause and resume.
DELETE /agent/{id}/pool/{key}/account/{aid}              Remove an account from a pool
GET    /agent                                            List agents | Every agent the caller can see.
POST   /agent                                            Create an agent | Needs `agent:create`. Lending accounts to it (a binding of `kind: "connections"`) takes a person: for an API token it is the problem `binding_needs_person`.
GET    /agent/needs-you                                  List what needs a person, over all agents
GET    /agent/outcome                                    Count what several agents did | An agent with none, an unknown one and one the caller cannot open are left out.
GET    /agent/needs-you/count                            Count what needs a person, over all agents
GET    /agent/needs-fix                                  List the agents that need a fix
GET    /agent/schema                                     Get the shape of an agent document | Needs `agent:create` or `agent:manage`.
GET    /agent/example                                    List example agents | Needs `agent:create` or `agent:manage`.
GET    /agent/{id}                                       Get an agent | Needs view access.
PATCH  /agent/{id}                                       Update an agent | Needs `can_manage`. `outside_actions: "allow"` is accepted only from a signed-in person: an API token or an AI client gets 403.
DELETE /agent/{id}                                       Delete an agent | Owner only. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /agent/{id}/draft/head                            Get the revisions of an agent
DELETE /agent/{id}/draft                                 Discard the unpublished changes of an agent | Needs `can_manage`.
GET    /agent/{id}/document                              Get an agent as a document | Needs `can_manage`.
PATCH  /agent/{id}/document                              Change part of an agent document | Needs `can_manage`. A part the caller may not change is `refused` in `parts` and the rest goes on. Lending accounts to it (a binding of `kind: "connections"`) takes a person: for an API token it is the problem `binding_needs_person`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets that part back as `refused`, with the code `agent_part_needs_person`.
GET    /agent/{id}/part                                  List the parts of an agent | Needs view access.
POST   /agent/{id}/part                                  Add a part to an agent | Needs `can_manage` and view access to the thing. `owned` needs the caller to own both. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
PATCH  /agent/{id}/part/{key}                            Make a part owned or linked | Needs the caller to own the agent and the part. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /agent/{id}/part/{key}                            Take a part out of an agent | Needs `can_manage`. The thing itself stays, unless `delete=true`, which only the agent’s owner may send and only for an owned part. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /agent/{id}/page                                  List the pages of an agent | Needs view access. `start` holds the first steps nobody has done yet, whole on every page of the list; it is empty while the agent is not on, and leaves out a step the caller cannot do or that could not be read.
POST   /agent/{id}/page/{key}/action                     Press the main button of an agent page | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_use`.
GET    /agent/{id}/share                                 List agent shares | Needs owner or `edit` access.
POST   /agent/{id}/share                                 Share an agent | Needs `edit` access and `agent:share`.
DELETE /agent/{id}/share/{aclId}                         Revoke an agent share | Needs `edit` access and `agent:share`.
POST   /agent/{id}/transfer                              Hand an agent to somebody else | Owner only. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /agent/{id}/pause                                 Pause an agent | Needs `can_manage`.
POST   /agent/{id}/resume                                Turn an agent on | Needs `can_manage`. An agent that was never published is published first: that takes a signed-in person, `can_publish`, the same checks, and `expected_draft_revision` (409 `agent_draft_conflict` when the draft has changed). An API token publishes with `POST /agent/{id}/publish` instead.
POST   /agent/{id}/validate                              Check an agent | Needs `can_manage`.
GET    /agent/{id}/test                                  Get the last try of an agent | Needs `can_manage`.
POST   /agent/{id}/test                                  Try an agent | Needs `can_manage`.
POST   /agent/{id}/publish                               Publish an agent | Needs `can_publish`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`, or that part back as `refused` with the same code.
GET    /agent/{id}/revision                              List the versions of an agent | Needs `can_manage`.
GET    /agent/{id}/setup                                 List what is left to set an agent up | Needs view access. Somebody who only uses the agent gets the accounts of their own they may add.
PUT    /agent/{id}/account/{key}                         Choose the account an agent uses | Needs `can_manage` and use access to the account. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 409 `agent_part_needs_person`.
GET    /agent/{id}/settings                              Get the settings of an agent | Needs `can_manage`.
PUT    /agent/{id}/settings                              Change the settings of an agent | Needs `can_edit_settings`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
PATCH  /agent/{id}/settings                              Change some settings of an agent | Needs `can_edit_settings`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /agent/{id}/activity                              List what an agent did | Needs view access.
GET    /agent/{id}/needs-you                             List what an agent needs a person for | Needs view access.
GET    /agent/{id}/needs-you/group                       List the groups of what an agent needs a person for | Needs view access.
POST   /agent/{id}/needs-you/group/{key}/approve         Approve a whole group | An API token may call it, but payments, and approvals that need the person to confirm it is them, are never approved in a group: they come back in `skipped`.
PATCH  /agent/{id}/needs-you/{nid}                       Dismiss a row | Needs `can_manage`.
GET    /agent/{id}/budget                                Get the budget of an agent | Needs `can_manage`.
PUT    /agent/{id}/budget                                Change the budget of an agent | Needs `can_manage`. A limit may be set or lowered by anyone who can manage the agent; raising or removing one (null) needs a signed-in person.
GET    /agent/{id}/brain                                 Get whether an agent can be asked now | Needs view access.
PATCH  /agent/{id}/brain                                 Change how an agent chats and learns | Needs `can_manage`.
POST   /agent/{id}/chat/token                            Get a token for the chat socket | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_use`.
GET    /agent/{id}/chat                                  List chats with an agent | Needs `can_use`. The caller’s own chats, or the ones shared with them.
GET    /agent/{id}/chat/{chatId}                         Get one chat | Anybody who can open the chat.
PATCH  /agent/{id}/chat/{chatId}                         Rename a chat | Only the person who started it.
DELETE /agent/{id}/chat/{chatId}                         Delete a chat | Only the person who started it, and for good.
GET    /agent/{id}/chat/{chatId}/share                   List who a chat is shared with | Only the person who started it.
POST   /agent/{id}/chat/{chatId}/share                   Share a chat | Needs a person signed in to the Elaichi app. An API token gets 403. Only the person who started it.
DELETE /agent/{id}/chat/{chatId}/share/{aclId}           Stop sharing a chat with somebody | Only the person who started it.
GET    /agent/{id}/chat/{chatId}/work                    List the work a chat started | Anybody who can open the chat.
GET    /agent/{id}/chat/{chatId}/work/{runId}            Get the steps of one piece of work | Anybody who can open the chat. Each step says how many rows it changed; `ai_micros` is null without edit access or `billing:view`, and when a price is not known.
POST   /agent/{id}/ask                                   Ask an agent a question | Needs `can_use`. An answer uses the smaller of the caller’s access and the agent owner’s.
GET    /agent/{id}/memory                                Get what an agent remembers, in counts | Needs `can_use`.
GET    /agent/{id}/memory/notebook                       Get the notebook of an agent | Needs `can_use`.
PUT    /agent/{id}/memory/notebook/{key}                 Write a notebook section | Needs `can_manage`.
DELETE /agent/{id}/memory/notebook/{key}                 Delete a notebook section | Needs `can_manage`.
GET    /agent/{id}/memory/notebook/{key}/revision        List the versions of a notebook section | Needs `can_manage`.
GET    /agent/{id}/memory/lesson                         List the lessons of an agent | Needs `can_use`.
POST   /agent/{id}/memory/lesson                         Add a lesson | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_manage`.
PATCH  /agent/{id}/memory/lesson/{lid}                   Change or retire a lesson | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_manage`.
GET    /agent/{id}/memory/suggestion                     List what an agent suggests to learn | Needs `can_manage`.
POST   /agent/{id}/memory/suggestion/{sid}/answer        Accept or turn down a suggestion | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_manage`.
GET    /agent/{id}/memory/page                           List the pages an agent wrote | Needs `can_use`.
GET    /agent/{id}/memory/page/{pageId}                  Get one page | Needs `can_use`.
GET    /agent/{id}/memory/page/{pageId}/fact             List the facts of a page | Needs `can_use`.
POST   /agent/{id}/memory/page/{pageId}/fact/{factId}/correct  Correct a fact | Needs `can_manage`.
POST   /agent/{id}/memory/page/{pageId}/fact/{factId}/forget  Forget a fact | Needs `can_manage`.
POST   /agent/{id}/memory/page/{pageId}/fact/{factId}/restore  Bring a fact back | Needs `can_manage`.
GET    /agent/{id}/memory/search                         Search the facts of an agent | Needs `can_use`.
POST   /agent/{id}/memory/tell                           Tell an agent something to remember | Needs `can_use`.
GET    /agent/{id}/memory/event                          List what an agent learned lately | Needs `can_use`.
GET    /agent/{id}/memory/missed                         List what an agent looked for and did not find | Needs `can_manage`.
GET    /agent/{id}/memory/learning                       Get how learning is going | Needs `can_use`.
GET    /agent/{id}/memory/learning/run                   List the learning runs of an agent | Needs `can_manage`.
POST   /agent/{id}/memory/learning/run                   Learn now | Needs `can_manage`.
GET    /agent/{id}/memory/erase                          List what was erased | Needs `can_manage`.
POST   /agent/{id}/memory/erase                          Erase what came from one source | Needs `can_manage`. Anybody may erase their own words. Sending `confirm` takes a signed-in person: an API token gets 403, and may ask for the preview.
GET    /agent/{id}/memory/table                          List the tables that are held back | Needs `can_manage`.
POST   /agent/{id}/memory/table/{collectionId}/release   Use a held table again | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_manage`.
GET    /agent/{id}/goal                                  List the goals of an agent | Needs view access.
POST   /agent/{id}/goal                                  Give an agent a goal | Needs `can_manage`. Only a signed-in person may send `start_without_asking: true`, or take the AI limit off with `limits.ai_micros: null`: an API token gets 403 `goal_person_only`.
GET    /agent/{id}/goal/{gid}                            Get a goal | Needs view access. The plan and the work are only for who may change the agent.
PATCH  /agent/{id}/goal/{gid}                            Change a goal or its limits | Needs `can_manage`. Only a signed-in person may raise or remove a limit.
POST   /agent/{id}/goal/{gid}/approve                    Say yes to the plan of a goal | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_manage`.
POST   /agent/{id}/goal/{gid}/stop                       Stop a goal | Needs `can_manage`.
POST   /agent/{id}/goal/{gid}/resume                     Let a paused or stuck goal go on | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_manage`.
GET    /agent/{id}/goal/{gid}/turn                       List what a goal did | Needs `can_manage`.
POST   /agent/{id}/goal/{gid}/work/{wid}/answer          Answer what a goal asks | Needs a person signed in to the Elaichi app. An API token gets 403. Needs `can_manage`.
```
<!-- /endpoints -->


## Workflows

<!-- endpoints:Workflows -->
```
GET    /automation                                       List workflows
POST   /automation                                       Create a workflow | Requires `automation:create`.
GET    /automation/examples                              Suggested workflows for the caller
POST   /automation/validate                              Validate a definition before creating a workflow | Requires `automation:create`.
GET    /automation/{id}                                  Get a workflow
PATCH  /automation/{id}                                  Update a workflow's name, description or enabled switch
DELETE /automation/{id}                                  Delete a workflow | Owner only. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
PUT    /automation/{id}/draft                            Save a workflow draft
POST   /automation/{id}/draft/discard                    Throw the draft away and go back to the live version | Needs edit access.
GET    /automation/{id}/draft/head                       The draft's current revision
POST   /automation/{id}/validate                         Validate this workflow's draft (or a candidate definition)
POST   /automation/{id}/publish                          Publish the workflow's current draft | Requires edit access plus `automation:create`/`automation:manage`, and, for a draft that writes or deletes or has a webhook or Slack trigger, `automation:publish` or `automation:manage`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /automation/{id}/version                          List a workflow’s published versions
GET    /automation/{id}/version/{vid}                    Get one published version, including its full definition
POST   /automation/{id}/version/{vid}/republish          Re-publish an older version as the new latest version | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /automation/{id}/enable                           Enable a workflow
POST   /automation/{id}/disable                          Disable a workflow
POST   /automation/{id}/transfer                         Transfer ownership of a workflow | Owner only.
GET    /automation/{id}/share                            List a workflow’s shares
POST   /automation/{id}/share                            Share a workflow
DELETE /automation/{id}/share/{aclId}                    Revoke a workflow share
GET    /automation/{id}/run                              List a workflow’s runs
POST   /automation/{id}/run                              Run a workflow manually | An API token limited to chosen items gets 403 api_token_limited for a workflow its limit does not name. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /automation/{id}/dry-run                          Dry-run a workflow
GET    /automation/{id}/run/{runId}                      Get one run | An API token limited to chosen items reads only runs of a workflow its limit names (403 api_token_limited otherwise), and only runs its maker started (404 otherwise).
GET    /automation/{id}/run/{runId}/step                 List a run’s steps
GET    /automation/{id}/run/{runId}/progress             Where a run is, step by step | Needs can_use on the workflow, like the run itself; 404 for an unknown run.
GET    /automation/{id}/run/{runId}/step/{seq}           Get one run step, with its full output
POST   /automation/{id}/run/{runId}/retry                Retry a failed run | For a run of an agent: 409 already_sent when a step that would run again may already have sent (details.can_confirm says whether send_again may allow it), and 409 already_retried when the run was retried before (details.run_id is the newer run).
POST   /automation/{id}/run/{runId}/cancel               Cancel an active run
GET    /automation/{id}/state                            List a workflow’s persisted state entries
GET    /automation/{id}/webhook                          List a workflow’s webhook endpoints | Requires manage access.
POST   /automation/{id}/webhook/{triggerKey}/reveal      Reveal a webhook secret once
POST   /automation/{id}/webhook/{triggerKey}/rotate      Rotate a webhook secret
PUT    /automation/{id}/webhook/{triggerKey}/secret      Set an hmac webhook secret
GET    /automation/{id}/webhook/{triggerKey}/sample      List captured webhook samples
GET    /automation/{id}/webhook/{triggerKey}/sample/{sampleId}  Get one captured webhook sample, with its payload
DELETE /automation/{id}/webhook/{triggerKey}/sample/{sampleId}  Delete one captured webhook sample
GET    /automation/{id}/approval                         List one workflow’s approvals
GET    /automation-approval                              List approvals across workflows | `scope=assigned` is approvals the caller can resolve; `scope=visible` adds approvals on workflows the caller can see.
POST   /automation-approval/resolve-batch                Approve or reject up to 50 pending approvals at once | Each is answered on its own with the same checks as the single resolve, so one refusal never undoes another: every id gets a result, either `ok` with the settled approval or the error the single resolve would have given (`not_found`, `not_an_approver`, `approval_already_voted`, `approval_self_approval_forbidden`, `approval_not_pending`, `approval_expired`). Payments and approvals that require step-up are never answered in bulk: they are refused per item with `approval_bulk_excluded` (rows carry `can_bulk_resolve`). 403 `approval_human_only` for an AI surface.
GET    /automation-approval/{id}/next                    The next approval waiting on you after this one
GET    /automation-approval/{id}                         Get one approval
GET    /automation-approval/{id}/approver                List who can resolve an approval
POST   /automation-approval/{id}/resolve                 Approve or reject a pending approval | Step-up (428 `step_up_required`) when the approval requires it for a signed-in person. A payment, and an approval with `step_up_required`, is answered only by a person signed in to the Elaichi app: an API token gets 403 `approval_console_only`. 409 `approval_not_pending`, 403 `not_an_approver`, 403 `approval_self_approval_forbidden`, 403 `approval_human_only` (an AI surface), 403 `run_access_lost` (the run was stopped, because its workflow may not read the account that started it any more), 409 `approval_expired` (the deadline passed before the answer landed; the row is now `expired`), 409 `approval_changed` (the words moved on since `inputs_version`: read it again).
GET    /automation/{id}/session                          List the runbook sessions of a workflow
GET    /automation/{id}/session/{sessionId}              Get one runbook session
GET    /automation/{id}/session/{sessionId}/run          List the runs of a session
POST   /automation/{id}/session/{sessionId}/run          Start another run in a session | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /automation/{id}/session/{sessionId}/participant  List the people who started runs in a session
GET    /automation/{id}/session/{sessionId}/artifact     List the collection rows a session produced
GET    /automation/{id}/session/{sessionId}/message      Preview the agent transcript of a session
POST   /automation/{id}/session/{sessionId}/close        Close a session
GET    /automation/{id}/usage                            A workflow’s usage against its limits | Requires use access to the workflow.
GET    /automation-approval/{id}/vote                    List the votes on an approval
GET    /automation/{id}/run/{runId}/step/{seq}/transcript  Read an agent step transcript | Requires use access.
GET    /automation/models                                List the AI models an agent step can use | Requires `automation:create` or `automation:manage`.
GET    /automation-slack/workspace                       List Slack workspaces a trigger can use | Requires `automation:create`.
GET    /automation-slack/channel                         List Slack channels the app is in | Requires `automation:create`.
GET    /automation/{id}/config                           Get a workflow config | Needs view access. Values are returned only to a caller who may edit them.
PUT    /automation/{id}/config                           Update a workflow config (compare-and-swap) | Needs can_edit_config. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /automation/{id}/options                          List the options for an input or config field | target.kind input needs can_use, config needs can_manage, step_model (the AI models an agent step can use: value is the model ref) needs can_manage, version draft needs can_manage.
GET    /automation/{id}/run/{runId}/warning              List the warnings of a run | Needs can_use.
GET    /automation/{id}/listen                           List the accounts a workflow listens to, and how it is going
```
<!-- /endpoints -->


## Collections

<!-- endpoints:Collections -->
```
GET    /collection/{id}/rows/{rowId}/history             List the versions of a row
GET    /collection/{id}/rows/{rowId}/history/{version}   Get one version of a row
POST   /collection/{id}/rows/{rowId}/restore             Restore a row to an earlier version | 409 row_version_conflict (with current_version) when expected_version is stale, 409 unique_key_conflict, 403 row_scope_violation, 404 version_not_found. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/retention                        Read what a table keeps | Needs edit access and collection:manage (404 not_found without access, 403 forbidden without the permission).
GET    /collection/{id}/table/{tableKey}/retention       Read what a table keeps (one table) | Needs edit access and collection:manage (404 not_found without access, 403 forbidden without the permission).
GET    /collection                                       List collections
POST   /collection                                       Create a collection | Requires collection:create.
GET    /collection/{id}                                  Get a collection
PATCH  /collection/{id}                                  Update a collection name or description
DELETE /collection/{id}                                  Delete a collection | Owner only.
POST   /collection/{id}/schema                           Change a collection schema | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/transfer                         Transfer ownership of a collection | Owner only.
GET    /collection/{id}/share                            List a collection shares
POST   /collection/{id}/share                            Share a collection
DELETE /collection/{id}/share/{aclId}                    Revoke a collection share | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/references                       List workflows and dashboards that reference a collection | Requires can_manage.
POST   /collection/{id}/rows/query                       Query collection rows
POST   /collection/{id}/rows/{rowId}/lock                Lock a row: nobody and nothing can change or delete it | Needs edit access and collection:create or collection:manage. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/{rowId}/unlock              Unlock a row | Needs edit access and collection:unlock. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/{rowId}/void                Mark a row as void instead of deleting it | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/{rowId}/unvoid              Count a void row again | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/{rowId}/erase               Erase a row for good, with its history, notes and files | Needs a person signed in to the Elaichi app. An API token gets 403. Needs edit access and collection:erase.
GET    /collection/{id}/lock-history                     List changes to the lock settings of the main table, newest first
GET    /collection/{id}/field-group                      List the field groups of the main table that you manage or are in
GET    /collection/{id}/field-group/{groupId}/member     List who is in a field group
GET    /collection/{id}/field-group/{groupId}/change     List what changed about a field group, newest first
GET    /collection/{id}/row-access                       Read who sees which rows of the main table
GET    /collection/{id}/row-access/change                List what changed about the row rules, newest first
GET    /collection/{id}/rows/{rowId}/timeline            List what happened to a row: its notes, its changes and what a workflow or agent did, newest first
POST   /collection/{id}/rows/{rowId}/note                Write a note on a row. Refused with mention_cannot_see when it names somebody who cannot open the row | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/{rowId}/suggestion/{suggestionId}/answer  Accept or turn down a value a workflow suggested for a row | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
PATCH  /collection/{id}/rows/{rowId}/note/{noteId}       Change your own note | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /collection/{id}/rows/{rowId}/note/{noteId}       Delete your own note, or any note with edit access to the collection | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/rows/{rowId}/follower            List who follows a row
POST   /collection/{id}/rows/{rowId}/follower            Follow a row yourself
DELETE /collection/{id}/rows/{rowId}/follower/{userId}   Stop following a row. Your own only: me or your user id | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/rows/{rowId}/file/{fileId}       Download a file that a row holds
GET    /collection/search                                Search the rows of every collection the caller can open
GET    /collection/{id}/rows/{rowId}/related             List the link fields that point at a row, with how many rows use each
POST   /collection/{id}/rows/{rowId}/related/query       Query the rows that link to a row through one field
GET    /collection/{id}/rows/{rowId}/links/{field}       List the rows one many-link field of a row points at
GET    /collection/{id}/rows/{rowId}                     Get one row
PATCH  /collection/{id}/rows/{rowId}                     Patch one row | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /collection/{id}/rows/{rowId}                     Delete one row | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows                             Insert rows | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/upsert                      Upsert rows by the declared unique key | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/write-many                  Change rows of several tables of one collection, all or nothing | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/delete                      Delete rows by id, or one page of the rows a selector matches | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/rows/update                      Update rows in bulk: a value per row, or set/set_expr over a selector | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/aggregate                        Summarize collection rows
GET    /collection/{id}/table                            List the tables in a collection | Access is the collection’s.
POST   /collection/{id}/table                            Add a table to a collection | Needs can_manage on the collection. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/table/{tableKey}                 Get one table
PATCH  /collection/{id}/table/{tableKey}                 Rename a table or change its description | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /collection/{id}/table/{tableKey}                 Delete a table and its rows | Collection owner only. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/schema          Change a table schema | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/table/{tableKey}/schema/change   Get the schema change of a big table | Needs the manage right.
POST   /collection/{id}/table/{tableKey}/schema/change/cancel  Stop the schema change of a big table | Needs the manage right. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/query      Query collection rows (one table)
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/lock  Lock a row: nobody and nothing can change or delete it (one table) | Needs edit access and collection:create or collection:manage. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/unlock  Unlock a row (one table) | Needs edit access and collection:unlock. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/void  Mark a row as void instead of deleting it (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/unvoid  Count a void row again (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/erase  Erase a row for good, with its history, notes and files (one table) | Needs a person signed in to the Elaichi app. An API token gets 403. Needs edit access and collection:erase.
GET    /collection/{id}/table/{tableKey}/lock-history    List changes to the lock settings of the main table, newest first (one table)
GET    /collection/{id}/table/{tableKey}/field-group     List the field groups of the main table that you manage or are in (one table)
GET    /collection/{id}/table/{tableKey}/field-group/{groupId}/member  List who is in a field group (one table)
GET    /collection/{id}/table/{tableKey}/field-group/{groupId}/change  List what changed about a field group, newest first (one table)
GET    /collection/{id}/table/{tableKey}/row-access      Read who sees which rows of the main table (one table)
GET    /collection/{id}/table/{tableKey}/row-access/change  List what changed about the row rules, newest first (one table)
GET    /collection/{id}/table/{tableKey}/rows/{rowId}/timeline  List what happened to a row: its notes, its changes and what a workflow or agent did, newest first (one table)
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/note  Write a note on a row. Refused with mention_cannot_see when it names somebody who cannot open the row (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/suggestion/{suggestionId}/answer  Accept or turn down a value a workflow suggested for a row (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
PATCH  /collection/{id}/table/{tableKey}/rows/{rowId}/note/{noteId}  Change your own note (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /collection/{id}/table/{tableKey}/rows/{rowId}/note/{noteId}  Delete your own note, or any note with edit access to the collection (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/table/{tableKey}/rows/{rowId}/follower  List who follows a row (one table)
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/follower  Follow a row yourself (one table)
DELETE /collection/{id}/table/{tableKey}/rows/{rowId}/follower/{userId}  Stop following a row. Your own only: me or your user id (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/table/{tableKey}/rows/{rowId}/file/{fileId}  Download a file that a row holds (one table)
GET    /collection/{id}/table/{tableKey}/rows/{rowId}/related  List the link fields that point at a row, with how many rows use each (one table)
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/related/query  Query the rows that link to a row through one field (one table)
GET    /collection/{id}/table/{tableKey}/rows/{rowId}/links/{field}  List the rows one many-link field of a row points at (one table)
GET    /collection/{id}/table/{tableKey}/rows/{rowId}    Get one row (one table)
PATCH  /collection/{id}/table/{tableKey}/rows/{rowId}    Patch one row (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /collection/{id}/table/{tableKey}/rows/{rowId}    Delete one row (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows            Insert rows (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/upsert     Upsert rows by the declared unique key (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/delete     Delete rows by id, or one page of the rows a selector matches (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/rows/update     Update rows in bulk: a value per row, or set/set_expr over a selector (one table) | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/aggregate       Summarize collection rows (one table)
GET    /collection/{id}/table/{tableKey}/rows/{rowId}/history  List the versions of a row (one table)
GET    /collection/{id}/table/{tableKey}/rows/{rowId}/history/{version}  Get one version of a row (one table)
POST   /collection/{id}/table/{tableKey}/rows/{rowId}/restore  Restore a row to an earlier version (one table) | 409 row_version_conflict (with current_version) when expected_version is stale, 409 unique_key_conflict, 403 row_scope_violation, 404 version_not_found. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/source                           The systems a table keeps in step with
POST   /collection/{id}/source                           Keep a table in step with another system | A source that writes back, or removes records here when they leave the other system, is saved only by a person signed in to the Elaichi app: an API token gets 403 `session_required`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/source/preview                   Read one page and show what five records would become | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/source/{sourceId}                One source
PATCH  /collection/{id}/source/{sourceId}                Change, pause or resume a source | A source that writes back, or removes records here when they leave the other system, is saved only by a person signed in to the Elaichi app: an API token gets 403 `session_required`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /collection/{id}/source/{sourceId}                Remove a source; the records stay | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/source/{sourceId}/run            Read now | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/source/{sourceId}/cancel         Stop the read that is going on | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/source/{sourceId}/problem        Records that could not be written
GET    /collection/{id}/rows/{rowId}/source              Where one record comes from, and which fields can be changed here
GET    /collection/{id}/table/{tableKey}/source          The systems a table keeps in step with
POST   /collection/{id}/table/{tableKey}/source          Keep a table in step with another system | A source that writes back, or removes records here when they leave the other system, is saved only by a person signed in to the Elaichi app: an API token gets 403 `session_required`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/source/preview  Read one page and show what five records would become | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/table/{tableKey}/source/{sourceId}  One source
PATCH  /collection/{id}/table/{tableKey}/source/{sourceId}  Change, pause or resume a source | A source that writes back, or removes records here when they leave the other system, is saved only by a person signed in to the Elaichi app: an API token gets 403 `session_required`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /collection/{id}/table/{tableKey}/source/{sourceId}  Remove a source; the records stay | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/source/{sourceId}/run  Read now | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /collection/{id}/table/{tableKey}/source/{sourceId}/cancel  Stop the read that is going on | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /collection/{id}/table/{tableKey}/source/{sourceId}/problem  Records that could not be written
GET    /collection/{id}/table/{tableKey}/rows/{rowId}/source  Where one record comes from, and which fields can be changed here
```
<!-- /endpoints -->


## Dashboards

<!-- endpoints:Dashboards -->
```
GET    /dashboard/{id}/public-link                       List a dashboard public links
POST   /dashboard/{id}/public-link                       Publish a dashboard snapshot link | Requires dashboard:publish and the org setting. 403 public_links_disabled, 400 validation_error for rows_editable without forms_enabled, 409 public_link_no_forms / public_link_no_editable_forms / public_link_consent_stale / public_link_limit / public_filter_variants_too_many / public_filter_variants_too_slow, 413 public_snapshot_too_large.
POST   /dashboard/{id}/public-link/preview               Preview what a public link would expose
PATCH  /dashboard/{id}/public-link/{linkId}              Change how a public link updates, its live tables, and what visitors may do on it | Turning forms or row edits ON is publishing again: it needs `dashboard:publish`, the org setting and `consent` (required, and allowed only then); it captures as the caller, who becomes the person the link runs as, and brings a suspended link back. Turning them OFF needs only can_manage: the organization row, which accepts writes, changes first, then the page; 502 public_link_update_failed when the page step fails, and a retry repairs it. Changing refresh or switching live_tables on requires dashboard:publish and the org setting, and that you are the link's current publisher (`can_change_refresh` / `can_enable_live_tables`); 403 public_link_not_publisher otherwise (refresh the link first to take it over). Switching live_tables off needs only can_manage.
DELETE /dashboard/{id}/public-link/{linkId}              Revoke a public link
POST   /dashboard/{id}/public-link/{linkId}/refresh      Re-capture a public link snapshot as you | Body `{}` refreshes the data only, keeping what the current publisher agreed to: needs `can_refresh_now` (a live link whose current publisher is you), changes nothing about who publishes, and never turns a link on or changes `live_tables` or the form switches (so `live_tables` needs a consent; 400 otherwise). 403 public_link_not_publisher, 409 public_link_expired / public_link_not_active / public_link_dashboard_changed (review it and use Update now) / public_link_switched (forms or row edits were switched while it ran; try again).
POST   /dashboard/{id}/public-link/{linkId}/extend       Extend a public link
POST   /dashboard/{id}/public-link/{linkId}/pause        Pause a public link
POST   /dashboard/{id}/public-link/{linkId}/resume       Resume a public link
POST   /dashboard/{id}/public-link/{linkId}/url          Reveal a public link URL
GET    /public/dashboard/{token}                         View a public dashboard snapshot | No session; the token is the credential.
GET    /public/dashboard/{token}/widget/{key}/data       Read one live page of a public table | No session; the token is the credential.
POST   /public/dashboard/{token}/widget/{key}/export     Export a live public table | No session; the token is the credential. The same gates and 404s as the data route, plus 403 export_not_allowed unless the author set viewer_controls.export.
GET    /public/dashboard/{token}/widget/{key}/row        List the rows a public form lets visitors edit | No session; the token is the credential.
POST   /public/dashboard/{token}/widget/{key}/row        Add a row through a public form | No session; the token is the credential.
GET    /public/dashboard/{token}/widget/{key}/row/{rowId}  Read one row for a public form to prefill | No session; the token is the credential.
PATCH  /public/dashboard/{token}/widget/{key}/row/{rowId}  Save an edit of one row through a public form | No session; the token is the credential.
GET    /public/dashboard/{token}/filter/{key}/options    List a live public filter's options | No session; the token is the credential.
GET    /dashboard                                        List dashboards
POST   /dashboard                                        Create a dashboard | Requires `dashboard:create`. A `definition` is validated like a save, including read access to every source it names: 400 with `issues` otherwise.
POST   /dashboard/validate                               Validate a dashboard definition | Requires `dashboard:create`.
POST   /dashboard/preview-widget                         Preview a widget without saving it | Requires `dashboard:create`.
POST   /dashboard/import-pins                            Import legacy chat pins as snapshot widgets | Requires `dashboard:create`.
GET    /dashboard/{id}                                   Get a dashboard
PATCH  /dashboard/{id}                                   Rename or redescribe a dashboard | Requires edit access plus `dashboard:create` or `dashboard:manage`.
DELETE /dashboard/{id}                                   Delete a dashboard | Owner only.
PUT    /dashboard/{id}/definition                        Save a dashboard definition (compare-and-swap) | Requires edit access.
GET    /dashboard/{id}/draft/head                        Poll whether the draft moved | Requires edit access: draft state is a manager’s business, so a viewer gets 403 rather than "no draft".
PUT    /dashboard/{id}/draft                             Save the dashboard draft (compare-and-swap) | Requires edit access.
POST   /dashboard/{id}/draft/publish                     Publish the draft | Requires edit access. Makes the draft the live dashboard, re-validating it (and the caller’s read access to each source) as it goes live.
POST   /dashboard/{id}/draft/discard                     Throw the draft away | Requires edit access.
POST   /dashboard/{id}/transfer                          Transfer dashboard ownership | Owner only.
GET    /dashboard/{id}/share                             List a dashboard’s shares
POST   /dashboard/{id}/share                             Share a dashboard
DELETE /dashboard/{id}/share/{aclId}                     Revoke a dashboard share
GET    /dashboard/{id}/widget/{key}/data                 Get a widget’s data
POST   /dashboard/{id}/widget/{key}/refresh              Force-refresh a widget’s data
GET    /dashboard/{id}/page/{pageKey}/data               Get every widget on one page
POST   /dashboard/{id}/widgets/from-canvas               Copy a canvas widget into a dashboard as a snapshot | Requires edit access on the dashboard and `view` on the conversation.
GET    /dashboard/{id}/block/{key}                       Read a full-page block’s frame | `add_fields` and `import_fields` are what a new row and a file may fill, sent only when `can_add` and `can_import` are true. `can_import_from_app` says that the caller may also set up a source for this table (`POST /collection/{id}/source`), and `import_table` names the table. A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/head                  Poll a block for changes | A public dashboard link cannot call it (401).
POST   /dashboard/{id}/block/{key}/row/query             Page through a block’s rows | A public dashboard link cannot call it (401).
POST   /dashboard/{id}/block/{key}/group/query           Page through a block’s groups | A public dashboard link cannot call it (401).
POST   /dashboard/{id}/block/{key}/span/query            Read the rows of a calendar range | A public dashboard link cannot call it (401).
POST   /dashboard/{id}/block/{key}/tree/query            Read a chart layout a branch at a time | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/option                Search the choices of one field | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/step                  Read the steps of a sequence block | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}           Open one row in its block | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}/message   Read a conversation, newest page first | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}/saved-reply  Search the saved replies of an inbox | The texts an answer can start from, with this conversation’s own values already in them. A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}/press/{requestId}  Ask how your own press is getting on | For the person who pressed only. `waiting` means somebody has to approve it first; `reason` is set when the workflow stopped with words written for people. A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}/history   Read a row’s history | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}/line      Page the rows of a `lines` or `related` section | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}/part      Page the parts of a document | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}/source    Page the sources of a document | A public dashboard link cannot call it (401).
GET    /dashboard/{id}/block/{key}/row/{rowId}/file/{fileId}  Get a link to a file a row shows | Needs both the row and the file to be readable by the viewer. A public dashboard link cannot call it (401).
POST   /dashboard/{id}/block/{key}/row/{rowId}/writing   Say you are writing an answer | Needs a person signed in to the Elaichi app. An API token gets 403.
POST   /dashboard/{id}/block/{key}/write                 Change rows or run an action from a block | Needs a person signed in to the Elaichi app. An API token gets 403.
POST   /dashboard/{id}/block/{key}/export                Export a block’s rows | Needs a person signed in to the Elaichi app. An API token gets 403.
GET    /dashboard/{id}/page/{pageKey}/row/{rowId}        Read the header and tabs of a page about one row | A public dashboard link cannot call it (401).
POST   /dashboard/{id}/filter/{filterKey}/options        List the options behind a dashboard filter | Needs view access.
POST   /dashboard/{id}/widget/{key}/options              List the options behind a form field or action input | Needs a person signed in to the Elaichi app. An API token gets 403. Needs view access and that the widget interaction is present for the caller. 403 form_not_allowed or action_not_allowed otherwise.
POST   /dashboard/{id}/widget/{key}/submit               Submit a dashboard form widget | Needs a person signed in to the Elaichi app. An API token gets 403. Needs view access and use on the form collection. Errors: 403 form_not_allowed, 400 form_invalid with issues, 403 or 409 row_scope_violation, 403 field_protected, 409 row_limit_reached, 409 idempotency_key_reused, 409 form_row_exists (a single-row edit form whose row already exists), 413 form_too_large.
GET    /dashboard/{id}/widget/{key}/row                  List the rows a dashboard form can edit | Needs a person signed in to the Elaichi app. An API token gets 403. Needs view access on the dashboard and use on the form collection (403 form_not_allowed). Read in the caller's own row scope. pick: q searches the row_label_field column only, sorted by it, cursor-paged (409 form_row_label_invalid when that field was since protected or re-typed). single: the one oldest row.
GET    /dashboard/{id}/widget/{key}/row/{rowId}          Read one row for a dashboard form to prefill | Needs a person signed in to the Elaichi app. An API token gets 403. A row outside the table or the caller's row scope is 404. Same access as the list.
PATCH  /dashboard/{id}/widget/{key}/row/{rowId}          Save an edit of one row through a dashboard form | Needs a person signed in to the Elaichi app. An API token gets 403. Writes as the caller, in their own row scope. Errors: 400 validation_error, 400 form_invalid with issues, 403 form_not_allowed, 403 field_protected, 404 not_found, 409 row_version_conflict with current_version, 409 idempotency_key_reused, 409 form_row_moved, 409 form_row_label_invalid (the picker's label field was since protected or re-typed), 413 form_too_large.
POST   /dashboard/{id}/widget/{key}/invoke               Run the workflow behind a dashboard action widget | Needs a person signed in to the Elaichi app. An API token gets 403. Needs view access and can_run on the action workflow. Errors: 403 action_not_allowed (also when the workflow is invisible), 409 action_trigger_missing, 409 action_in_flight, 429 action_cooldown with retry_after_seconds, 400 run_input_invalid, and the run-start 409s unchanged.
GET    /dashboard/{id}/widget/{key}/invoke/{request_id}  Read the status of your own dashboard action press | Needs a person signed in to the Elaichi app. An API token gets 403. The run started by the caller's own press, found by the request_id it was sent with. Every miss (another person's press, an unknown request_id, a widget or row action that is gone) is one 404 not_found.
POST   /dashboard/{id}/widget/{key}/export               Export a table widget | Needs a person signed in to the Elaichi app. An API token gets 403. Needs view access and table_controls.can_export. Errors before streaming: 403 export_not_allowed, 400 viewer_control_invalid, 400 filter_invalid, 503 export_unavailable (limiter unbound).
```
<!-- /endpoints -->


## Knowledge

<!-- endpoints:Knowledge -->
```
GET    /knowledge                                      List knowledge bases | Knowledge bases the caller can see.
POST   /knowledge                                      Create a knowledge base | Requires `knowledge:create`.
POST   /knowledge/search                               Search across knowledge bases | Searches the org store and, when the caller has one in scope, their own personal wiki, at most two stores in parallel; hits are interleaved by rank, org first, each labelled with `scope`.
GET    /knowledge/outline                              List the pages of every readable wiki | Every wiki page the caller can read: the org's wikis shared with them, then their own personal wiki. 409 `wiki_unavailable` while the org's wikis are off; 404 for a `knowledge_base_id` the caller cannot see.
GET    /knowledge/claim                                Find the wiki claims a correction can fix
GET    /knowledge/{id}                                 Get a knowledge base | Adds coverage (searches in the last 7 days and how many found nothing), the bounded review queue and Ask Elaichi capability fields for a caller who can manage the base.
PATCH  /knowledge/{id}                                 Rename, redescribe or configure a knowledge base | Requires can_manage; `wiki` alone requires the wiki's manager (a personal wiki's owner).
DELETE /knowledge/{id}                                 Delete a knowledge base | Owner only. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /knowledge/{id}/transfer                        Transfer ownership of a knowledge base | Owner only.
GET    /knowledge/{id}/share                           List a knowledge base shares
POST   /knowledge/{id}/share                           Share a knowledge base
DELETE /knowledge/{id}/share/{aclId}                   Revoke a knowledge base share | When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /knowledge/{id}/doc                             List documents in a knowledge base
POST   /knowledge/{id}/doc                             Add a document | Requires can_use. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /knowledge/{id}/doc/{docId}                     Get a document
PUT    /knowledge/{id}/doc/{docId}                     Replace a document | Requires can_use. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
DELETE /knowledge/{id}/doc/{docId}                     Delete a document | Requires can_use. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /knowledge/{id}/doc/{docId}/trust               Mark a document trusted or untrusted | Requires can_trust_docs. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /knowledge/{id}/doc/{docId}/revision            List a wiki page's revisions
GET    /knowledge/{id}/doc/{docId}/revision/{version}  Get one revision of a wiki page
GET    /knowledge/{id}/doc/{docId}/backlink            List the wiki pages that link to a page
POST   /knowledge/{id}/doc/trust-batch                 Mark chosen documents, or all of them, reviewed | Requires can_trust_docs. An AI client or Ask Elaichi is refused, because a model must never vouch for its own writing. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /knowledge/{id}/search                          Search one knowledge base
GET    /knowledge/{id}/queries                         List recent searches against a knowledge base | Requires can_manage.
GET    /knowledge/{id}/ingest                          List a wiki's ingests
POST   /knowledge/{id}/ingest                          File a source into a wiki | Requires `use` on a shared wiki, or owning the personal wiki. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /knowledge/{id}/source                          Add a standing source to a shared wiki | A manager of a shared wiki with `automation:create`. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /knowledge/{id}/ingest/{ingestId}               Get one ingest
DELETE /knowledge/{id}/ingest/{ingestId}               Cancel a queued ingest | The filer or a manager. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /knowledge/{id}/ingest/{ingestId}/retry         Retry a failed ingest | A manager. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /knowledge/{id}/ingest/{ingestId}/revert        Undo a committed ingest | A manager. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
POST   /knowledge/{id}/correction                      Correct claims on a wiki | Requires `use` on a shared wiki, or owning the personal wiki. When a rule for agents or workflows depends on what this changes, it needs a person signed in to the Elaichi app. An API token then gets 403 `agent_part_needs_person`.
GET    /knowledge/{id}/lint-finding                    List what a wiki's weekly lint found
GET    /knowledge/{id}/references                      List workflows that reference a knowledge base | Requires can_manage.
```
<!-- /endpoints -->


## MCP control plane

<!-- endpoints:MCP control plane -->
```
GET    /mcp  Reject this method on the MCP endpoint | No credential.
POST   /mcp  Send a JSON-RPC request to the MCP server | **Authentication.** `Authorization: Bearer <MCP OAuth access token>` from `POST /oauth/token`. Session cookies and org API tokens are not accepted here. The organization is pinned on the grant at consent time, so `X-Organization-Id` is neither sent nor honored. A valid token that simply lacks a scope gets `error="insufficient_scope"` with the required `scope`, meaning re-authorize for more rather than re-authenticate. **Authorization.** Two independent gates, both of which must pass: the grant's scopes (what the user let this client do) and the user's RBAC permissions, re-read per request so a revoked role takes effect before the token expires. Refused (403 subscription_required) while the organization's plan is on hold; a non-member gets 403, not 401. On the Personal plan only the organization's primary owner may use it: anyone else gets 403 `plan_single_user`, or, for `tools/call`, an error result with the same sentence.
DELETE /mcp  Reject this method on the MCP endpoint | No credential.
```
<!-- /endpoints -->

**`POST` is the only MCP surface.** There is no stream channel and no session
to end. See the **elaichi-mcp** skill.


## MCP OAuth

<!-- endpoints:MCP OAuth -->
```
POST   /oauth/register        Register an MCP client (RFC 7591) | Public and unauthenticated by protocol — any MCP client may register itself, which is why every field is length- and count-bounded and every redirect URI is scheme-checked. Registration grants nothing on its own: a registered client can only act after a user approves it at `GET /oauth/authorize`.
GET    /oauth/authorize       Start an authorization (browser redirect) | If the user is not signed in they are sent to login first and returned to the same consent URL.
POST   /oauth/token           Exchange a code or refresh token for an access token | Public clients authenticate with PKCE alone; confidential clients MUST present their secret, by HTTP Basic or `client_secret` in the body. `grant_type=urn:workos:agent-auth:grant-type:claim` is the agent registration poll (see `POST /agent/identity`): no client authentication, the `claim_token` is the credential. `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer` (RFC 7523) trades an anonymous agent's `identity_assertion` (see `POST /agent/identity`) for an `mcp:draft` access token, with no client authentication and no refresh token: exchange again for a new one, at most once a minute (else `429 rate_limited` with `Retry-After`). The same `grant_type` also takes Cross App Access (Black plan): an identity provider's signed pass (ID-JAG, header `typ: oauth-id-jag+jwt`) in `assertion`, from a client made with `POST /sso-connection/{id}/xaa-client` (its secret by `client_secret` or HTTP Basic), for a connection whose `config.xaa_issuer` equals the pass's `iss`. Refusals: `401 invalid_client`; `invalid_grant` (issuer, signature, audience, client, time, lifetime, jti, replay, connection inactive); `invalid_target`; `invalid_scope` (wider than the pass); `access_denied` (not a member, or the plan, with `feature` and `plan`); `503 temporarily_unavailable` when the identity provider cannot be read.
POST   /oauth/revoke          Revoke a token (RFC 7009) | Accepts form-encoded or JSON and authenticates the client exactly as `POST /oauth/token` does.
POST   /agent/identity        Start agent registration (auth.md service_auth or anonymous) | Public, no credential.
POST   /agent/identity/claim  Get a new code for an agent registration
GET    /oauth/userinfo        Get user info (OIDC) | Bearer-authenticated by the same grant checks `POST /mcp` uses, so a revoked grant, a deactivated user and an expired token are all refused exactly as they are there. A token for several organizations is answered while the grant of at least one of them is live, with the scopes the live grants hold; the answer names no organization. `email` and `email_verified` are returned together, and only when the grant holds the `email` scope; a client that asked only for `openid` gets a subject and no contact detail.
POST   /oauth/userinfo        Get user info (OIDC) | Bearer-authenticated by the same grant checks `POST /mcp` uses, so a revoked grant, a deactivated user and an expired token are all refused exactly as they are there. A token for several organizations is answered while the grant of at least one of them is live, with the scopes the live grants hold; the answer names no organization. `email` and `email_verified` are returned together, and only when the grant holds the `email` scope; a client that asked only for `openid` gets a subject and no contact detail.
```
<!-- /endpoints -->

Clients register themselves. There is no client id or secret to set up by
hand. The consent screen and the **Connected apps** screen behind them are
internal.


## OAuth discovery

<!-- endpoints:OAuth discovery -->
```
GET    /.well-known/oauth-protected-resource    Get protected resource metadata (RFC 9728) | Public, unauthenticated, and readable cross-origin from any origin by design (a wildcard, deliberately uncredentialed CORS policy) — an MCP client fetches it before it holds any credential, often from a browser context.
GET    /.well-known/oauth-authorization-server  Get authorization server metadata (RFC 8414) | Public, unauthenticated and CORS-open on the same terms as the protected-resource document.
GET    /.well-known/openid-configuration        Get the OpenID Connect discovery document | Public, unauthenticated, CORS-open and cached for one hour on the same terms as the other two `.well-known` documents.
```
<!-- /endpoints -->


## Restrictions

<!-- endpoints:Restrictions -->
```
GET    /restriction                         List restrictions | Requires `restriction:view`.
POST   /restriction                         Create a restriction | Requires `restriction:manage` and the `restrictions` plan feature; a `user` target additionally requires `restriction:override`. A rule aimed at yourself is always `403`, even when nothing restricts you.
GET    /restriction/connector/{slug}/tools  List a connector’s tools for writing a restriction | Unlike `GET /connector/{slug}/tools`, this answers regardless of the caller’s own restrictions: that route returns `403` for a connector the caller is blocked from, which would leave a member unable to narrow a rule that blocks them to specific tools. Requires `restriction:manage` and `connector:view` (browsing the catalog needs the latter everywhere; this route drops only the caller’s use-side restriction).
GET    /restriction/{id}                    Get a restriction | Requires `restriction:view`.
PATCH  /restriction/{id}                    Update a restriction | Same permissions as create, including `restriction:override` for user targets.
DELETE /restriction/{id}                    Delete a restriction | Requires `restriction:manage`.
```
<!-- /endpoints -->

A rule aimed at one person also needs `restriction:override`.


## Spend controls

<!-- endpoints:Spend controls -->
```
GET    /spend/usage                           Org usage for a period | Requires `spend:view`.
GET    /organization/{id}/billing/usage       This month’s usage cost | Requires `billing:view`.
GET    /organization/{id}/billing/usage/item  This month’s usage cost per workflow or table, highest first | Requires `billing:view`.
GET    /organization/{id}/billing/budget      Get the monthly usage budget | Requires `billing:view`.
PUT    /organization/{id}/billing/budget      Set or clear the monthly usage budget | Requires `billing:manage`.
GET    /spend/usage/automation                Usage per workflow, highest first | Needs `spend:view`.
GET    /spend/limit                           List usage limits | Needs `spend:view`.
PUT    /spend/limit                           Set a usage limit | Requires `spend:manage`.
DELETE /spend/limit/{limitId}                 Remove a usage limit | Needs `spend:manage`.
GET    /spend/payment-policy                  Get the payment policy | Needs `spend:view`.
PUT    /spend/payment-policy                  Change the payment policy | Needs a person signed in to the Elaichi app. An API token gets 403. Requires `spend:manage`. Send the `revision` you read as `expected_revision`: 409 `payment_policy_conflict` when somebody changed the policy since. Needs a fresh step-up reauthentication (else `428 step_up_required`).
GET    /spend/payment-tool                    List the tools that move money | Needs `spend:view`.
POST   /spend/payment-tool                    Mark tools as moving money | Needs a person signed in to the Elaichi app. An API token gets 403. Requires `spend:manage`. Needs a fresh step-up reauthentication (else `428 step_up_required`).
POST   /spend/payment-tool/remove             Unmark tools as moving money | Needs a person signed in to the Elaichi app. An API token gets 403. Requires `spend:manage`. Needs a fresh step-up reauthentication (else `428 step_up_required`).
GET    /spend/payment-cap                     List payment caps | Needs `spend:view`.
POST   /spend/payment-cap                     Create a payment cap | Needs a person signed in to the Elaichi app. An API token gets 403. Requires `spend:manage`. Needs a fresh step-up reauthentication (else `428 step_up_required`).
PATCH  /spend/payment-cap/{id}                Update a payment cap | Needs a person signed in to the Elaichi app. An API token gets 403. Requires `spend:manage`. Needs a fresh step-up reauthentication (else `428 step_up_required`).
DELETE /spend/payment-cap/{id}                Delete a payment cap | Needs a person signed in to the Elaichi app. An API token gets 403. Requires `spend:manage`. Needs a fresh step-up reauthentication (else `428 step_up_required`).
```
<!-- /endpoints -->


## Access requests

<!-- endpoints:Access requests -->
```
GET    /access-request                List access requests (admin queue, or your own) | **Without `mine`** it is the org-wide admin queue and requires `member:manage`; a caller without it gets `403`, never an empty page. **With `mine=true`** it returns only the caller’s own requests and needs no permission, so the person who filed a request can find it again.
POST   /access-request                File an access request | Any member may call it, with no permission required, because asking for a permission must not itself need one.
GET    /access-request/{id}           Get an access request | What the caller sees depends on who they are: an admin (`member:manage`) sees any request as the admin view, the request’s own requester sees it as the self view, and anyone else gets `404`, because a request’s existence is not for a bystander to learn.
POST   /access-request/{id}/resolve   Approve or deny an access request | Needs a person signed in to the Elaichi app. An API token gets 403. Requires `member:manage`. The person must also pass step-up reauthentication in the app; without a valid `X-Step-Up-Token` the call answers `428 step_up_required`, and `error.details` names the action and resource to prove. **An admin may not decide their own request: `403`**, whichever decision they send and however many permissions they hold.
POST   /access-request/{id}/withdraw  Withdraw an access request | Only the request’s own requester may withdraw it, and only while it is still `pending`. No body, and no permission beyond membership. Someone else’s request id is `404`; a request that already left `pending` is `409`.
```
<!-- /endpoints -->

Filing the same access request twice returns the pending one. Approving a
restriction request lifts that restriction for that one person.


## Files

<!-- endpoints:Files -->
```
GET    /file                                     List tool files you can reach | Lists every file the caller can reach, newest first, never an expired one: the files they own, the files an owner shared with them by name (directly, through a team they are in, or organization-wide), and the files they reach through the source: `use` or better on the connection the file came through, or on the toolbox it ran in (the toolbox only while it still pins the file’s connection with a working delegation). A file is treated like the connection or toolbox it came out of: if you can use what made it, you see it. No permission is required beyond organization membership, and there is no admin view: an org owner sees what they own or reach, like anyone else.
POST   /file                                     Upload a file | Uploads a file in one request, for a backend that holds a session or an API token, and for the Elaichi app’s Files screen (which uses it for **Upload**). The caller must be able to read that conversation; any refusal is `404`, so a probe cannot tell a hidden thread from a missing one.
PUT    /file-upload/{id}                         Upload a file through an upload link | The credential-less half of `elaichi__file__upload_link`, for an AI app that can run `curl` on the machine that holds the file. There is no session or API token: the secret is the `X-Upload-Token` header (64 hex characters; in a header, never the path, so it is not in request logs).
GET    /file-download/{id}                       Download a file through a signed download link | The credential-less half of `elaichi__file__read`, for an AI app that cannot sign in: when a file is too large, or not a kind, to return inline, `file.read` answers a `download_url` pointing here. There is no session or API token: the query (`org`, `user`, optional `imp`, `exp`, `sig`) is the credential, an HMAC bound to this one file, organization and person, valid for 10 minutes and reusable until then. Every request re-checks access as that person, exactly as `GET /file/{id}/content` does (owner, share, or reach through a connection or toolbox; restrictions; current membership; the org gate), so a revoked share or a removed member stops the link before it expires.
POST   /file/import                              Removed: import a file from a web address | Answers 410 web_access_removed.
GET    /file/import-request/{id}                 Removed: read a URL import approval request | Answers 410 web_access_removed.
POST   /file/import-request/{id}/approve         Removed: approve a URL import | Answers 410 web_access_removed. Needs a person signed in to the Elaichi app. An API token gets 403.
POST   /file/import-request/{id}/decline         Removed: decline a URL import | Answers 410 web_access_removed. Needs a person signed in to the Elaichi app. An API token gets 403.
POST   /file/upload-request                      Request files from a person | There is no link to hand around and no secret: the person opens `upload_page_url` in the Elaichi app, must be signed in as the account that made the request, chooses the files (each uploads in the background and can be removed again) and presses **Confirm**, which is their approval to hand the files over.
GET    /file/upload-request/{id}                 Read an upload request | It reports the request’s status, limits, deadline and files, to the person who made it. `404` for anyone else and for an id that does not exist, the same answer, so the page can say “this isn’t for this account” without confirming that a request exists.
POST   /file/upload-request/{id}/file            Reserve a place for a file in an upload request | Only the person who made the request; anyone else gets `404`.
PUT    /file/upload-request/{id}/file/{file_id}  Send the bytes of a reserved file | Only the person who made the request; anyone else gets `404`.
DELETE /file/upload-request/{id}/file/{file_id}  Take a staged file out of an upload request | Only the person who made the request; anyone else gets `404`.
POST   /file/upload-request/{id}/confirm         Confirm an upload request | Only the person who made the request; anyone else gets `404`.
GET    /file/{id}                                Get a file’s status | `404` is the one answer for an id that is not the caller’s to know about: unknown, someone else’s, another organization’s, or vetoed by a restriction.
DELETE /file/{id}                                Delete a tool file | Owner only: the person who ran the tool, not the owner of the connection behind it. A caller who is not the owner gets `403` ("Only the owner…") whenever the file is visible to them (an explicit share, or `use` on its source connection or toolbox, since it is in their `GET /file`); `404` for everyone else, including a malformed or unknown id, an expired file, and a member the file does not reach.
GET    /file/{id}/share                          List file shares | Owner only: ownership is the gate, and there is no `file:share` permission. A caller who is not the owner gets `403` ("Only the owner…") whenever the file is visible to them in `GET /file` (an explicit share, or `use` on its source connection or toolbox, restricted or not), because they already know it exists; `404` otherwise, including a listed row whose access through a connection or toolbox has broken (`can_open: false` for a lapsed toolbox delegation or a deleted connection).
POST   /file/{id}/share                          Share a file | The grantee must be an active member of this organization (or a team of it), and sharing with yourself is `403`, as on every other resource. Owner only: ownership is the gate, and there is no `file:share` permission. A caller who is not the owner gets `403` ("Only the owner…") whenever the file is visible to them in `GET /file` (an explicit share, or `use` on its source connection or toolbox, restricted or not), because they already know it exists; `404` otherwise, including a listed row whose access through a connection or toolbox has broken (`can_open: false` for a lapsed toolbox delegation or a deleted connection).
DELETE /file/{id}/share/{aclId}                  Revoke a file share | Owner only: ownership is the gate, and there is no `file:share` permission. A caller who is not the owner gets `403` ("Only the owner…") whenever the file is visible to them in `GET /file` (an explicit share, or `use` on its source connection or toolbox, restricted or not), because they already know it exists; `404` otherwise, including a listed row whose access through a connection or toolbox has broken (`can_open: false` for a lapsed toolbox delegation or a deleted connection).
GET    /file/{id}/content                        Download a tool file’s bytes | **Three things decide who may open a file, checked on every request:** (1) the owner: the member who ran the tool, always (deliberately not the owner of the connection behind it, because the person a file was made for routinely has no access to that connection); (2) anyone the owner shared it with (`POST /file/{id}/share`): a user, a team they are in, or the whole organization, at `view`; (3) anyone with `use` or better on the connection or the toolbox the file came from, because they could have produced the same output. The third follows those grants as they move (revoke someone’s toolbox share and the file goes with it) and is vetoed by the caller’s own organization restrictions on that connector: a member a restriction blocks from the connector cannot open its files through this route either. No permission gates any of it: an org permission plays no part in a file’s reach, and org owners and admins get no extra read. Send no `X-Organization-Id` header: both a session cookie and an org API token work here, and an API token’s own organization is checked against the file’s organization, so a token minted in one org can never read a file in another, even when the same person is a member of both. The caller must also be a current member of the file’s org, not merely its creator back when the tool ran. Every refusal answers the identical `404`, never `403`: a malformed or unknown id, a caller none of the three reaches, an access through a connection or toolbox that a restriction vetoes (or whose source connection has since been deleted), an API token pinned to another organization, a member who has left the org, an expired file, an Elaichi support session impersonating the owner in an org that turned support access off, a suspended org, and an org with no active plan.
```
<!-- /endpoints -->

Files are tool results and uploads. They expire **7 days** after creation. No
permission gates a file: the owner, a person it was shared with, or anyone
with `use` on the connection or toolbox that made it can open it.


## Logging destinations

<!-- endpoints:Logging destinations -->
```
GET    /observability-destination            List logging destinations | Requires `logging:view` and the `logging_destinations` plan feature.
POST   /observability-destination            Create a logging destination | Requires `logging:manage` and the `logging_destinations` feature.
GET    /observability-destination/{id}       Get a logging destination | Requires `logging:view`.
PATCH  /observability-destination/{id}       Update a logging destination | Requires `logging:manage`.
DELETE /observability-destination/{id}       Delete a logging destination | Requires `logging:manage`.
POST   /observability-destination/{id}/test  Send a test event to a logging destination | Requires `logging:manage`.
```
<!-- /endpoints -->

Logging destinations forward the audit log to your own tools (Datadog today)
and need the Black plan (the trial included).


## Notification destinations

<!-- endpoints:Notification destinations -->
```
GET    /notification-destination            List notification destinations | Requires `notification:view`.
POST   /notification-destination            Create a notification destination | Requires `notification:manage`.
GET    /notification-destination/{id}       Get a notification destination | Requires `notification:view`.
PATCH  /notification-destination/{id}       Update a notification destination | Requires `notification:manage`.
DELETE /notification-destination/{id}       Delete a notification destination | Requires `notification:manage`.
POST   /notification-destination/{id}/test  Send a test event to a notification destination | Requires `notification:manage`.
```
<!-- /endpoints -->

Notification destinations send Slack or email alerts about your organization
and are on every plan. Adding Slack through "Add to Slack" is a browser flow
and is not in the API.


## SSO connections

<!-- endpoints:SSO connections -->
```
GET    /sso-connection                                   List SSO connections | Requires `sso:view` and the `sso` plan feature.
POST   /sso-connection                                   Create an SSO connection | Requires `sso:manage` and the `sso` feature. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
GET    /sso-connection/{id}                              Get an SSO connection | Requires `sso:view`.
PATCH  /sso-connection/{id}                              Update an SSO connection | Requires `sso:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
DELETE /sso-connection/{id}                              Delete an SSO connection | Requires `sso:manage`.
GET    /sso-connection/{id}/xaa-client                   List Cross App Access AI tool clients | Requires `sso:view`.
POST   /sso-connection/{id}/xaa-client                   Create a Cross App Access AI tool client | Requires `sso:manage` and the Black plan (`cross_app_access`, else `403 feature_not_available`); refused under impersonation; a browser session passes step-up `sso-connection.update` for this connection.
DELETE /sso-connection/{id}/xaa-client/{clientId}        Delete a Cross App Access AI tool client | Requires `sso:manage`; not gated by plan.
GET    /sso-connection/{id}/xaa-shared-client            List shared Cross App Access AI tools | Requires `sso:view`; not gated by plan.
PUT    /sso-connection/{id}/xaa-shared-client/{clientId}  Turn on a shared Cross App Access AI tool | Requires `sso:manage` and the Black plan (`cross_app_access`, else `403 feature_not_available`); refused under impersonation; a browser session passes step-up `sso-connection.update` for this connection.
DELETE /sso-connection/{id}/xaa-shared-client/{clientId}  Turn off a shared Cross App Access AI tool | Requires `sso:manage`; not gated by plan; no step-up.
```
<!-- /endpoints -->


## SCIM groups

<!-- endpoints:SCIM groups -->
```
GET    /scim-group              List SCIM groups | Requires `sso:view`.
GET    /scim-group/{id}/member  List a SCIM group’s members | Requires `sso:view`.
```
<!-- /endpoints -->


## SCIM v2

<!-- endpoints:SCIM v2 -->
```
GET    /scim/v2/ServiceProviderConfig  Get SCIM service provider configuration
GET    /scim/v2/ResourceTypes          List SCIM resource types
GET    /scim/v2/Schemas                List SCIM schemas
GET    /scim/v2/Users                  List users (SCIM) | The SCIM endpoints are authenticated by a SCIM bearer token (created in the app under Settings → SSO and SCIM), not a session or an org API token; the organization comes from the token, so send no `X-Organization-Id`.
POST   /scim/v2/Users                  Create a user (SCIM)
GET    /scim/v2/Users/{id}             Get a user (SCIM)
PUT    /scim/v2/Users/{id}             Replace a user (SCIM) | A different `userName` is ignored: the sign-in email of a member never changes here.
PATCH  /scim/v2/Users/{id}             Update a user (SCIM)
DELETE /scim/v2/Users/{id}             Delete a user (SCIM)
GET    /scim/v2/Groups                 List groups (SCIM)
POST   /scim/v2/Groups                 Create a group (SCIM)
GET    /scim/v2/Groups/{id}            Get a group (SCIM)
PUT    /scim/v2/Groups/{id}            Replace a group (SCIM)
PATCH  /scim/v2/Groups/{id}            Update a group (SCIM) | SCIM PATCH operations (RFC 7644 §3.5.2), typically adding or removing members.
DELETE /scim/v2/Groups/{id}            Delete a group (SCIM)
```
<!-- /endpoints -->

Your identity provider talks to these. They are authenticated by a SCIM token
(`escim_…`), not a session or an API token, and they speak RFC 7644's
`startIndex`/`count`, not Elaichi's cursor envelope: the one place in the API
where that is true.


## Group mapping

<!-- endpoints:Group mapping -->
```
GET    /group-mapping       List SCIM group → role mappings | Requires `sso:view`.
POST   /group-mapping       Create a group → role mapping | Requires `sso:manage`. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
GET    /group-mapping/{id}  Get a group mapping | Requires `sso:view`.
PATCH  /group-mapping/{id}  Update a group mapping | Requires `sso:manage`, and — because a mapping is a deferred grant applied with no actor present — you may only map a role whose permissions you hold yourself. A browser session must also pass a fresh step-up reauthentication (else `428 step_up_required`); an API token is not challenged.
DELETE /group-mapping/{id}  Delete a group mapping | Requires `sso:manage`.
```
<!-- /endpoints -->


## Plans and sessions

Workflows, collections, dashboards, knowledge and spend controls come with the
Black plan (the 14-day trial included). Every route under `/automation`,
`/automation-approval`, `/automation-slack`, `/collection`, `/dashboard`,
`/knowledge` and `/spend` answers `403 automations_not_available` to an
organization on Personal or Gold, and `403 automations_disabled` when an admin
turned workflows off. Agents (`/agent`, `/action-rule`) follow the same switch
but answer `404` instead. The billing usage and budget routes
(`/organization/{id}/billing/usage`, `/organization/{id}/billing/budget`) are
not behind it.

An API token works on most of these routes. Some need a signed-in person:
changing payment settings under `/spend`, dashboard forms and buttons, erasing
a collection row, and an agent's memory and goal decisions are among them. A
token's write to a collection or a wiki, or its run of a workflow with input
values, can also be refused (`403 agent_part_needs_person`) when an agent's
rules depend on that data. The lines do not name every such case, so handle a
`403` on any of them.

An `Idempotency-Key` header is read by `POST /automation/{id}/run` and by
collection row inserts, upserts and `write-many`, and row notes, so a retry
with the same key does not do the work twice.


## Everything else is internal

The consent screen (`/oauth/authorize-request/*`), the Connected apps screen
(`/oauth/grant*`), the in-app agent (`/assistant/*`), API and SCIM token
management, billing checkout and portal, Slack installs and account links,
sign-in flows under `/auth` (apart from the SAML metadata listed above),
`POST /feedback`, telemetry, and `/admin` are not for integrations. Their URLs
can change without notice.
