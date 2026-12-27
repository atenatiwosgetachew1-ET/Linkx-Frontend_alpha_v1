---
id: service-accounts
title: Service accounts
part: Administrators
order: 2
summary: Accounts for other services that send data to Linkx or read its results: secrets, permissions and storage targets.
windows: settings/service_accounts
requires: users:manage
---

Other services reach Linkx with a service account instead of a person's account: for example an ingest service that sends data, or the parent case system that forwards alerts and opens Linkx for its users. Each service account has a client ID, a secret made by the Service, the permissions it may use and, per domain, where its data is stored.

## Who can use it

**Settings ▸ Service Accounts** is shown only to an account that holds `users:manage`. Other accounts do not see the tab. In the list of Settings tabs it reads *Control service clients and generated secrets.*

Within the tab, the **Permissions** popup offers only the permissions your own account may give (see [Permissions](#grant-permissions)).

## The Service Accounts page

![Service accounts](images/service-accounts.png "How many service clients there are, and which are active")

The page is headed **Service clients**: *Service clients, their permissions and per-domain storage targets.* Under it, four figures:

| Figure | Means |
|---|---|
| **Accounts** | Service clients in total |
| **Active** | Clients that can authenticate; the note gives how many are inactive |
| **System** | Accounts protected by the platform |
| **Domains** | Domains that have a storage target on at least one account |

Until the list has loaded, the figures show **–** and the **Active** note reads *loading…*.

- **Create service account** registers a new client: *Register a sibling service with a secret, permissions and storage targets.*
- **Existing service accounts** lists the clients: *Review, update, rotate the secret of, or remove current clients.*

The list and the domain catalog are loaded when you open the tab. **Refresh** at the foot of the Settings window loads both again.

If the list cannot be loaded, a red line under the cards says why, for example *Failed to load service accounts.*

## Create a service account

To create a service account:

1. Click **Create service account**. The popup says *Step 1 of 2* and *Who the client is and how it authenticates.*
2. Type the **Client ID**: at least 3 characters, at most 80. The other service authenticates with it, and it cannot be changed later.
3. Optionally type a **Display name** (at most 120 characters), a readable name for the client.
4. Click **Next**.
5. Optionally set **Storage targets** for each domain the client works in (below).
6. Click the **Permissions** heading, choose what the client may do, and click **Done**.
7. Click **Create service account**. While it is saved, the button reads **Creating…**.

![Create service account, storage targets](images/service-accounts-create.png "A domain registered for the client, with its storage host, port and endpoint")

Linkx confirms with **Service account created**: *Copy the secret before closing this panel. It is shown once.* The new secret appears at the top of the page (see [The secret](#secret)).

## The form, step by step {#form-steps}

The form has a strip of three headings: **Client**, **Storage targets** and **Permissions**. The current step shows its number; a finished one shows ✓ and a short summary, for example *2 domains* or *5 of 40* permissions. Click a heading to go to that step; **Permissions** opens its own popup.

| Button | What it does |
|---|---|
| **Next** | Goes from **Client** to **Storage targets**. It stops on **Client** if a field has a problem |
| **Back** | Goes back one step |
| **Create service account** | Creates the account (only from the second step) |
| **Update** | Saves a changed account (from either step) |
| **Delete** | Deletes the account being changed (not for a system account) |

Each field carries a mark: hover it to read *Looks good.*, *Required.*, *Optional.* or *Cannot be changed.* A problem is written beside the field's name.

| Field | Rule |
|---|---|
| **Client ID** | 3 to 80 characters. Only letters, digits and `_ . @ -` can be typed: other characters are left out as you type. *Client ID is required.* or *Client ID must be at least 3 characters.* when it is not right |
| **Display name** | Optional, at most 120 characters. *Display name contains unsupported characters.* or *Display name must be 120 characters or less.* when it is not right |

To leave the form without saving, click ×, press [[Esc]] or click outside it (not while it is saving). For a new account, what you typed is kept for the next time you open the form, except any storage **Auth token**: a token typed and not saved is dropped when the form closes. A changed account goes back to **Existing service accounts**, again without its unsaved token.

## The secret {#secret}

The Service makes each account's secret: *The Service makes the client secret. It is shown once, after the account is created.* It is **shown once**: after the account is created, or after **Rotate secret**. A **New client secret** notice appears at the top of the page, and also inside **Existing service accounts**, with the secret and a **Copy** button: *Copy it now and update the client: it cannot be shown again.*

![New client secret](images/service-accounts-secret.png "The new secret, shown once, with Copy and Dismiss: copy it before you close Settings or sign out")

To hand over a secret:

1. Click **Copy** beside the secret. When the copy worked, the button shows **✓ Copied** for a moment.
2. If Linkx says *Could not copy: select the secret and copy it by hand.*, select the secret with the mouse and copy it yourself.
3. Give the secret to the service's owners through a safe channel.
4. Click **Dismiss** (×) to clear the notice.

The notice names the account the secret belongs to: **New client secret for** *client ID*. It stays on screen until you dismiss it, but Linkx never keeps it anywhere else. It is dropped, and cannot be shown again, when you:

- switch that account off, or delete it (a secret of an account that cannot authenticate is of no use),
- close the Settings window,
- switch to another Settings tab,
- sign out, or another person signs in.

**Copy it before any of these.** If it is lost, rotate the secret to get a new one.

If the Service returned no secret, Linkx says so: *The Service returned no secret. Rotate it to get one.* Rotate the secret to get one.

> **Warning:** After a rotation, update the service with the new secret straight away. Until it has the new secret, it may no longer reach Linkx.

## Storage targets

The **Storage targets** step tells Linkx where each domain's data is kept for this client. It is optional: *Optional: storage endpoints per forensic domain. Open Permissions to set what the client may do.* Its header reads **Multi-domain storage configuration**: *Storage targets and column schemas per forensic domain.* and how many domains are active.

| Control | What it does |
|---|---|
| Domain cards (**Banking**, **Microfinance**, **Insurance**, **CDR / Telecom**, **Social media**…) | A card not yet registered shows **+ Register**: click it to register the domain for this client. A registered card shows **✓ Active**, with its port once a host or port is set; click it to edit that domain |
| **Register a custom domain** | Type a domain name (at most 40 characters) and press [[Enter]] or click **+**. Only small letters, digits and `_` are kept. A known other name is turned into the Service's name, for example *telecom* becomes the CDR domain and *mfi* becomes Microfinance. **+** is greyed until you type (*Type a domain first*) |
| The badge at the top right | Where the domain list came from: **Syncing catalog…** while it loads, then **Live catalog** (the Service's domains), **Standard domains**, or **Domains not available!**; ⟳ loads it again |
| Domain tabs | One tab per registered domain. A filled dot means a host or port is set; an empty one, not yet. ✕ unregisters the domain (its settings are kept if you register it again) |
| **Storage host / IP** | The storage server, for example 10.0.0.10 |
| **Storage port** | The port; the banner gives the recommended one (5000, or 5007 for Microfinance) |
| **Storage endpoint** | The storage API path; `api/search/uii` unless you change it |
| **Auth token (optional)** | A bearer token (at most 256 characters). A saved token is never shown back: the label adds *· saved* and the field reads *Saved; type to replace*. Type to replace it, or click **Clear** (the field reads *Will be cleared on save*) and **Keep** to undo. A token is sent only when you save; a typed token not saved is dropped when the form closes |
| **Advanced schema & column mapping (optional)** | Opens the fetch columns and column mapping for the domain (below). It shows how many columns and mappings there are, and a **Template** tag while they are exactly the domain's template |
| Bin | Drops every column and mapping of the domain at once (greyed when there are none) |
| **Load template** | Fills the columns and mappings from the domain's template. Greyed while they already are the template: *The columns and mappings are already the template’s. Change one to load it again.* |

With no domain registered, the step says *No forensic domains registered. Select one or more domains above to configure their storage endpoints and schema mappings.*

In **Advanced schema & column mapping** (*Changes are kept with the account's form.*; click **Done** to go back):

- **Fetch columns** are the columns read from storage. Type names separated by commas and press [[Enter]] or the comma key, or click **+**. Names are turned to capitals, and only letters, digits and `_` are kept. Leave empty to use the domain's defaults. ✕ on a column removes it; **Clear all** removes them all.
- **Canonical column mapping** maps a raw storage column to a Linkx field. Click **Add mapping pair**, type the source column (letters, digits and _ only; it is turned to capitals), and choose the field. ✕ at the end of a pair removes it; **Clear all** removes every pair. With no pairs, the domain's defaults are used (*No custom mapping overrides (using domain defaults).*).

The fields offered follow the domain tab you are editing: for the CDR domain they read as call fields (for example *CALLING_NO (calling number / MSISDN)*), for the others as transaction fields (for example *ACCOUNTNO (source account / sender)*).

## Permissions {#grant-permissions}

The **Permissions** popup lists permissions by area, as pills. Click a pill to turn it on or off, or click an area's name to switch the whole area. The popup's foot says how many are granted, and that the choice is *Kept with the account's form.* until you save it. **Clear** turns off the ones you may give.

The popup offers only what **your** account may give:

- the permissions you hold yourself,
- the ones meant only for services (`alerts:ingest`, `auth:verify`),
- `users:manage` and `superuser:manage` only if you hold `superuser:manage`.

A permission the account already has that you may not give is not shown. It stays as it is when you save: you can neither add nor remove it. Ask a superuser to change it.

Give a service account only what its service needs. For example, the parent case system's account typically needs `alerts:ingest` (to forward alerts) and `launch:issue` (to open Linkx for its users). Check with the service's owners.

## Existing service accounts

![Existing service accounts](images/service-accounts-existing.png "A client with its brief open: permissions by area, storage and account type")

The popup says *Every service client of this workspace.*, or *Showing 2 of 5.* while a search narrows the list, and *Loading service accounts…* while it loads. Type in **Search** to find a client by its client ID, display name, permission or domain. With none, it says *No service accounts found.*; with no match, *No matching service accounts.*

Each card shows:

| Part | Means |
|---|---|
| Client ID and display name | Who the client is, how many permissions it has, and its domains |
| **System** | A protected system account |
| Pencil | **Edit** the account (**Inspect** for a system account) |
| Key | **Rotate secret** (greyed on a system account: *System secret is protected*) |
| Switch | **Active** or **Inactive**. Switching off asks first; switching on is saved at once. A system account has no switch: it shows **Always on** |

An inactive account's card is dimmed.

Click the card's name to show its brief (one card at a time): **Permissions** (counted by area, or *None granted*), **Storage** (each domain's host and port, *not set*, or *No domain registered*), and **Account** (its ID and whether it is a **Client** or **System (protected)**).

## Change, rotate, deactivate or delete

To change a service account:

1. Click its pencil. **Modify Service Account** opens on the account.
2. Change the **Display name**, the **Active** switch (*Can authenticate.* or *Cannot authenticate.*), the storage targets or the permissions. The **Client ID** is locked (*Client IDs cannot be changed.*).
3. Click **Update** (**Updating…** while it saves). If you switched **Active** off, Linkx asks first, as on the card.
4. Linkx confirms with **Service account updated**: *… was updated.* The list opens again.

To rotate a secret:

1. Click the key on the account's card.
2. Read the confirmation: *Sibling services must be updated with the new secret immediately.* Click **Rotate secret**.
3. Linkx confirms with **Secret rotated**: *Copy the new secret now. It will not be shown again.*
4. Copy the new secret from the notice and update the service at once.

If the answer held no secret, the notice says *The Service rotated it but returned no secret. Rotate it again.*

To switch a client off:

1. Turn its switch off on the card (or the **Active** switch in the form, then **Update**).
2. Linkx asks: **Deactivate service account**, *Deactivate "…"? It can no longer authenticate until it is switched on again.* Click **Deactivate**, or **Cancel** to keep it on.
3. Linkx confirms with **Service account deactivated**: *… can no longer authenticate.*

To switch it on again, turn the switch on. No question is asked: **Service account activated**, *… can authenticate again.*

To delete a service account:

1. Open it with the pencil and click **Delete**.
2. Confirm: *Delete service account "…"? This action cannot be undone.* Click **Delete**.
3. Linkx confirms with **Service account deleted**: *… was removed.*

If the service may be needed again, deactivate it instead.

## System accounts

System accounts are protected by the platform, for example the account the monitoring engine uses. They are marked **System** and open with **Inspect**. You can change a system account's display name and storage targets, but not:

- its permissions (*System daemon permissions are managed by the platform.*),
- its secret (*Protected system account secret cannot be modified.*),
- its active state (its card shows **Always on** instead of a switch; the form says *Always active (system account).*),
- or delete it (*Protected system accounts cannot be deleted.*).

If the Service refuses a change to its permissions, Linkx says *Protected system account permissions cannot be modified.*

## When the Service refuses {#refusals}

When an update, rotation, deletion or switch is refused, a warning notice **Action restricted** gives the reason, and the same line shows in the open popup. A refused creation shows the reason at the top of the form. Linkx always words the reason itself; it never shows the Service's raw error.

| Message | Cause | What to do |
|---|---|---|
| *That client ID is already taken.* | Another service account uses it | Choose another client ID |
| *Your account cannot give those permissions.* | A permission your account may not give | Remove it, or ask a superuser |
| *A selected permission is not accepted by the Service.* | The permission is not known to the Service | Remove it |
| *A required field is missing.* | Something the Service needs was not filled | Fill it and try again |
| *A field is not accepted.* · *The Service does not know a field that was sent.* | The Service refused a value | Check the storage targets and try again |
| *The account no longer exists.* | It was deleted meanwhile, for example by another administrator | Click **Refresh** |
| *Your account lacks the “users:manage” permission.* · *You do not have access to do that.* | Your account lacks the right | Ask an administrator |
| *Your session expired. Please sign in again.* | Your session ended | Sign in again |
| *Failed to create service account.* · *Failed to update service account.* · *Failed to rotate secret.* · *Failed to delete service account.* | The Service did not answer, or gave no reason | Try again; if it persists, tell your administrator |

## Troubleshooting

| Symptom | Cause | What to do |
|---|---|---|
| *That client ID is already taken.* | Another service account uses it | Choose another client ID |
| *Client ID is required.* · *Client ID must be at least 3 characters.* | The client ID is empty or too short | Type a longer one |
| *The Service returned no secret. Rotate it to get one.* | The account was created without a secret in the answer | Click the key to rotate the secret |
| *Could not copy: select the secret and copy it by hand.* | The browser did not let Linkx copy | Select the secret and copy it yourself |
| The **New client secret** notice is gone | You dismissed it, left the tab, closed Settings or signed out | Rotate the secret to get a new one |
| A permission is not in the **Permissions** popup | Your account may not give it | Ask a superuser |
| *Your account cannot give those permissions.* | You gave a permission your account may not give | Remove it, or ask a superuser |
| *A selected permission is not accepted by the Service.* | The permission is not known to the Service | Remove it |
| The domain badge says **Domains not available!** | The domain catalog could not be read | Click ⟳; you can still register a custom domain |
| A typed **Auth token** is gone when you open the form again | It was not saved before the form closed | Type it again and click **Update** |
| *Failed to load service accounts.* | The list could not be loaded | Click **Refresh** |
| A service stopped reaching Linkx after a rotation | It still uses the old secret | Give it the new secret |

## Related

- [Users and privileges](#users)
- [Configuration](#configuration)
- [Linkx Vigilance](#linkx-vigilance)
- [Reference: limits and privileges](#reference)
