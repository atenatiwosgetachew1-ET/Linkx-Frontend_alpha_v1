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

**Settings ▸ Service Accounts** is shown only to an account that holds `users:manage`. Other accounts do not see the tab.

## The Service Accounts page

![Service accounts](images/service-accounts.png "How many service clients there are, and which are active")

| Figure | Means |
|---|---|
| **Accounts** | Service clients in total |
| **Active** | Clients that can authenticate; the note gives how many are inactive |
| **System** | Accounts protected by the platform |
| **Domains** | Domains that have a storage target on at least one account |

- **Create service account** registers a new client.
- **Existing service accounts** lists the clients: review, update, rotate the secret of, or remove them.

## Create a service account

To create a service account:

1. Click **Create service account**.
2. Type the **Client ID**: at least 3 characters, at most 80. The other service authenticates with it, and it cannot be changed later.
3. Optionally type a **Display name** (at most 120 characters), a readable name for the client.
4. Click **Next**.
5. Optionally set **Storage targets** for each domain the client works in (below).
6. Click the **Permissions** heading, choose what the client may do, and click **Done**.
7. Click **Create service account**.

![Create service account, storage targets](images/service-accounts-create.png "A domain registered for the client, with its storage host, port and endpoint")

## The secret

The Service makes each account's secret. It is **shown once**: after the account is created, or after **Rotate secret**. A **New client secret** notice appears at the top of the page with the secret and a **Copy** button: *Copy it now and update the client: it cannot be shown again.*

To hand over a secret:

1. Click **Copy** beside the secret. The button shows **✓ Copied**.
2. Give the secret to the service's owners through a safe channel.
3. Click **Dismiss** (×) to clear the notice.

If the Service returned no secret, Linkx says so: rotate the secret to get one.

> **Warning:** Rotating a secret stops the old one at once. Update the service with the new secret straight away, or it can no longer reach Linkx.

## Storage targets

The **Storage targets** step tells Linkx where each domain's data is kept for this client. It is optional.

| Control | What it does |
|---|---|
| Domain cards (**Banking**, **Microfinance**, **Insurance**, **CDR / Telecom**, **Social media**…) | Click a card to register the domain for this client; a registered card shows a tick |
| **Register a custom domain** | Type a domain name and press [[Enter]] or click **+** |
| The badge at the top right | Where the domain list came from: **Live catalog** (the Service's domains), **Standard domains**, or **Domains not available!**; ⟳ loads it again |
| Domain tabs | One tab per registered domain; ✕ unregisters it (its settings are kept if you register it again) |
| **Storage host / IP** | The storage server, for example 10.0.0.10 |
| **Storage port** | The port; the banner gives the recommended one (5000, or 5007 for Microfinance) |
| **Storage endpoint** | The storage API path |
| **Auth token (optional)** | A bearer token. Once saved it shows *saved*; type to replace it, or click **Clear** (and **Keep** to undo) |
| **Advanced schema & column mapping (optional)** | Opens the fetch columns and column mapping for the domain (below) |
| Bin | Drops every column and mapping of the domain at once |
| **Load template** | Fills the columns and mappings from the domain's template |

In **Advanced schema & column mapping**:

- **Fetch columns** are the columns read from storage. Type names separated by commas and press [[Enter]], or click **+**. Leave empty to use the domain's defaults. **Clear all** removes them.
- **Canonical column mapping** maps a raw storage column to a Linkx field. Click **Add mapping pair**, type the source column (letters, digits and _ only; it is turned to capitals), and choose the field. With no pairs, the domain's defaults are used.

## Permissions

The **Permissions** popup lists every permission by area, as pills. Click a pill to turn it on or off, or click an area's name to switch the whole area. The popup's foot says how many are granted. **Clear** turns them all off.

Give a service account only what its service needs. For example, the parent case system's account typically needs `alerts:ingest` (to forward alerts) and `launch:issue` (to open Linkx for its users). Check with the service's owners.

## Existing service accounts

![Existing service accounts](images/service-accounts-existing.png "A client with its brief open: permissions by area, storage and account type")

Type in **Search** to find a client by its client ID, display name, permission or domain. Each card shows:

| Part | Means |
|---|---|
| Client ID and display name | Who the client is, how many permissions it has, and its domains |
| **System** | A protected system account |
| Pencil | **Edit** the account (**Inspect** for a system account) |
| Key | **Rotate secret** |
| Switch | **Active** or **Inactive**, saved at once |

Click the card's name to show its brief: **Permissions** (counted by area), **Storage** (each domain's host and port, or *not set*), and **Account** (its ID and whether it is a **Client** or **System (protected)**).

## Change, rotate, deactivate or delete

To change a service account:

1. Click its pencil. **Modify Service Account** opens on the account.
2. Change the **Display name**, the **Active** switch, the storage targets or the permissions. The **Client ID** is locked.
3. Click **Update**. Linkx confirms with *Service account updated*.

To rotate a secret:

1. Click the key on the account's card.
2. Read the confirmation: *Sibling services must be updated with the new secret immediately.* Click **Rotate secret**.
3. Copy the new secret from the notice and update the service at once.

To switch a client off, turn its switch off: it *can no longer authenticate*. Turn it on to let it authenticate again.

To delete a service account, open it with the pencil and click **Delete**, then confirm. This cannot be undone. If the service may be needed again, deactivate it instead.

## System accounts

System accounts are protected by the platform. They are marked **System** and open with **Inspect**. You can change a system account's display name and storage targets, but not:

- its permissions (*System daemon permissions are managed by the platform.*),
- its secret (*Protected system account secret cannot be modified.*),
- its active state (*Protected system accounts cannot be deactivated.*),
- or delete it (*Protected system accounts cannot be deleted.*).

## Troubleshooting

| Symptom | Cause | What to do |
|---|---|---|
| *That client ID is already taken.* | Another service account uses it | Choose another client ID |
| *Client ID must be at least 3 characters.* | The client ID is too short | Type a longer one |
| *The Service returned no secret. Rotate it to get one.* | The account was created without a secret in the answer | Click the key to rotate the secret |
| *Your account cannot give those permissions.* | You gave a permission your account may not give | Remove it, or ask a superuser |
| *A selected permission is not accepted by the Service.* | The permission is not known to the Service | Remove it |
| The domain badge says **Domains not available!** | The domain catalog could not be read | Click ⟳; you can still register a custom domain |
| A service stopped reaching Linkx after a rotation | It still uses the old secret | Give it the new secret |

## Related

- [Users and privileges](#users)
- [Configuration](#configuration)
- [Reference: limits and privileges](#reference)
