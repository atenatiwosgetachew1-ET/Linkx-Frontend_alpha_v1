---
id: messages
title: Messages and what to do
part: Appendix
order: 1
summary: The messages Linkx shows, grouped by area, what each means and what to do next.
---

This appendix lists the messages Linkx shows when something cannot be done, grouped by area. Most appear as a notification at the corner of the screen, or in red inside the window you are using. Where a message names a value (a domain, a privilege, a field), the value is shown in place of the dots.

If a message is not listed, note what you were doing, the window and the exact words, and see **Contact Us**.

## Signing in, access and the session

| Message | Meaning | What to do |
|---|---|---|
| *Your session expired. Please sign in again.* | Your sign-in has ended | Sign in again; your workspace can be offered back |
| *You do not have access to do that.* | Your account lacks the privilege for this action | Ask an administrator if you need it |
| *Your account lacks the "…" permission.* | The Service refused the action for that privilege | Ask an administrator to check your level or add the privilege |
| *You don't have access to the domain "…".* | Your domain access does not include this domain | Switch to a domain you may use, or ask an administrator |
| *This session belongs to another user.* | The window points at someone else's session | Close the window and open your own |
| *This session has ended. A new one is being started: close this window and open a new one.* | The analysis session was ended | Close the window and open a new one |
| *Session is still initializing. Please try again in a moment.* | The session has not finished starting | Wait a few seconds and try again |
| *The request was too large. Reduce file size or payload size and try again.* | What was sent is over the Service's size limit | Send less: a smaller file, fewer rows or a smaller graph |
| *Managed by an administrator.* | The setting is reserved for administrators | Ask your administrator to change it |

## Analysis sessions and Source windows

| Message | Meaning | What to do |
|---|---|---|
| *All analysis sessions are in use.* | You already have 3 sessions in use | Close a Source window, or wait for a run to end |
| *That window number is still in use on the Service. Try again.* | The Service has not yet released the window | Try again in a moment |
| *The source is not connected (or not at that address). Connect it, then try again.* | The Source window has no live connection | Connect the source in the Source window, then try again |
| *Connection failed!* | The source refused or did not answer | Check the address and port, and try again |
| *The storage could not be reached, or it refused the Service's login. Check the address, or try again later.* | ClickHouse did not answer, or did not let the Service in | Check the **ClickHouse address**; if it is right, ask an administrator |
| *Enter the storage address.* | **Connect** was pressed with no address | Type the address |
| *This address cannot be used: a local or link-local host is not allowed.* | The address points to the Service's own computer | Use the storage server's real address |
| *Selected dataframe sources failed. No partial dataframe was saved.* | A ticked table or file could not be read; the message names it and says why | Untick it, or fix what the message says, then press **Continue** again |
| *An analysis of this Source window is going. Wait for it, or terminate it first.* | You tried to change or close a window with a run going | Wait for the run, or terminate it in Tasks |
| *A running analysis is stopped with Terminate.* | This action does not stop a running analysis | Use **Terminate** on the task |
| *Nothing is selected to make a dataframe from.* | No file or record is chosen | Choose at least one file or record |
| *The date range is not accepted. Use YYYY-MM-DD, with the start on or before the end.* | The dates are wrong or reversed | Correct the dates |
| *The source has no data for this run.* | The chosen input is empty | Choose another input or period |
| *The rule "…" is not available for this data. Choose another.* | The rule does not fit this domain's data | Choose another rule |
| *The dataframe was made under … Switch back to it, or create the dataframe again.* | The session's domain changed since the dataframe was made | Switch back, or create the dataframe again |
| *The domain's column mapping has changed since the dataframe was made. Create the dataframe again.* | An administrator changed the mapping | Create the dataframe again |

## The graph tool

| Message | Meaning | What to do |
|---|---|---|
| *Could not connect to Neo4j. Check the connection details and try again.* | The graph tool did not answer | Check the URL and port in the Source window or Configuration ▸ Tools |
| *Enter the Neo4j password: none is saved for this host yet.* | No password is saved for this address | Type the password |
| *Enter the Neo4j password: the saved one is not for this host.* | The saved password belongs to another address | Type the password for this address |
| *The saved Neo4j password was not accepted. Enter the password.* | The database refused the saved password | Type the current password |
| *Please complete the required connection fields.* | A connection field is empty | Fill in every required field |
| *Session mismatch. Refresh and try again.* | The window and the session no longer match | Refresh, then try again |

## Quick analysis

