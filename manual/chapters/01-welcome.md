---
id: welcome
title: Welcome to Linkx
part: General
order: 1
summary: What Linkx is, signing in, opening Linkx from a link, and the screen at a glance.
---

Linkx is a link-analysis workspace for anti–money laundering work. You connect the sources your organisation has configured, build analyses of the records in them, look at the results as graphs, tables and charts, and keep what matters as evidence and reports. Suspicious transaction report (STR) alerts sent to Linkx arrive in the same workspace, ready for analysis.

Linkx runs in your web browser. It works together with the **Linkx Service**, which reads the sources, runs the analyses and keeps your evidence, reports and settings. When this manual says "the Service", it means that part.

## Who can use it

Anyone with a Linkx account. What you see after signing in follows three things your administrator sets:

- **Your access level** (role), such as analyst, manager, administrator or view-only, and the privileges it gives.
- **Privileges added or taken away by hand** for your account alone.
- **The domains** you may work in, such as bank transactions or call data records.

A colleague's screen may therefore show more or fewer windows and buttons than yours. Linkx hides what your account cannot use, rather than showing it greyed out. A view-only account, for example, sees only the windows for reading reports and their graphs.

## Signing in

![The sign-in screen](images/welcome-sign-in.png "Sign in with your own account; at the foot, the logos of the National Bank of Ethiopia, INSA, CTMS and Linkx")

To sign in:

1. Open the Linkx address your organisation gave you.
2. Type your **Username**.
3. Type your **Password**.
4. Choose **Sign in**. The button reads **Signing in…** while Linkx checks your account.
5. If you left windows open last time, Linkx asks whether to restore them. Choose **Restore** or **Start fresh**. See [Windows and tabs](#windows).

The workspace opens with your name at the top left.

### The sign-in fields

| Field | What to enter | Rules |
| --- | --- | --- |
| **Username** | The account name your administrator gave you | Required; at least 3 characters, at most 120 |
| **Password** | Your password | Required; at most 256 characters; no spaces or control characters |

For security, Linkx gives the same message whether the username or the password was wrong, and never says which.

### Single sign-on and the default account

Your organisation may sign you in for you:

- **Single sign-on.** When Linkx is opened from another application of your organisation, it may complete the sign-in by itself. The button then reads **Completing SSO…** until it is done.
- **A default account.** Some installations open with a shared default account. When you sign out of your own account there, the sign-in screen says so and offers **Continue with the default account** to go back to it.

## Opening Linkx from a link

Another application of your organisation can send you to a piece of evidence in Linkx through a link. When you open such a link:

1. Sign in, if you are not signed in already.
2. Linkx opens **Reports** on the **Service evidence** tab with that evidence selected, and its whole graph in a **Graph** window. If that graph is already open, Linkx brings its window to the front instead.

What you may do with the evidence then follows your own access. A link made for another user does not open for you: sign out and sign in as that user.

## The screen at a glance

![The Linkx workspace](images/welcome-workspace.png "The launcher on the left, the central panel in the middle, the right panel")

| Area | Where | What it does |
| --- | --- | --- |
| **Launcher** | Left edge | Opens the windows your account may use; at its foot, the window list, the analyst note, **Dock** or **Float**, **Presentation**, and **Sign out** |
| **Your name** | Top left of the centre | Shows who is signed in |
| **Central panel** | Centre | First page: the quick analysis panel. Second page: the system panel |
| **Footer** | Bottom of the centre | The partners' logos, the copyright and the version of Linkx (for example **Linkx v1.0.0**; quote it when you report a problem), then **Privacy Policy**, **Terms of Service**, **Contact Us** and **Help** |
| **Right panel** | Right edge | An overview of the session and details of the Graph, Table or Chart window in front |
| **Notices** | Bottom right | Short messages from the workspace; some carry a button, such as **View task** |

The windows you open (Source, Graph, Reports and the others) sit over the central panel. [The workspace](#workspace) describes every area in detail.

## The guided tour

The first time you sign in on a computer, a short guided tour starts once the workspace is ready (and after the question about restoring your last workspace, if there is one). Each step dims the screen except one part, and a card beside it says what it is.

![The guided tour](images/welcome-tour.png "Each step lights one part of the workspace, with a card beside it")

- **Start**, **Next** and **Back** move through it, as do the arrow keys. **Skip tour** or [[Esc]] leaves it at any time; the last step's **Finish** ends it.
- **Learn more** opens Help at the section about that part, and ends the tour.
- The steps follow your access: you see only the parts your account can use, so a view-only account has a shorter tour.
- Take it again at any time with **Take the tour** at the foot of Help, beside **Close**. Your windows are minimized while it runs; [[Ctrl]]+[[`]] brings them back.

The tour shows once per user on each computer; nothing else about it is kept.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| "Username is required." or "Password is required." | A field was left empty | Fill in both fields |
| "Username must be at least 3 characters." | The username is too short | Check the username your administrator gave you |
| "Username contains unsupported characters." or "Password contains unsupported whitespace or control characters." | A space or a hidden character was typed or pasted | Type the value again by hand, without spaces |
| "Unable to sign in at this time. Please try again later." | Wrong username or password, an account that is turned off, or the Service cannot be reached | Check your details and try again; if it persists, ask your administrator |
| A window or button in this manual is missing | Your account does not include it | Check Settings ▸ **Profile**; ask your administrator for the access you need |
| "This link was made for another user. Sign out, sign in as that user, and it opens." | The link was made for a different account | Sign out, then sign in as that user |
| "This link has expired. Open it again from where you came." | The link was already used or is too old | Open the link again from the other application |
| "The workspace is locked. Unlock it, then Try again." | The link arrived while the workspace was locked | Unlock, then choose **Try again** on the notice |
| "This evidence is not available to your account." | Your account may not see that evidence | Ask your administrator or the evidence's owner |

## Related

- [About this manual](#about-this-manual)
- [The workspace](#workspace)
- [Windows and tabs](#windows)
- [Locking and signing out](#lock-and-sign-out)
- [Your profile](#profile)
- [Reports and evidence](#reports-and-evidence)
