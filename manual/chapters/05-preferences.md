---
id: preferences
title: Your preferences
part: General
order: 7
summary: Workspace behaviour, your own inactivity times, and the theme and colours of the workspace, kept for your account.
windows: settings/preferences
---

Settings ▸ **Preferences** holds the choices that are yours: how the workspace behaves, when it warns, locks and signs you out while you are away, and how it looks. Most of them are kept **for your account in this browser**: another account that signs in on the same browser keeps its own, and another computer or another browser starts with the defaults. Your inactivity times go further: they are saved with your account and follow you to any computer (below).

## Who can use it {#who-can-use-it}

Everyone, including view-only accounts. Preferences need no special access, and nothing on this tab is ever greyed out or hidden by permission.

![Settings, Preferences](images/preferences.png "Your preferences, kept for your account in this browser")

To open your preferences:

1. Choose **Settings** on the launcher.
2. Choose **Preferences** in the list of tabs on the left.

The page's header reads **Preferences**, **Workspace behaviour**, with the line *Local workspace behaviour and visual preferences, kept in this browser.* Under it, four figures sum up your choices:

| Figure | Meaning |
| --- | --- |
| **Enabled** | How many of the options below are on, for example "3 of 5 options" |
| **Theme** | The theme in use, for example **NBE Daylight** |
| **Scheme** | Whether that theme is **Light** or **Dark**. **Custom** means Linkx does not know the theme's scheme |
| **Kept in** | **This browser**. The note says where your inactivity times are kept: "inactivity times: with your account", or "inactivity times: this browser" on a shared default account |

## Workspace behaviour {#workspace-behaviour}

Each option is a card with a switch; its state reads **On** or **Off**. Choose the card to change it. A change applies at once: there is nothing to save.