| Message | Meaning | What to do |
|---|---|---|
| *This is over the limits of a quick analysis.* | Over 5 MB, over 20,000 rows, or more than the allowed period | Use a Source window for larger data |
| *The file is over 5 MB. Use a Source window for larger files.* | The file is too large | Use a Source window |
| *No storage file was written in the last hour, so there is nothing to read.* | The storage has nothing recent | Choose another input, or use a Source window with a date range |
| *This domain's storage has no date column with a time of day, so it cannot be kept to the last hour. Use a Source window.* | The last hour cannot be read from this storage | Use a Source window |
| *This session has no storage address. Set the storage in Configuration first.* | No storage is configured | An administrator sets it in Configuration ▸ Connections |
| *The storage could not be listed or read. Check it in a Source window, or try again later.* | The storage did not answer | Check it in a Source window, or try later |

## Runs, graphs and evidence

| Message | Meaning | What to do |
|---|---|---|
| *The run is still going. Its graph is kept when it ends.* | The graph is not ready yet | Wait for the run to finish |
| *The graph of this run is no longer kept (24 hours). Run it again, or open it from saved evidence.* | A finished run's graph is kept for 24 hours | Run it again, or open saved evidence |
| *The Service kept no graph of this run (it was stopped, failed, or is older).* | No graph exists for this run | Run it again |
| *Only a run that finished successfully can be saved.* | The run did not complete | Wait for it to complete, or run it again |
| *The run's graph cannot be reached right now. Retry, or save without the graph.* | The graph is temporarily unavailable | Retry, or save the evidence without the graph |
| *The run has expired. Reconfirm it in Tasks first.* | The run is too old for this action | Open it in Tasks and reconfirm it |
| *Someone saved another version meanwhile.* | Another person saved the same item first | Reload, check their version, then save again |

## Keeping a run going without you

| Message | Meaning | What to do |
|---|---|---|
| *No seat is free now. Try again later.* | Every seat is taken | Try again later; without a seat the run ends a little after you leave |
| *You already have a run that keeps going.* | One run per person may keep going | Wait for it to end, or turn it off |
| *Only a batch run can keep going without you.* | Live runs need the page open | Keep the page open for live runs |
| *Only a run that has started can keep going without you.* | The run has not started | Wait until it is running |
| *The Service offers no seats now: its workers are needed for running work.* | Seats are switched off for now | Keep the page open, or try later |

## STR alerts

| Message | Meaning | What to do |
|---|---|---|
| *Only the assignee of this alert (or a supervisor) can do that.* | The alert is someone else's | Ask the assignee or a manager |
| *The alert's data has not fully arrived.* | The parent is still sending the alert | Wait, and try again |
| *An analysis of this alert is already running.* | It is being analysed | Wait for the analysis |
| *You already have the maximum number of alert analyses running. Wait for one to finish.* | Your own limit is reached | Wait for one to finish |
| *The Service is running the maximum number of alert analyses. Try again in a few minutes.* | The Service's limit is reached | Try again in a few minutes |
| *The alert has too many records to analyse.* | The alert is over the Service's size limit | Analyse its data in a Source window |
| *The analysis could not be queued. Try again.* | The Service could not start it | Try again |
| *The alert has not been analysed yet.* | Feedback needs an analysis first | Analyse the alert |
| *This is not the alert's latest analysis. Run it again or refresh.* | A newer analysis exists | Refresh, or run it again |
| *Feedback was already sent for this alert; it stays locked.* | The answer was delivered | Nothing to do |
| *The feedback is already being sent.* | Delivery is in progress | Wait for it |
| *The parent service could not be reached.* | Delivery failed | Try again later; tell technical support if it continues |
| *The parent service's address is not set on the Service.* | Feedback has nowhere to go | Ask technical support |
| *The alert was reassigned; you can no longer send its feedback.* | The parent gave it to someone else | Nothing to do |
| *An image is larger than 3 MB.* | A picture in the feedback is too large | Use a smaller picture |
| *Your account cannot see every alert.* | **All alerts** needs `alerts:read_all` | Ask an administrator |
| *External access is turned off; the feedback is sent when it is turned back on.* | An administrator turned external access off; the feedback is kept | Nothing to do: it is sent when access is back on |

## Domains

| Message | Meaning | What to do |
|---|---|---|
| *The domain "…" is inactive: it takes no new searches, dataframes or runs. Its records stay readable.* | A superuser deactivated the domain | Use another domain, or ask a superuser |
| *There is no such domain.* | The domain was not found | Choose a domain from the list |
| *A domain with this id, or with this id as another name, exists already.* | The id is taken | Choose another id |
| *Another domain has this display name.* | The display name is taken | Choose another name |
| *This domain still has work tied to it, so it cannot be deactivated.* | The domain is in use; the message says by what | Move or end that work first |
| *This part of a domain's profile cannot be changed from a screen.* | The field is fixed | Ask technical support |

