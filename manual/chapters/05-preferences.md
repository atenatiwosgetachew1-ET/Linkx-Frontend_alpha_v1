---
id: preferences
title: Your preferences
part: General
order: 7
summary: Workspace behaviour, your own inactivity times, and the theme and colours of the workspace.
windows: settings/preferences
---

Settings ▸ **Preferences** holds the choices that are yours alone: how the workspace behaves, when it warns, locks and signs you out while you are away, and how it looks. Preferences are kept **in this browser**, so another computer or another browser starts with the defaults; your inactivity times are the exception, saved with your account (below).

## Who can use it

Everyone, including view-only accounts. Preferences need no special access.

![Settings, Preferences](images/preferences.png "Your preferences, kept in this browser")

To open your preferences:

1. Choose **Settings** on the launcher.
2. Choose **Preferences** in the list of tabs on the left.

At the top, four figures sum up your choices:

| Figure | Meaning |
| --- | --- |
| **Enabled** | How many of the five options below are on |
| **Theme** | The theme in use, for example **NBE Daylight** |
| **Scheme** | Whether that theme is **Light** or **Dark** |
| **Kept in** | **This browser**; your inactivity times are saved with your account |

## Workspace behaviour

Each option is a switch: choose it to turn it **ON** or **OFF**. A change applies at once.