| Option | What it does | When new |
| --- | --- | --- |
| **Dock windows as tabs** | Opens windows as tabs side by side in the workspace. Off: floating windows you can move and resize. The launcher's **Dock** / **Float** button changes it too. Kept for your account in this browser; if you don't sign in on this browser for 90 days, it goes back to docked. See [Windows and tabs](#windows) | On |
| **Remember window layout** | Offers to restore your windows after a reload or sign-in. Kept in this browser for 7 days, without passwords, files or graph contents. Turning it off asks first (below). See [Windows and tabs](#windows) | On |
| **Enable notifications** | Shows routine notices, such as done, saved or linked. Off hides them, and they are not added to the notification list either; warnings and errors always show | On |
| **Enable background animations** | Animates the workspace background and the Source window's data path. On the locked screen, a moving background replaces the still picture | Off |
| **Enable glass blur effects** | Blurs what lies behind translucent panels | Off |

All five are kept per account in this browser. When another account signs in here, its own choices apply at once; when you sign in again, yours come back. While no one is signed in, the sign-in page uses this browser's own look, not any account's.

> **Note:** Choices made in this browser before they were kept per account are taken over once, by the first account that signs in here afterwards. Other accounts start from the defaults.

> **Tip:** On a slow computer, or over a remote desktop, leave background animations and glass blur off. The workspace stays quicker.

### Turning off Remember window layout {#remember-layout-off}

Turning **Remember window layout** off also forgets the workspace Linkx kept for you, so Linkx asks first.

1. Choose **Remember window layout** while it is **On**.
2. Linkx asks **Forget your kept workspace?**: "The workspace kept for your account in this browser is forgotten, and none is kept from now on. Other accounts’ kept workspaces stay."
3. Choose **Forget it** to turn the option off and forget your kept workspace, or **Keep it** to leave everything as it was.

Only your account's kept workspace is forgotten, in this browser and in this browser tab. Other accounts that use this browser keep theirs. Your open windows stay open. Turning the option on again needs no confirmation; from then on Linkx keeps your workspace again.

## Inactivity {#inactivity}

![Inactivity](images/preferences-inactivity.png "Your own times, never later than your organisation's")

**Inactivity** sets when the workspace warns, locks and signs you out while you are away. Its line reads *When the workspace warns, locks and signs you out while you are away. Your own times, up to your organisation’s.* Your organisation sets the longest times; your own can only be the same or shorter. Under each field, **At most N min** shows your organisation's limit. See [Locking and signing out](#lock-and-sign-out).

| Field | Meaning | Smallest | Largest |
| --- | --- | --- | --- |
| **Warn after** | Minutes without activity before the warning. **0** gives the warning as soon as you stop working, so you have the whole time up to the lock to come back | 0 | Your organisation's warning time |
| **Lock after** | Minutes without activity before the workspace locks | 1 | Your organisation's lock time |
| **Sign out after** | Minutes without activity before you are signed out | 1 | Your organisation's sign-out time |

To set your own times:

1. Open Settings ▸ **Preferences** and scroll to **Inactivity**.
2. Type a number of minutes in **Warn after**, **Lock after** or **Sign out after**.
3. Press [[Enter]], or click elsewhere. Linkx saves the time at once. While it saves, **Saving…** shows beside the heading and the three fields wait.

A number above the limit is brought down to it; a number below the smallest is brought up to it. The times always stay in order: the warning comes before the lock, and the lock no later than the sign-out.

A field left blank, or holding something that is not a number, is **not saved**. The field is marked and says why, for example "Not saved: type a number of minutes, from 0 to 12." The time you had before still applies. Type a number and press [[Enter]] again.

### Going back to your organisation's times {#organisation-times}

**Use the organisation’s** removes all three of your own times at once. The button shows only while you have times of your own.

1. Choose **Use the organisation’s**.
2. Linkx asks **Use your organisation’s times?**: "Your own warning, lock and sign-out times are removed; your organisation’s apply."
3. Choose **Use them** to go back to your organisation's times, or **Keep mine** to keep yours.

### Where your times are kept {#times-kept}

Your times are saved with your account, so they follow you to any computer you sign in on. On a shared default account they are kept in this browser instead (the **Kept in** figure says "inactivity times: this browser").

If the Service does not accept a time, Linkx shows the notice **Times not saved** with the reason, and the times go back to those the Service keeps for you:

| Notice text | Why |
| --- | --- |
| "That is longer than your organisation allows: at most N minutes." | The time is above your organisation's limit |
| "That is longer than your organisation allows." | The same, when the Service does not give the limit |
| "Your account lacks the “…” permission." | The Service refused the change for your account |
| "Your times could not be saved. Try again." | Anything else, for example the Service could not be reached |

## Theme Studio {#theme-studio}

The **Theme Studio**, below the inactivity times, sets the look of the whole workspace: start from one of the ready-made themes, then change any colour you like. Its line reads *Restyle the app to your taste. Every change shows at once and is kept in this browser.* At the top right, it counts your changes in the current theme ("1 change", "12 changes"), or says **No changes yet**.

Your theme and every change you make are kept **for your account** in this browser, like the options above. Another account that signs in here sees its own theme and colours, not yours.

![The Theme Studio](images/preferences-theme-studio.png "Start from a theme, then change what you like")

### Choosing a theme {#choosing-a-theme}

Under **Start from a theme** (*Your changes are kept per theme, so each one can be tuned on its own.*), choose one of the themes:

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

### Finding what to change {#finding-what-to-change}

Under **Change what you like** (*Choose a part of the app from the menus, search by name, or point at it on screen.*), find the part of the workspace you want to change in one of three ways.

**The menus.** Four menus divide the app: **Workspace** (the page behind the windows and the bars around it), **Windows** (the floating windows and what each one shows), **Settings window** (this window, part by part) and **Notices & tooltips** (what appears over everything else). Choose a menu, then a part of the app, for example **Background & Central Workspace**. Point at a part to read what it covers. One menu is open at a time; [[Esc]] or a click outside closes it.

- A dot beside a menu (**Has changes of yours**) or beside a part ("3 changed") shows where your changes are.
- A part opens as a card: its name, what it covers, how many settings it holds and how many you changed ("42 settings · 3 changed"). A large part lists its settings in groups, closed until you choose one; a group shows how many of its settings you changed.

**Search.** Type in **Search everything: border, hover, footer, tab…**. Every matching setting is listed, by part, under "Results for “…”" with a count such as "12 settings in 3 parts of the app." While you search, the menus show how many results each holds, and parts with none are dimmed.

- Choose a part's name above its results (**Open this section**) to open the whole part.
- **Show more (N left)** lists 40 further results at a time.
- The **×** in the box (**Clear search**) empties it and brings back the part you had open.
- When nothing matches, the studio says "Nothing is called “…”." and "Try a shorter word (border, text, hover), or use Pick on screen and click the part itself."

**Pick on screen.** Choose **Pick on screen**, then click any part of the workspace to see and change its colours. The button reads **Picking… click to stop** while it is on. See [Picking on screen](#pick-on-screen).

**Your changes** lists everything you changed in the current theme, wherever it is (*Everything you changed in this theme, wherever it is.*); its number counts them. With no changes, it says "Nothing changed yet." and "Choose a part of the app from the menus above, or use Pick on screen and click what you want to restyle."

### Changing a value {#changing-a-value}

To change a colour or another setting:

1. Find the setting by one of the ways above. Each row shows the setting's name and, under it, its exact key.
2. Change its value, as the setting offers:
   - a colour: pick a colour and its transparency (**α**, 0 to 100 %), or type a value such as `#hex, rgba(...), or linear-gradient(...)`;
   - a number from 0 to 1 (an opacity): move its slider or type the number;
   - an angle or a shadow: type it, for example `180deg` or `0 2px 6px rgba(0, 0, 0, 0.1)`.
   The workspace changes at once.
3. To undo one setting, choose its reset button (**Back to the theme's value**), shown once the setting is changed. Emptying a typed value does the same.

A typed value is checked before it is used. A value that is not right is not applied and not kept: the field is marked, the setting keeps its value, and the reason shows under the setting's name:

| Reason shown | What to type instead |
| --- | --- |
| "That is not a colour: use #hex, rgb(…), rgba(…), a colour name or a gradient." | A colour such as `#1C98A5`, `rgba(0, 0, 0, 0.4)`, `white` or a gradient |
| "Use a number from 0 to 1." | A number such as `0.85` |
| "That is not an angle: use, for example, 180deg or to right." | An angle such as `45deg`, or a direction such as `to right` |
| "That is not a shadow: use, for example, 0 2px 6px rgba(0, 0, 0, 0.1)." | A shadow in that form |
| "A bracket is not closed." | Close every bracket you opened |
| "Links, expressions and the characters ; { } < > \ ! and quotes are not allowed here." | Leave out links (`url(…)`) and those characters |
| "That is too long for a theme setting." | A shorter value (at most 300 characters) |

For the Quick analysis panel, use **Pick on screen** to find the colours and shadows of its cards, the active page dot, the footer’s partner name, and the focus ring on its status buttons.

### Resetting a part {#reset-part}

To undo every change in one part of the app:

1. Open the part from its menu.
2. Choose **Reset this part** (shown only when the part has changes).
3. Linkx asks "Remove the N changes in this part?". Choose **Yes, reset**, or **Keep them** to cancel.

The studio then says "This part is back to the theme’s own values."

### Picking on screen {#pick-on-screen}

**Pick on screen** (*Click any part of the app to see and change its colours*) lets you point at what you want to restyle:

1. Choose **Pick on screen**. A bar at the top of the screen reads **Element Picker Active**, with the hint "Hover & click any element • Hold Ctrl to click normally (open tabs, pages, menus) • ESC to exit".
2. Move the pointer: the part under it is outlined, with "Click to inspect CSS variables".
3. Click the part. A **Picked element** panel lists its own colour settings: change one with its colour box or by typing, and undo it with its reset button (**Reset to theme default**). **Around it** opens the settings of what the part sits in, such as its window.
4. To pick another part, click it. To close the panel, choose its **✕**.
5. To stop picking, press [[Esc]], choose the **✕** on the bar, or choose **Picking… click to stop**.

While you hold [[Ctrl]], clicks act as usual ("Ctrl held: clicks work as usual — release to pick again"), so you can open a tab, a page or a menu and then pick inside it. A part with no colours of its own says "It has no colours of its own: it shows what is around it."; one where none are found says "No CSS variables found on this element." and "This element might use inherited styles. Try clicking a parent or child element instead."

The sign-in page has its own colours too, in the **Sign-in Page** category: to pick them on screen, keep picking, hold [[Ctrl]] and click **Sign out** (with [[Ctrl]] held, clicks act as usual), then pick the parts of the sign-in page.

### Keeping and sharing a theme {#keep-and-share}

Under **Keep or share it** (*Copy your changes as text to keep them safe or pass them on; import to bring them back.*):

| Button | What it does |
| --- | --- |
| **Copy configuration** | Copies your changes in the current theme as text to the clipboard, to keep them safe or pass them on. Greyed out with no changes ("No changes in this theme yet") |
| **Import…** | Opens a box to paste a copied configuration; **Apply** checks it and, after you confirm, brings it in. **Apply** is greyed out until something is pasted ("Paste a configuration first") |
| **Reset all changes** | Asks "Remove all N changes?"; **Yes, reset** removes every change in the current theme, **Keep them** cancels. Greyed out with no changes |

After **Reset all changes**, the studio says "All changes removed: the theme is back to its own values."

To copy your colours:

1. Choose **Copy configuration**.
2. When the browser allows it, the studio says "Copied to the clipboard." Paste the text somewhere you can reach later.
3. When the browser does not allow it, the studio says "The browser did not allow copying here (it needs a secure page). Select the text and copy it yourself." and shows the text in a box. Click in the box (it selects all of it), copy it with [[Ctrl]]+[[C]], then choose **Close**.

![Import confirmation](images/preferences-theme-import-confirm.png "Linkx says what an import replaces before anything changes")

To bring colours in, on this or another computer:

1. Open Settings ▸ **Preferences**, choose **Import…** and paste the copied text.
2. Choose **Apply**. Linkx checks the text first:
   - only the theme and its changes are read; settings the studio does not have, and values of the wrong kind or not allowed (see [Changing a value](#changing-a-value)), are left out;
   - if nothing usable is left, it says so and changes nothing.
3. Linkx asks **Import this theme configuration?** and says what will happen, for example "It switches the theme to Deep Space and replaces your 4 changes in Deep Space with 12 settings from the configuration.", and what it left out.
4. Choose **Import**, or **Cancel** to leave everything as it is.

The import **replaces** every change you had in that theme, and switches to the theme named in the configuration. A configuration whose theme Linkx does not know goes to your current theme. When done, the studio says, for example, "Imported 12 settings into Deep Space." and, when some were left out, "Left out 2: 1 is not a theme setting, 1 has a value of the wrong kind or one that is not allowed."

> **Note:** The theme and its changes are kept for your account in this browser. They do not follow you to another computer: use **Copy configuration** and **Import…** to move them.

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| Your preferences are gone on another computer or browser | Preferences are kept in each browser | Set them again there; copy your theme with **Copy configuration** |
| Another account on this browser has a different theme or options | Preferences are kept per account | Nothing to do: each account keeps its own |
| A time you typed changed by itself | It was above your organisation's limit or below the smallest allowed | Choose a time within the limits shown |
| "Not saved: type a number of minutes, from … to …." under a time | The field was blank or not a number | Type a whole number of minutes and press [[Enter]] |
| **Times not saved** | The Service did not accept your times; the reason is in the notice | Choose a shorter time, or try again later |
| **Use the organisation’s** is missing | You have no times of your own | Nothing to do: your organisation's times apply |
| No restore offer after a reload | **Remember window layout** is off, or you chose **Forget it** | Turn it on; your next workspace is kept from then on |
| A typed colour or value does not apply, and a reason shows under it | The value is not right for that setting | Type it as the reason says, or empty the field to go back to the theme's value |
| "That is not a theme configuration: check the text and try again." | The pasted text is not a copied theme configuration | Copy it again with **Copy configuration** and paste all of it |
| "Nothing in it is a theme setting." | The pasted text has no setting the studio can use | Check that you copied a Linkx theme configuration |
| "The browser did not allow copying here (it needs a secure page). …" | This page is not secure, so the browser has no clipboard for it | Copy the text from the box by hand |
| **Copy configuration** and **Reset all changes** are greyed out | You have no changes in this theme | Change a colour first |
| **Reset this part** is missing | That part has no changes | Nothing to reset |
| The workspace feels slow | Background animations or glass blur are on | Turn them off |

## Related {#related}

- [Locking and signing out](#lock-and-sign-out)
- [Windows and tabs](#windows)
- [Your profile](#profile)
- [The workspace](#workspace)