## Configuration

| Message | Meaning | What to do |
|---|---|---|
| *Only an administrator can change passwords and the trusted and risk lists.* | The fields named are reserved | Ask an administrator |
| *Not all of it can be saved* | Some of your changes need an administrator; the rest was saved | Ask an administrator for the rest |
| *The configuration has not been loaded, so it cannot be saved. Reload it first.* | Nothing was loaded to save over | Click **Reload** |
| *Saved, but the updated configuration could not be loaded. Use Reload before connecting Source windows.* | The save worked, the reload did not | Click **Reload** |
| *Saved password cleared* | An address changed, so its saved password was dropped | Enter the password again |
| *Not saved: changed meanwhile* | Someone saved the same part first | Check their values, then save again |
| *The fetch columns no longer hold a field the rules need.* | A required column was removed | Add it back |
| *This is switched off on the Service.* | The feature is not enabled | Ask technical support |
| *Only LinkX encrypted configuration files (.lxac) are supported.* | Wrong kind of file | Choose the `.lxac` file |
| *The selected file is not a valid LinkX encrypted configuration file.* | The file is not an export | Choose a file made by **Export** |
| *The password is wrong, or the file is damaged.* | Wrong password or changed file | Check the password, or export again |
| *Integrity check failed: the file appears to be damaged or modified.* | The file was changed after export | Export it again |
| *Use at least 12 characters for the encryption password.* | The password is too short | Type a longer one |
| *Use at least 5 different characters.* | The password repeats too few characters | Use more different characters |
| *The password cannot start or end with a space.* | A space at an end | Remove it |
| *Rule upload failed.* | The rule file was refused | Check the file against the rule template |
| *This rule name belongs to a built-in rule set. Choose another.* | The name is reserved | Choose another name |
| *A relationship in this rule is a built-in pattern. Rename it.* | A relationship name is reserved | Rename it in the file |
| *External access is turned off.* | Service accounts and external parties are refused | Turn it back on under **Services** when the incident is over |
| *Give the reason for the change.* | Turning external access on or off needs a reason | Type the reason |
| *The reason is longer than 500 characters.* | The reason is too long | Shorten it |
| *Only a person signed in to Linkx can do that, not a service account.* | Only people change external access | Change it from the app |

## Users and service accounts

| Message | Meaning | What to do |
|---|---|---|
| *That username is already taken.* | Another account has it | Choose another username |
| *That client ID is already taken.* | Another service account has it | Choose another client ID |
| *The password does not meet the Service's password rules.* | The password is too weak | Choose a stronger password |
| *A selected role is not accepted by the Service.* | The level is not known | Choose another level |
| *Your account cannot give that role.* | The level is above what you may assign | Ask a superuser |
| *Your account cannot change this account.* | The account is above your level | Ask a superuser |
| *Your account cannot give those permissions.* | You do not hold them | Remove them, or ask a superuser |
| *Privileges come from the role and cannot be given one by one.* | Privileges by hand are not offered | Choose another level |
| *That would lock you out of your own account.* | The change would remove your own access | Ask another administrator |
| *You cannot deactivate your own account. Ask another administrator to do it.* | Self-protection | Ask another administrator |
| *The account no longer exists.* | It was removed meanwhile | Refresh the list |
| *That privilege comes with a role only.* | It cannot be given by hand | Change the level instead |
| *That privilege cannot be given or taken by hand.* | The Service does not allow it | Change the level instead |
| *Your account cannot give or take a privilege it does not hold.* | You do not hold it | Ask an administrator who does |
| *You cannot change your own privileges.* | Self-protection | Ask another administrator |
| *An added privilege needs another one the account would not hold.* | A required privilege is missing | Add it too |
| *Each privilege added or taken away needs a reason.* | A reason is missing | Type a reason of at least 10 characters |
| *The end date is not accepted.* | The date is too near or too far | Choose a date from tomorrow up to 90 days ahead |
| *The level changes: say whether to keep or drop the privileges by hand.* | A choice is needed | Choose **Keep them** or **Drop them** |
| *Protected system accounts cannot be deactivated.* | System accounts are protected | Nothing to do |
| *Protected system account secret cannot be modified.* | System secrets are protected | Nothing to do |

## Related

- [Reference: limits and privileges](#reference)
- [Glossary](#glossary)