| Option | What it does | When new |
| --- | --- | --- |
| **Dock windows as tabs** | Opens windows as tabs side by side in the workspace. Off: floating windows you can move and resize. The launcher's **Dock** / **Float** button changes it too, and your choice is kept for your account in this browser. See [Windows and tabs](#windows) | On |
| **Remember window layout** | Offers to restore your windows after a reload or sign-in. Kept in this browser for 7 days, without passwords, files or graph contents. See [Windows and tabs](#windows) | On |
| **Enable notifications** | Shows routine notices, such as done, saved or linked. Off hides them; warnings and errors always show | On |
| **Enable background animations** | Animates the workspace background and the Source window's data path. On the sign-in and locked screens, a moving background replaces the still picture | Off |
| **Enable glass blur effects** | Blurs what lies behind translucent panels | Off |

> **Tip:** On a slow computer, or over a remote desktop, leave background animations and glass blur off. The workspace stays quicker.

> **Note:** Turning off **Remember window layout** also forgets the workspace already kept in this browser.

## Inactivity

![Inactivity](images/preferences-inactivity.png "Your own times, never later than your organisation's")

**Inactivity** sets when the workspace warns, locks and signs you out while you are away. Your organisation sets the longest times; your own can only be the same or shorter. Under each field, **At most N min** shows your organisation's limit. See [Locking and signing out](#lock-and-sign-out).

| Field | Meaning | Smallest | Largest |
| --- | --- | --- | --- |
| **Warn after** | Minutes without activity before the warning | 0 | Your organisation's warning time |
| **Lock after** | Minutes without activity before the workspace locks | 1 | Your organisation's lock time |
| **Sign out after** | Minutes without activity before you are signed out | 1 | Your organisation's sign-out time |

To set your own times:

1. Open Settings ▸ **Preferences** and scroll to **Inactivity**.
2. Type a number of minutes in **Warn after**, **Lock after** or **Sign out after**.
3. Press [[Enter]], or click elsewhere. The time is kept at once.

A number above the limit is brought down to it; a number below the smallest is brought up to it. The times always stay in order: the warning comes before the lock, and the lock no later than the sign-out.

To go back to your organisation's times, choose **Use the organisation's**. The button shows only while you have times of your own.

> **Note:** Your times are saved with your account, so they follow you to any computer you sign in on. On a shared default account they are kept in this browser instead. If a time is longer than your organisation allows, Linkx says so and keeps the times you had.

## Theme Studio

The **Theme Studio**, below the inactivity times, sets the look of the whole workspace: start from one of the ready-made themes, then change any colour you like. Every change shows at once and is kept in this browser.

![The Theme Studio](images/preferences-theme-studio.png "Start from a theme, then change what you like")

### Choosing a theme

Under **Start from a theme**, choose one of the themes:

| Theme | Scheme |
| --- | --- |
| **NBE Daylight** (the default) | Light |
| **Deep Space** | Dark |
| **Emerald Dark** | Dark |
| **Cyberpunk Neon** | Dark |
| **Solarized Dark** | Dark |
| **Daylight Clean** | Light |
| **Solarized Light** | Light |
| **NBE Darknight** (NBE Daylight at night: the same navy and gold on a dark page) | Dark |

The theme applies to the whole workspace at once. Your colour changes are kept per theme, so you can tune each theme on its own and switch between them freely.

NBE Daylight’s default notices have an opaque background and a soft shadow. NBE Darknight uses dark surfaces, including the Quick analysis panel, with the same navy and gold accents.

### Changing colours

Under **Change what you like**, find the part of the workspace you want to change in one of three ways:

- **The menus.** Choose a menu (**Workspace**, **Windows**, **Settings window**, **Notices & tooltips**) and then a part of the app, for example **Background & Central Workspace**. Its settings are listed in groups; choose a group to open it.
- **Search.** Type in **Search everything: border, hover, footer, tab…**. Every matching setting is listed, by part. **Show more** lists further results.
- **Pick on screen.** Choose **Pick on screen**, then click any part of the workspace to see and change its colours. The button reads **Picking… click to stop** while it is on. The sign-in page has its own colours too, in the **Sign-in Page** category: to pick them on screen, keep picking, hold [[Ctrl]] and click **Sign out** (with [[Ctrl]] held, clicks act as usual), then pick the parts of the sign-in page.

To change a colour:

1. Find the setting by one of the ways above.
2. Change its value: pick a colour and its transparency (**α**), move its slider, or type a value, as the setting offers. The workspace changes at once.
3. To undo one setting, choose its reset button (**Back to the theme's value**), shown once the setting is changed. To undo a whole part, choose **Reset this part**.

For the Quick analysis panel, use **Pick on screen** to find the colours and shadows of its cards, the active page dot, the footer’s partner name, and the focus ring on its status buttons.

**Your changes** lists everything you changed in the current theme, wherever it is. Its number counts them; the header of the studio shows the same count, or **No changes yet**.

### Keeping and sharing a theme

Under **Keep or share it**:

| Button | What it does |
| --- | --- |
| **Copy configuration** | Copies your changes as text to the clipboard, to keep them safe or pass them on |
| **Import…** | Opens a box to paste a copied configuration; **Apply** brings it in |
| **Reset all changes** | Asks "Remove all N changes?"; **Yes, reset** removes them, **Keep them** cancels |

To move your colours to another computer:

1. Choose **Copy configuration**. Linkx says "Theme configuration copied to the clipboard."
2. Paste the text somewhere you can reach from the other computer.
3. On the other computer, open Settings ▸ **Preferences**, choose **Import…**, paste the text and choose **Apply**. Linkx says "Theme configuration imported."

> **Note:** The theme and its changes are kept in this browser, not per account: everyone who signs in on this browser sees them.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| Your preferences are gone on another computer | Preferences are kept in each browser | Set them again there; copy your theme with **Copy configuration** |
| A time you typed changed by itself | It was above your organisation's limit or below the smallest allowed | Choose a time within the limits shown |
| **Use the organisation's** is missing | You have no times of your own | Nothing to do: your organisation's times apply |
| "That is not a theme configuration: check the JSON and try again." | The pasted text is not a copied theme configuration | Copy it again with **Copy configuration** and paste all of it |
| **Copy configuration** and **Reset all changes** are greyed out | You have no changes in this theme | Change a colour first |
| The workspace feels slow | Background animations or glass blur are on | Turn them off |
| No restore offer after a reload | **Remember window layout** is off | Turn it on |

## Related

- [Locking and signing out](#lock-and-sign-out)
- [Windows and tabs](#windows)
- [Your profile](#profile)
- [The workspace](#workspace)
