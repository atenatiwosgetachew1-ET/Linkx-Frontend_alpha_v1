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
| **Session expired**: *Your session expired. Please sign in again.* | Your sign-in has ended | Sign in again; your workspace can be offered back |
| *You do not have access to do that.* | Your account lacks the privilege for this action | Ask an administrator if you need it |
| *Your account lacks the "…" permission.* | The Service refused the action for that privilege | Ask an administrator to check your level or add the privilege |
| *You don't have access to the domain "…".* | Your domain access does not include this domain | Switch to a domain you may use, or ask an administrator |
| *This session belongs to another user.* | The window points at someone else's session | Close the window and open your own |
| *This session has ended. A new one is being started: close this window and open a new one.* | The analysis session was ended | Close the window and open a new one |
| *Session is still initializing. Please try again in a moment.* | The session has not finished starting | Wait a few seconds and try again |
| *The request was too large. Reduce file size or payload size and try again.* | What was sent is over the Service's size limit | Send less: a smaller file, fewer rows or a smaller graph |
| *Managed by an administrator.* | The setting is reserved for administrators | Ask your administrator to change it |

### The sign-in page {#sign-in-messages}

These show in red on the sign-in page, above **Sign in**. See [Welcome to Linkx](#welcome) and [Single sign-on errors](#lock-and-sign-out/sso-errors).

| Message | Meaning | What to do |
|---|---|---|
| *Single sign-on could not be checked. Sign in again.* | The single sign-on was not started from this tab, was already used, or took too long | Start the sign-in again |
| *Single sign-on was refused. Sign in again.* | The Service did not accept the single sign-on | Start it again, or sign in with your username and password |
| *Single sign-on is not switched on in the Service yet.* | Single sign-on cannot be used yet | Sign in with your username and password; ask your administrator |
| *Single sign-on failed. Try again, or sign in with your username and password.* | Something else went wrong | Try again, or sign in with your username and password |

### Notices about your sign-in and session {#session-notice-messages}

These appear as a notification at the corner of the screen, with the heading in bold (shown first below), or on a line over the central panel. See [Your sign-in and session](#lock-and-sign-out/sign-in-and-session).

| Message | Meaning | What to do |
|---|---|---|
| *Your session could not be started. Refresh the page to try again.* | On the line under your name: the workspace could not start its session with the Service. × (**Close this notice**) puts the line away | Reload the page; if it stays, ask your administrator. See [The notice line](#workspace/notice-line) |
| **Not signed in**: *Linkx could not sign in to the Service. Windows that need the Service will not work until it does.* | The default account could not sign in by itself; the notice stays until the sign-in works or you close it | Choose **Try again** on the notice; if it stays, ask your administrator. See [When the default account cannot sign in](#lock-and-sign-out/auto-login-failed) |
| **Session expired**: *Your sign-in ended. Please sign in again.* | Your own sign-in ran out, or could not be renewed; the sign-in page shows | Sign in again |
| **Session expired**: *Your session expired. Please sign in again.* | The Service no longer accepts your sign-in; you are signed out | Sign in again; your workspace can be offered back |
| **Sign-in required**: *Your sign-in could not be verified for this action.* | One request was refused; you stay signed in | Try the action again, or reload the page |
| **New session**: *The Service started a new session (…) in place of …: ….* (with what was kept and what was not) | The Service did not go on with your earlier session, and says why | When it adds *Source windows opened before belong to the earlier session: close them and open new ones.*, do that |
| **Not allowed**: *Your account does not have permission for this action.* (or the Service's reason) | The Service refused the action for your account | Ask your administrator if you need it |
| **Slow down**: *Too many requests. Retry after … seconds.* | Too many requests in a short time | Wait the time shown, then try again |
| **Upload too large**: *The request is larger than the server accepts.* | What was sent is over the Service's size limit | Send less: a smaller file or fewer items |
| **Connection blocked**: *Connection rejected by security policy.* (or the Service's reason) | A security rule refused the request | Ask your administrator |
| **STR Report Analysis**: *Analysis session … is ready.* | An STR report analysis was routed to your session | Nothing to do |
| **Service Notice**: *The Service sent a notice about this session.* (or the Service's own words and heading) | A notice about one of your Source windows' sessions; its source names the session | Read it; act on what it says |

### Locking and signing out {#lock-messages}

See [Locking and signing out](#lock-and-sign-out).

| Message | Meaning | What to do |
|---|---|---|
| **Inactivity warning**: *Your session will lock in about … minutes if it stays inactive.* | No activity in any of your Linkx tabs for the warning time | Move the mouse or press a key: any activity cancels it |
| *… If you are signed out: …* (at the end of the inactivity warning) | Signing out after inactivity would lose what the list names, the same list **Sign out now?** shows. See [What a sign-out would lose](#lock-and-sign-out/idle-losses) | Come back before the sign-out time, or save the work first |
| *If you are signed out:* (on the locked screen, above a list) | The same list, on the locked screen | Unlock and save the work listed |
| *The Analyst note is kept in this tab only: reloading, closing the tab or signing out loses it.* | In the list: your note is not kept by the Service, only in this tab. See [Kept in this tab only](#analyst-note/tab-only) | Copy the text somewhere safe before you close the tab or sign out |
| *This session was locked in another tab of this browser, or by the Service.* | On the locked screen: the lock did not start in this tab | Slide to unlock |
| **Session unlocked**: *Your workspace is ready.* | The unlock worked | Carry on |
| *Unlock failed. Signing out for a fresh session.* (on the locked screen, then as the notice **Unlock failed**) | The Service refused the unlock, for example because the session ended meanwhile; you are signed out a moment later | Sign in again. See [When the unlock is refused](#lock-and-sign-out/unlock-failed) |
| **Signed out**: *You were signed out after inactivity.* | The sign-out time passed | Sign in again and restore your workspace |
| **Signing out…**: *Stopping your running analyses, then signing you out. This can take a few seconds.* | You chose to stop your runs and sign out; nothing to press | Wait: it closes by itself. See [Signing out…](#lock-and-sign-out/signing-out-busy) |

### Opened from the parent {#parent-link-messages}

When a link from the parent case system cannot open what it points to, a notice **Opened from the parent** says why. See [Opening Linkx from a link](#welcome).

| Message | Meaning | What to do |
|---|---|---|
| *This evidence is not available to your account.* | Your account may not see that evidence | Ask your administrator or the evidence's owner |
| *The link opened nothing this page can show.* | The Service found nothing behind the link that the workspace can open | Open the link again; if it happens again, tell the person who sent it |
| *This link was made for another user. Sign out, sign in as that user, and it opens.* | The link is for another account; it is kept | Choose **Sign out** on the notice, then sign in as that user |
| *The workspace is locked. Unlock it, then Try again.* | The link arrived while the workspace was locked; it is kept | Unlock, then choose **Try again** on the notice |
| *Too many attempts. Wait a moment, then Try again.* | The link was tried too often; it is kept | Wait, then choose **Try again** |
| *This link has expired. Open it again from where you came.* | The link was already used or is too old | Open it again from the other application |
| *Opening from the parent is not available yet.* | This installation cannot open such links yet | Find the evidence in **Reports** |
| *The link could not be opened. Open it again from where you came.* | Another reason | Open it again from the other application |

## The workspace and its windows {#workspace-messages}

Messages about opening, closing and restoring windows. Some show on the line under your name, some as a notification at the corner of the screen with a short heading in bold (shown first below). See [Windows and tabs](#windows) and [The workspace](#workspace).

### Opening windows {#workspace-open-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Opening a Source window…* | The tooltip of the greyed **Source** button while a Source window is being opened | Wait: the button comes back once the window is open or opening has failed. See [Opening a Source window](#windows/opening-source) |
| *Session is not ready yet.* | On the line under your name: you chose **Source** before your session had started | Wait a moment, then choose **Source** again |
| *Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again.* | On the line under your name: the Service refused to open a Source session | Refresh the page; if it stays, ask your administrator |
| *Source window could not be initialized.* (or *The Service opened no Source session.*, *Main session is not initialized.*, or the Service's refusal in Linkx's words, such as *All analysis sessions are in use.*) | On the line under your name: the window could not be opened | Try again; if it stays, tell your administrator. × (**Close this notice**) closes the line |
| **Permission denied**: *You need … to open ….* (for example *You need config:read to open Configuration.*) | Your account lacks the privilege that window needs, and a link or button tried to open it | Ask your administrator if you need it |
| **Permission denied**: *You need … to use … windows.* | The same, from the launcher | Ask your administrator if you need it |
| **Not available**: *Your account can view reports and their graphs, not open … windows.* | A view-only account tried to open a window it may not | Use Reports, Libraries and Settings |
| *No window matches.* | In the window list: nothing fits what you typed | Clear or change what you typed |
| **Show windows (n)** | [[Ctrl+`]] hid every tab and window; n is how many are open | Choose it, or press [[Ctrl+`]] again |

### Closing a graph {#workspace-close-messages requires=graph:create}

| Message | Meaning | What to do |
|---|---|---|
| **Close without saving?**: *This graph has changes not saved or exported. Close it, and they are lost.* | You are closing a Graph window you drew or changed here and did not save or export. See [Closing a window that holds work](#windows/closing) | **Keep open** and save or export it, or **Close anyway** |

### Restoring the last workspace {#workspace-restore-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Will not open now:** with *Your account cannot open this window now.* | In the restore offer: your account no longer has the access the window needs, or it is view-only. See [Windows that will not open now](#windows/will-not-open) | Restore the rest; ask your administrator if you need it |
| **Will not open now:** with *All analysis sessions are in use.* | In the restore offer: each Source window needs a free analysis session | Free a session first, or restore the rest and open it again later |
| **Will not open now:** with *Over the limit: up to 3 Source windows can be open at a time.* or *Over the limit: up to 5 Graph, Chart and Table windows can be open at a time.* | In the restore offer: windows already open count towards the limits | Close some windows first, or restore the rest |
| **Workspace restored in part**: *Not restored: ….* (for example *Not restored: Graph, Evidence 7 (your account cannot open this window now).* or *Not restored: a Source window (all analysis sessions are in use).*) | After **Restore**: the windows named did not come back, each with its reason | Open them again by hand once you can |
| **Source window not reattached**: *The Service did not reattach … (…): opened as new windows with their setup. Connect and build the dataframe again.* | The Service refused to attach those Source windows to their earlier sessions, for the reason in brackets | Connect and make the dataframe again |

### Help {#help-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Manual not downloaded**: *The manual could not be prepared. Try again.* | **Download manual** could not make the PDF in your browser | Choose **Download manual** again; if it fails again, reload the page. See [Downloading the manual](#about-this-manual/download-manual) |

## The system panel {#system-panel-messages}

See [The system panel](#workspace/system-panel).

| Message | Meaning | What to do |
|---|---|---|
| *The Service’s day counts could not be read: these are counted from the tasks the app holds.* | Under a task chart: the Service's daily counts could not be read | The chart still shows what the workspace holds; choose **Refresh system panel** later |

### Administration cards {#system-panel-admin-messages requires=users:manage}

| Message | Meaning | What to do |
|---|---|---|
| **Refused**, with the Service's reason under it, or *The Service refused this read.* | On the **Users** or **xVigilance feed** card: the Service refused to give the figures to your account | Ask an administrator to check the account's privileges |
| **Could not be read** | On the same cards: the Service did not answer, or its answer could not be read | Choose **Refresh system panel**; if it stays, check the Service |

### The external access banner {#external-access-banner-messages requires=users:manage,config:write}

| Message | Meaning | What to do |
|---|---|---|
| **External access could not be checked**: *… Last tried at HH:MM; it is tried again every minute.* (the Service's reason first, when there is one) | Two reads of the state of external access failed in a row; the state read before is not shown. See [The external access banner](#workspace/external-access-banner) | Nothing to do: it goes once a read succeeds. If it stays, check the connection to the Service |

## Presentation {#presentation-messages}

See [Presentation](#presentation).

| Message | Meaning | What to do |
|---|---|---|
| *Saved “…” in this browser.* | In **Boards**: the board was saved | Nothing to do |
| *The board could not be saved in this browser.* | The browser refused to keep the board | Free space in the browser, or allow it to store site data, then save again |
| *Replace the saved board “…”? Only one board is kept for this domain.* | **Save board** when a board is already saved for this domain | **Replace** to save over it, or **Keep it** |
| *Saved window unavailable. Choose a replacement above.* | In a pane of an opened board: its saved window could not be reopened; **Source issues** lists it as **Saved window unavailable** | Choose another window for the pane |
| *The graph preview could not be loaded.* | In a Graph pane: the graph could not be shown | Reload the graph in its window, then choose **Refresh sources** |
| *No graph data is visible.* | In a Graph pane: its Graph window shows nothing now | Load or show data in the Graph window |
| *Waiting for the Graph window…* | In a pane: its Graph window has not shown its graph yet | Wait a moment |
| *No pane shows a graph.* | The tooltip of the greyed **Refresh sources**: only empty panes, or panes without a graph | Choose a Graph window for a pane |
| *No pane shows a graph that can be refreshed now: snapshots, graphs changed here and graphs still loading are skipped.* | The same tooltip: every graph shown is skipped | Nothing to do. See [Refreshing the sources](#presentation/refresh) |
| *Wait until the refresh ends.* | The same tooltip, while a refresh is under way | Wait |

## The Source window {#source-messages requires=source:create}

Messages from the Source window appear as a notification at the corner of the screen, with a short heading in bold (shown first below), or in red on the page itself. Texts that explain a greyed button appear when you point to it. See [The Source window](#source-window), [Getting the data in](#source-input), [Preparing the dataframe](#source-dataframe) and [Running and watching the run](#source-run).

### Opening, the start page and connections {#source-start-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Session is not ready yet.* | Linkx has not finished starting your session | Wait a moment, then choose **Source** again |
| *Not allowed to open a source window (sign-in expired or missing source:create). Refresh and try again.* | The Service refused to open a Source session | Refresh the page; if it stays, ask your administrator |
| *Source window could not be initialized.* (or *The Service opened no Source session.*, *Main session is not initialized.*, or the Service's refusal in Linkx's words) | The Service could not open a session | Try again later |
| *That window number is still in use on the Service. Try again.* | The Service has not yet released an earlier window; Linkx already tried 5 times | Try again in a moment |
| **Source window limit reached**: *You can have up to 3 Source windows open at a time. Close one to open another.* | 3 Source windows are open; the newest comes to the front | Close one, or use one that is open |
| **Analysis session limit reached**: *All 3 analysis sessions are in use (…). Wait for a task to finish, stop or release one in the Tasks window, or close a Source window.* | Source windows, background runs, quick or alert analyses and kept sessions hold all 3; Tasks opens by itself | Close a Source window, or stop or release a task in Tasks |
| *All analysis sessions are in use.* | The Service refused a new session for the same reason | As above |
| **Permission denied**: *You need … to use source windows.* | Your account lacks `source:create` | Ask your administrator |
| **Permission denied**: *You need … to ….* | Your account lacks the right for that action, for example *You need batch:upload to prepare the dataframe.* | Ask your administrator |
| **Session copied**: *The source session id was copied to the clipboard.* | The window ID is on the clipboard | Paste it where you need it |
| **Copy failed**: *The session id could not be copied from this browser context.* | The browser does not allow the copy | Read the ID on the Session chip and type it |
| *No window ID yet: the Service is still opening this window's session.* | **Copy window ID** is greyed while the chip reads **Pending** | Wait for the ID |
| *Source session is not ready yet.* | The window has no window ID yet | Wait until the Session chip shows it |
| *No input your account can use is chosen. Choose another input.* | **Continue** on the first page is greyed | Choose another input |
| *Your account cannot disconnect, so this window keeps its current connection. Open a new Source window to use another input.* | The input would need the current connection closed, and your account may not disconnect | Open a new Source window |
| **Storage disconnected**, **ClickHouse disconnected** or **Broker disconnected**: *The previous connection was closed because a different input type was selected.* | You changed to another kind of input | Nothing to do |
| **Storage disconnect failed** (or **ClickHouse**, **Broker**, **Source**): *The previous connection could not be closed on the Service: …* | The Service did not close the old connection | Usually nothing; if the next connection fails, close the window and open a new one |
| **Cancelled**: *The running action was stopped.* | You pressed [[Esc]] or clicked the busy screen | Start the action again when ready |
| *Disconnected: the domain changed. Connect again to use the new domain.* | You cancelled the reconnect after a domain change | Press **Connect** |
| **Source connected**: *The source connection is ready.* | The source is connected | Continue |
| **Source disconnected**: *The source connection was closed.* | The source was disconnected; the graph tool too, and the window went back to the first step | Connect again, or choose another input |
| **Source connection failed** / **Source disconnect failed** | The Service refused, with its reason | Check the values; see the messages below |
| *Connection failed. Please check the values and try again.* / *Connection failed!* | The source refused or did not answer | Check the address, port or topic, and try again |
| *Could not disconnect source. Try again.* / *Missing session.* | The Service did not disconnect | Try again; if it stays, close the window |
| *The source is not connected (or not at that address). Connect it, then try again.* | The Source window has no live connection | Connect the source, then try again |

### The domain {#source-domain-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Domain switched**: *The session now uses the … domain. Storage path and defaults were updated.* | The domain changed from the Storage page | Nothing to do |
| **Domain switch failed**: *Could not switch to ….* / *Failed to switch the domain. Please try again.* (or the Service's reason) | The Service did not switch | Try again, or switch in Configuration ▸ System |
| *You need config:write to switch the domain.* | Your account may not switch domains | Ask your administrator |
| **Reconnected to …**: *The session domain changed, so the storage connection was re-established with the … endpoints (…). Previous search results were cleared.* | The window connected again with the new domain's settings | Search again |
| **Disconnected after domain change**: *The session moved to the … domain and the storage could not reconnect (…). Review the values and connect again.* | The new domain's settings did not connect | Check the values and press **Connect** |
| *Domain changed to …. This run keeps the configuration it was sent with; the change applies to the next one.* | A log line: the domain changed while a run was going | Nothing to do |

### The graph tool {#source-tool-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Tool connected**: *The tool is ready for this source window.* | The graph tool is connected | Continue |
| **Tool disconnected**: *The tool connection was closed.* | The graph tool was disconnected; the window went back to the first step | Connect it again to continue |
| **Tool connection failed** / **Tool disconnect failed** | The Service refused, with one of the reasons below | See the reason |
| *Connect the source first, then connect the tool.* / *Connect the source first.* | The tool can be connected only once the source is | Connect the source |
| *Tool URL is required.* / *Tool username is required.* / *Tool password is required.* | A field of the **Tool integration · Neo4j** panel is empty | Fill it in |
| *… was not connected automatically: complete its URL (or username, password), then connect the tool.* | The saved tool settings lack a value | Complete it in the panel, then press **Connect tool** |
| *Could not connect to Neo4j. Check the connection details and try again.* | The graph tool did not answer | Check the URL and port in the panel or in Configuration ▸ Tools |
| *Enter the Neo4j password: none is saved for this host yet.* | No password is saved for this address | Type the password |
| *Enter the Neo4j password: the saved one is not for this host.* | The saved password belongs to another address | Type the password for this address |
| *The saved Neo4j password was not accepted. Enter the password.* | The database refused the saved password; the field is emptied | Type the current password |
| *Please enter the Neo4j password again.* | The Service needs the password again | Type it |
| *Please complete the required connection fields.* | A connection field is empty | Fill in every required field |
| *Session mismatch. Refresh and try again.* | The window and the session no longer match | Refresh, then try again |
| *Connected check passed, but the session could not save the connection. Try again.* | The tool answered, but the Service did not keep the connection | Press **Connect tool** again |
| *The graph tool comes from the session configuration and cannot be changed here.* | The **Tool** list is always greyed | Change the tool in Configuration ▸ Tools |

### Upload {#source-upload-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Select 25 files or fewer.* | Too many files in one selection | Choose fewer files |
| *Not staged: … (not a supported file type), … (over 50 MB). Nothing from this selection was staged.* | Each file named was refused, so the whole selection was | Leave those files out, or use CSV, JSON, Parquet or XLSX files of up to 50 MB |
| *Total staged upload size must be 50 MB or less.* | The files together are over 50 MB | Choose fewer or smaller files |
| *This selection replaced the … staged before.* | A new selection replaces the files staged before; it does not add to them | Choose all the files you want in one selection |
| **Upload failed**: *The dataset could not be uploaded.* (or the Service's reason) | The Service refused the files | Check the files, then press **Continue** again |
| *The staged files are no longer available. Select them again.* | The browser no longer holds the files, for example after a reload | Stage them again |
| *You need batch:upload to upload files.* | Your account may not upload | Ask your administrator |
| *Stage at least one file* | **Continue** is greyed: nothing is staged | Drop or choose files |

### Storage and search {#source-search-messages}

| Message | Meaning | What to do |
|---|---|---|
| *A custom storage target is set, so it was not connected automatically. Open the connection form (chevron in the header) to review it.* | **Use Default** is off | Open the form and press **Connect** |
| *No default storage address is configured, so the storage was not connected automatically. Open the connection form (chevron in the header) to review it.* | The session configuration has no storage | Save it in Configuration, or untick **Use Default** and enter one |
| *No default storage address is configured. Untick "Use Default" and enter one.* | **Connect** with **Use Default** and no saved address | Untick **Use Default** and type the address |
| *Automatic connection to the default storage failed: …. Open the connection form (chevron in the header) to review it.* | The saved storage did not connect | Check the values in the form and press **Connect** |
| *Storage address is required.* | HDFS **Connect** with **Use Default** off and no address | Type the **Storage address** |
| *Enter the ClickHouse address.* | ClickHouse **Connect** with no address | Type the **ClickHouse address** |
| *The HTTP port must be a number between 1 and 65535.* / *The RPC/Web port must be a number between 1 and 65535.* | The port is not valid | Correct the port, or leave it empty |
| *Enter the port either in the address or in the port field, not both.* | The port is given twice | Remove one |
| *Storage address contains unsupported characters.* / *ClickHouse address contains unsupported characters.* | The address holds characters that cannot be sent | Correct the address |
| *Enter the storage address.* | The Service's own text for a missing address. The window checks first, so you normally see one of the two messages above | Type the address |
| *The storage could not be reached, or it refused the Service's login. Check the address, or try again later.* | ClickHouse did not answer, or did not let the Service in | Check the **ClickHouse address**; if it is right, ask an administrator |
| *This address cannot be used: a local or link-local host is not allowed.* | The address points to the Service's own computer | Use the storage server's real address |
| *Your account cannot connect a storage.* | The HDFS / ClickHouse choice is greyed | Ask your administrator |
| *The storage cannot change while this window is connecting, searching, making a dataframe or running.* | The HDFS / ClickHouse choice is greyed while busy | Wait for the action to end |
| *Your account cannot disconnect, so this window keeps its current storage. Open a new Source window to use another one.* | The other storage would need the connection closed | Open a new Source window |
| *Choosing ClickHouse closes the HDFS connection.* | A reminder on **ClickHouse** while HDFS is connected | Nothing to do |
| **ClickHouse disconnected** / **Storage disconnected**: *The HDFS connection was closed because ClickHouse was chosen.* (or the reverse) | Changing the storage closed the other connection; its results and picks were cleared | Connect the new storage |
| *Disconnect to change the storage target.* | The storage fields are locked while connected | Press **Disconnect** first |
| *Your account cannot disconnect. Open a new Source window to use another storage target.* | The fields are locked and your account may not disconnect | Open a new Source window |
| *Type a keyword to search the storage files.* | The HDFS search needs a keyword (ClickHouse searches without one) | Type a keyword |
| *No files matched "…"* (or *… on …*) / *No files found.* | The search found nothing | Try another keyword or date |
| *No tables found.* | The ClickHouse search found nothing | Try another name or date, or leave the search empty |
| **No storage files found**: *Searched in …* | Shown to administrators: where the Service looked | Check the storage path in Configuration |
| **Search failed**: *The storage search failed. Please try again.* (or the Service's reason) | The search did not run | Try again |
| *Select at least one file* / *Select at least one table from the ClickHouse search.* | Nothing is ticked | Tick at least one |
| *Type a keyword to search.* | The Elasticsearch search needs a keyword | Type a keyword |
| *Strict search needs a column: pick one, then search.* / *Strict Elasticsearch search requires selecting a search column.* | A strict search needs a column | Pick one in the column list |
| *No strict search columns are configured for the … domain (Configuration → Connections → Search).* (or *fuzzy*) | The domain has no search columns of that kind | Ask for them to be set, or use the other search mode |
| *The start date must be on or before the end date.* | The date range is reversed | Swap the dates |
| *The date range is not accepted. Use YYYY-MM-DD, with the start on or before the end.* | The Service refused the dates | Correct the dates |
| *No results matched "…" in …* / *No results found.* | The Elasticsearch search found nothing | Try another keyword, column or dates |
| **Search failed**: *The Elasticsearch search failed. Please try again.* | The search did not run | Try again |
| *Select at least one search result* / *Select at least one Elasticsearch result.* | Nothing is ticked | Tick at least one result |
| *A custom broker target is set, so it was not connected automatically. Open the connection form (chevron in the header) to review it.* | **Use Default** is off on the broker page | Open the form and press **Connect** |
| *No default Kafka address and topic are configured, so it was not connected automatically.* (or *address is*, *topic is*; or *No default REST API address is configured…*) | The session configuration lacks the broker | Save it in Configuration, or untick **Use Default** and enter the values |
| *… Untick "Use Default" and enter the connection values.* | **Connect** with **Use Default** and a missing saved value | Untick **Use Default** and type the values |
| *Automatic connection failed: ….* | The saved broker did not connect | Check the values and press **Connect** |
| *Broker/API address is required.* / *Kafka topic is required.* | A broker field is empty | Fill it in |
| *Kafka topic can only contain letters, numbers, dots, underscores, and hyphens.* | The topic holds other characters | Correct the topic |
| *Wait until the broker connection has finished.* / *The broker type cannot change while a run is going.* / *Disconnect to change the broker type.* | **Apache Kafka** / **REST API** is greyed | Wait, or press **Disconnect** first |
| *Your account cannot disconnect. Open a new Source window to use another broker type.* (or *broker target*) | The broker is locked and your account may not disconnect | Open a new Source window |
| *Disconnect to change the broker target.* | **Use Default** is locked while connected | Press **Disconnect** first |
| *Connect to the storage* / *Connect the broker* / *Connect the source* | **Continue** is greyed: not connected | Connect first |

### The dataframe {#source-dataframe-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Dataframe created**: *… rows · … columns ready for analysis.* (and *With … column(s) mapped by you.*) | The dataframe is made | Choose the action |
| **Some sources could not be read**: *… The dataframe holds the others only.* | Some files, tables or results could not be read; the message names them | Check those named, or leave them out |
| **Dataframe not created**: *The dataframe could not be created from this source. Please check it and try again.* / *The dataframe could not be created right now. Please try again in a moment.* (or the Service's reason) | No dataframe was made | Check the input, then press **Continue** again |
| **Dataframe not made again**: *… The dataframe you had is kept.* | **Map columns** ▸ **Make it again** failed; the earlier dataframe and the Dataframe step stay | Read the reason; try again later, or run the dataframe you have |
| **Cancelled**: *The dataframe was not made again; the one you had is kept.* | You cancelled **Make it again** | Nothing to do |
| *Nothing is selected to make a dataframe from.* | No file or record is chosen | Choose at least one |
| *Selected dataframe sources failed. No partial dataframe was saved.* | A ticked table or file could not be read; the message names it and says why | Untick it, or fix what the message says, then press **Continue** again |
| *The source has no data for this run.* | The chosen input is empty | Choose another input or period |
| *The dataframe was made under …, and the domain is now …. Create it again to analyse it under the new one.* | The domain changed while the dataframe was being made | Make the dataframe again |
| *You need batch:upload to prepare the dataframe.* / *Your account cannot prepare dataframes.* | Your account lacks `batch:upload` | Ask your administrator |
| *Your account cannot run analyses.* | The run button is greyed: your account lacks `analysis:run` | Ask your administrator |
| *This dataframe was made under …; the session is on …. Switch back to analyse it, or go back and create it again.* | The session's domain changed after the dataframe was made; the run button is greyed | Switch back, or make the dataframe again |
| *The column mapping has changed since this dataframe was made. Go back and create it again to use the new one.* | The configuration's mapping changed; the run button is greyed | Go back and make the dataframe again |
| *The dataframe is no longer valid: go back to make it again.* | The input changed after the dataframe was made | Go back and make it again |
| *Choose what the run does.* / *To continue: …* (*Select a source column*, *Select a target column*, *Pick different source and target columns*, *Select a rule to apply*) | The action is not complete | Do what it names |
| *Not offered for this dataframe* | The action is greyed for this data | Choose another action |
| *Not used by Source / Target Mapping* | **Open configuration** and **Rules library** are greyed for this action | Nothing to do |
| *The relationship must start with a letter and use letters, digits or underscores.* | The **Relationship label** is not accepted | Correct it |
| *The rule "…" is not available for this data. Choose another.* (or *The rule is not available for this data.*) | The rule does not fit this domain's data | Choose another rule |
| *Nothing has changed since the dataframe was made.* | **Make it again** in **Map columns** is greyed | Change a mapping first |
| *The column … is used for two fields. A column can fill one field only.* | Two fields have the same column | Choose another column for one of them |
| *At most 50 columns.* | Too many columns mapped | Map fewer |
| *Not a column of this data: ….* / *Not a field of the domain: ….* / *Two columns were given for the same field: ….* | The Service refused the mapping; the dataframe is kept | Correct the mapping in **Map columns** |
| *The data has this field already: …. A mapping may only fill a field that is missing.* | A mapping may only fill a missing field | Remove that row |
| *Your account may not map columns for a dataframe (mapping:override).* | Your account may not map columns | Ask your administrator |
| *The mapping was not accepted: at most 50 columns, names of at most 128 characters.* | The mapping is over a limit | Map fewer columns, or shorter names |
| *The Service gave no column names for this dataframe* | **Filter** (or **Add condition**) is greyed | Make the dataframe again; if it stays, the filter cannot be used for this data |
| *A filter takes up to 20 conditions.* | **Add condition** is greyed at the limit | Remove a condition, or use **is one of** |
| *Nothing is filtered yet, so there is nothing to count.* | **Count rows** is greyed | Set a filter first |
| *At least one column must be kept.* | Every column is stripped | Keep at least one |
| *"…" is used by the chosen action and cannot be stripped.* | A Source / Target Mapping column was stripped | Keep it, or choose other columns |
| *"…" is part of your column mapping and cannot be stripped.* | A column of your own mapping was stripped | Keep it, or change the mapping |
| *"…" is read by the domain’s rules and cannot be stripped.* | A field the domain's rules read was stripped (Link Analysis) | Keep it, or choose another action |
| *Condition n: choose a column.* / *Condition n: enter a value.* / *Condition n: enter both values.* / *Condition n: enter one or more values, separated by commas.* | A condition is not complete | Complete it, or remove it |
| *Condition n: "…" is stripped; keep it or remove the condition.* | The condition uses a stripped column | Keep the column, or remove the condition |
| *Condition n: … values; at most 50 can be sent. Split them over several conditions (match any).* | The list has more than 50 values | Split it over several conditions and choose **any condition** |
| *Condition n: a value is longer than 200 characters.* | A value is too long | Shorten it |
| *Condition n: "…" is not a number or a date (YYYY-MM-DD).* | A comparison needs a number or a date | Correct the value |
| *Condition n: both values must be numbers, or both dates.* / *Condition n: the first value is larger than the second, so no row can match.* | **is between** is not right | Correct the two values |
| *"…" is stripped; it cannot also be checked for empty values.* | A stripped column is also ticked under empty values | Untick one |
| *The Service cannot preview this filter; it is applied when the stream starts.* | **Count rows** has no answer for this filter | Apply it anyway; Tasks shows the rows analysed |
| *A live (broker or API) source cannot be previewed; the filter is applied to each batch.* | **Count rows** does not work on live data | Apply the filter; it acts on each batch |
| *The preview failed.* (or the Service's reason) | **Count rows** did not get an answer | Try again |
| *Dataframe filter: …* | The filter no longer fits when the run starts, for example a mapping column is now stripped | Open **Filter** and correct it |

### The run and its log {#source-run-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Realtime stream blocked**: *Connect Neo4j successfully for session … before starting realtime.* | A live run needs the graph tool connected | Connect the tool, then run |
| *The dataframe is no longer valid (its input changed). Create it again first.* | The dataframe changed before the run could start | Go back and make it again |
| *You need analysis:run to run the analysis.* | Your account may not run analyses | Ask your administrator |
| **Streaming could not start**: *The streaming request failed. Please try again.* | The request did not reach the Service | Try again |
| *The stream did not initialize. Check the selected action and try again.* | The Service did not accept the run | Check the action, then try again |
| *Streaming request is missing required session state.* / *Streaming settings were incomplete.* / *Unsupported action.* | The Service refused what was sent | Go back to the dataframe, check the action, and run again |
| *Neo4j is not connected for this session.* | The graph tool is not connected | Connect the tool, then run |
| *The stream job failed before it started.* (or the Service's reason) | The queued job failed | Check the log, then try again |
| *An analysis of this Source window is going. Wait for it, or terminate it first.* | One run per window | Wait, or press **Terminate** |
| *A running analysis is stopped with Terminate.* | This action does not stop a running analysis | Use **Terminate** |
| *The dataframe was made under … Switch back to it, or create the dataframe again.* | The Service refused the run: the domain changed | Switch back, or make the dataframe again |
| *The domain's column mapping has changed since the dataframe was made. Create the dataframe again.* | The Service refused the run: the mapping changed | Make the dataframe again |
| *Start request cancelled. Closing the stream session on the Service.* | You cancelled the start; the task ends as terminated, *Start request cancelled.* | Run again when ready |
| *Contact with the job was lost. The run goes on; its end comes from the Service.* | The window could not reach the queued job for 45 seconds | Follow the run in Tasks |
| **Run failed** / **Run stopped**: *The run failed on the Service.* / *The run was stopped on the Service.* (or the Service's reason) | The run ended outside the window, on the Service or from Tasks | Read the log, then go back and run again if needed |
| **Stream terminated**: *The stream was stopped on the Service.* | **Terminate** worked | Nothing to do |
| **Terminate this run?**: *The Service stops the run now. It cannot be resumed; Restart runs it again from the start.* (a live run: *The Service stops the run now. It cannot be resumed.*) | **Terminate** asks first | **Terminate** to stop it, or **Keep running** |
| **Stop not confirmed**: *No running stream was found for this session. The run may still be going. Check it in Tasks.* / *The stream state could not be updated. The run may still be going. Check it in Tasks.* | The Service did not confirm the stop; the window shows **stop not confirmed**, not terminated, and the task goes on | Check the run in Tasks, or press **Terminate** again |
| *Stop not confirmed: the run may still be going. Check it in Tasks.* | The footer after a stop the Service did not confirm | Check the run in Tasks, or press **Terminate** again |
| *You need analysis:run to terminate the analysis.* | Your account may not stop runs | Ask your administrator |
| *Log stream error.* | A log line: the live log had a problem | Usually nothing: the log goes on after a reconnect |
| *The oldest … lines were dropped: this log and its download hold the newest … only.* | The window keeps the newest 5,000 lines | Nothing to do: the Tasks window holds the same lines, so the oldest ones cannot be shown again. Download the log early in a long run if you need its start |
| *Showing the last 2,000 of … lines. Download the log for all ….* | Only the last 2,000 lines are shown | Press **Log** to download them all |
| *No log to download yet* | **Log** is greyed: no lines yet | Wait for the run to start |
| *Run an analysis first to link its graph* | **Link to Graph Window** is greyed: no run yet | Start a run |
| *Starting… the graph can be linked in a moment* | The run has not started on the Service yet | Wait, then link |
| *This run's graph can no longer be linked from here: open it from Tasks* | The run was terminated or failed | Open the graph from Tasks |
| *Asking the Service…* / *Checking the Service for a free seat…* | **Keep running while I'm away** is waiting for an answer | Wait |
| *Available once the Service has accepted the run.* / *Available once the run has started.* | The switch is greyed until the run is running | Wait |
| *No seats are offered now: the workers are needed for running work.* / *No seat is free now: running work comes first. Try again later.* | No seat can be had now | Try again later; keep the page open meanwhile |
| *The Service does not offer this yet.* / *The Service could not be asked for a seat.* | Seats cannot be asked for | Keep the page open while the run goes |
| *The run has ended.* / *The Service did not confirm it.* / *The Service refused the seat.* | The switch could not be changed | Check the run in Tasks |

### Closing and reloading {#source-close-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Analysis still running** | You are closing a window with a run going | **Keep running in background**, **Stop analysis**, or keep the window open |
| **Save this run first?** | You are closing a window with a finished run not saved as evidence | **Save as evidence**, **Close without saving**, or **Cancel** |
| **Close and lose this run’s graph?** | You are closing a window with a finished run, the Service has not said it keeps its graph, and your account cannot save evidence | **Close anyway**, or **Cancel** |
| **Saved as evidence** | The run was saved; the window closes | Nothing to do |
| **Saved without its graph**: *… The Source window was left open.* | The evidence was saved, but its graph could not be kept | Look at the graph while the window is open, or save it another way |
| **Session not closed**: *The Service did not confirm closing the session of …. It may still count as an analysis session in use.* | The window closed, but the Service did not confirm | Check the sessions meter; if a session stays taken, try again later or ask your administrator |
| *Source window closed: the stream keeps running in the background.* | A log line of a run kept in the background | Follow it in Tasks |
| *Stopped when its Source window was closed.* | The task's reason after **Stop analysis** | Nothing to do |
| **… completed**: *…. Its session is kept for its graph: save it or release it in Tasks.* | A background run completed | Save it with its graph, or release its session in Tasks |
| **… failed** / **… stopped** | A background run ended without completing | Open it with **View task** |
| **Source windows kept**: *Back with their work on the Service: … (source connected, dataframe ready, Neo4j connected, its run followed again).* | A restore brought the windows back with what the Service held | Carry on; a window with a run still going shows it again, with **Terminate** |
| *Back after the reload: following the run that is going on the Service.* | A log line: the restored window took up its run that is still going | Nothing to do |
| *Back after the reload: a stop of this run was asked and the Service is ending it.* | A log line: the run was being stopped when the page reloaded | Wait for it to end |
| **Run already going**: *This window already had a run going on the Service. It is followed here; Terminate stops it.* | **Analyze** was pressed while this window's run was still going on the Service; no second run was started | Follow the run, or stop it with **Terminate** |
| **Source window data gone**: *The Service no longer held …: opened as new windows with their setup. Connect and build the dataframe again.* | The Service no longer had those windows | Connect and make the dataframe again |
| **Source window not reattached**: *The Service did not reattach … (…): opened as new windows with their setup. Connect and build the dataframe again.* | The Service refused to reattach those windows, for the reason in brackets | Connect and make the dataframe again |
| **Workspace restored in part**: *Not restored: a Source window (all analysis sessions are in use).* (or another window and reason; see [Restoring the last workspace](#messages/workspace-restore-messages)) | A window could not come back | Free a session and open a new Source window |

## Quick analysis

| Message | Meaning | What to do |
|---|---|---|
| *This is over the limits of a quick analysis.* | Over 5 MB, over 20,000 rows, or more than the allowed period | Use a Source window for larger data |
| *The file is over 5 MB. Use a Source window for larger files.* | The file is too large | Use a Source window |
| *No storage file was written in the last hour, so there is nothing to read.* | The storage has nothing recent | Choose another input, or use a Source window with a date range |
| *This domain's storage has no date column with a time of day, so it cannot be kept to the last hour. Use a Source window.* | The last hour cannot be read from this storage | Use a Source window |
| *This session has no storage address. Set the storage in Configuration first.* | No storage is configured | An administrator sets it in Configuration ▸ Connections |
| *The storage could not be listed or read. Check it in a Source window, or try again later.* | The storage did not answer | Check it in a Source window, or try later |
| *Your account cannot run analyses, so the quick analysis is not offered here.* | In the quick analysis panel: your account may not run analyses, so the panel offers no analysis | Ask your administrator if you need to |
| *Your account cannot read batch sources.* / *Your account cannot upload files.* / *Your account cannot read batch sources or upload files.* | The button that starts the run is greyed: the input chosen needs a privilege your account lacks; its tooltip and the panel's status line say so | Choose another input, or ask your administrator |
| *Choose a file or a source.* | No input is chosen yet; the run cannot start | Choose a file or a source |
| *The quick analysis could not be started.* (or the Service's reason) | The run did not start | Check the input and try again; if it stays, use a Source window |
| *The data could not be read.* (or the Service's reason) | The file or the source could not be made into data for the run | Check the file or the source, then try again |
| **Stop the quick analysis?**: *It ends at once. Its results so far stay in Tasks.* | **Stop** asks first. See [Stopping a run](#quick-analysis/stopping) | **Stop**, or **Keep running** |
| *Waiting for the Service to confirm the stop.* | The tooltip of **Stopping…** while the Service confirms | Wait |
| *Stop not confirmed: the run may still be going. Check it in Tasks.* | In the panel: the Service did not confirm the stop | Check the run in Tasks, or press **Stop** again |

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

## Tasks {#tasks-messages requires=graph:create}

Messages from the Tasks window appear in the window itself, as a question before an action, or as a notification at the corner of the screen with a short heading in bold (shown first below). Texts that explain a greyed button appear when you point to it. See [Tasks](#tasks), [A task in detail](#tasks-task) and [Keeping runs and their results](#tasks-keeping).

### The task list {#tasks-list-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Loading tasks…* | The list is being loaded from the Service | Wait |
| *The task list could not be loaded from the Service.* | The list did not load. After a change of **Scope** or **Archived**, the choice goes back to what it was | Try again in a moment; if it stays, tell technical support |
| *The task list could not be refreshed. What is shown may be out of date.* | A new load of the list failed; the tasks shown are from the last load | Read the list with care; change **Scope** or **Archived** to load it again |
| *Your account cannot see every analyst’s tasks.* | The Service refused **All tasks**; **Scope** goes back to **My tasks** | Ask an administrator if you need it |
| *The Service refused the archived tasks for your account.* | The Service refused the list with **Archived** ticked; the box is unticked again | Ask an administrator if you need it |
| *Showing the latest 50 of … tasks.* | Pointing at the **History** count: the Service holds more tasks than the newest 50 loaded | Nothing to do |
| *No analysis tasks yet* | You have no runs in the list | Start a run from a Source window, the quick analysis panel or an STR alert |
| *No session is kept. A background run that completes is listed here until you save it with its graph or release it.* | The **Kept** filter is empty | Nothing to do |
| *No run in this list was made with own columns or an own column mapping.* | The **Own settings** filter is empty | Nothing to do |
| *No run in this list is saved as evidence.* | The **Saved** filter is empty | Nothing to do |
| *No tasks match this filter.* | The chosen filter holds no task | Choose another filter |
| **No task selected**: *Pick a task from the list to see its details.* | The open task is not in the chosen filter, or nothing is chosen yet | Choose a task in the list |
| **Clear … finished tasks?**: *This clears finished tasks in every filter, not only the one shown. Tasks the Service keeps come back when the list loads again.* | The question before **Clear finished tasks** | **Clear** to clear them, **Keep** to leave them |
| *No finished tasks to clear.* | **Clear finished tasks** is greyed: every task is running or keeps its session | Nothing to do |

### A task {#tasks-task-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Available once the analysis has started on the Service.* | **Show graph** is greyed: the run has not started | Wait for the first log lines |
| *Starting… the graph can be linked in a moment* | **Show graph** is greyed: the run has only just started, or is queued | Wait: it comes on by itself |
| *The Service kept its graph for 24 hours, and no longer has it.* | Why the run's graph can no longer be had (in **Save as evidence**) | Run it again, or open it from saved evidence |
| *This run was not made in this page, so its graph can no longer be reached.* | The run came from an earlier page or another tab | Open it from saved evidence, or run it again |
| *Its Source window has run again since, so its graph can no longer be told apart.* | The same Source window ran again | Use the newer run, or run the older one again |
| *Its session was released, so its graph can no longer be reached.* | The run's kept session was released | Run it again |
| *Its Source window is closed, so its graph can no longer be reached.* | The run's session went with its window | Run it again; next time keep it running in the background, or save it as evidence first |
| **Terminate this run?**: *The Service stops the run now. It cannot be resumed.* | You pressed **Terminate** | **Terminate** to stop it, **Keep running** to leave it going |
| *This run cannot be stopped from here.* | **Terminate** is greyed: the run cannot be stopped from here (an STR alert's run, or a run whose task list has not loaded yet) | Stop it where it was started, or wait for the list to load |
| **Stop not confirmed**: *The Service did not confirm the stop: the run may still be going.* | The stop was sent, but the Service did not confirm it. The task is not marked stopped | Press **Terminate** again, or check the task later |
| *Stop not confirmed: … The run may still be going. Terminate it again, or check it later.* | Under the task's title: the Service's reason why a background run or quick analysis was not stopped | Press **Terminate** again, or check the task later |
| *Stop not confirmed: no running stream was found for it in this page. The run may still be going on the Service.* | Under the task's title: this page had no running stream to stop | Check the task later; it shows how the run ended once the Service says so |
| *The run could not be stopped.* (or the Service's reason) | Under the task's title: a run from an earlier page or tab was not stopped | Press **Terminate** again |
| *The stream end could not be confirmed.* | A log line: the stop was not confirmed | As above |
| **Release this run’s session?**: *Its graph can then no longer be shown or saved, unless the Service keeps it.* | You pressed **Release session** | **Release** to free the session, **Keep** to keep it |
| *This task has no log lines yet.* / *This task has no log lines.* | **Download log** is greyed: there is nothing to save | Wait for the first line |
| *The oldest … lines were dropped: this log and its download hold the newest … only.* | The task's log keeps only its newest lines | Download the log during long runs if you need every line |
| **Log saved from this page**: *The Service’s whole log could not be read, so the lines kept here were saved.* | **Download log** could not read the run's whole log from the Service | Nothing to do; the file holds the newest 5,000 lines |
| *Showing the last 2,000 of … lines. Download the log for all ….* | The log draws its newest 2,000 lines | Press **Download log** to read them all |
| *Waiting for the first log lines…* / *No log lines were recorded.* / *No lines match this filter.* | The log is empty: the run has not written yet, it wrote nothing here, or **Filter log** matches nothing | Wait, or change the filter |

### Reconfirm {#tasks-reconfirm-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Expires soon (…). Save or report it before then.* | The Service will soon expire the task | Save it as evidence or report it before the date |
| *Expired: read-only. Reconfirm it to save it or report it back.* / *Archived: read-only. Reconfirm it to save it or report it back.* | The task is read-only | Press **Reconfirm** (your own tasks only) |
| *Reconfirmed. The Service keeps this task for another … days.* (or *Reconfirmed.*) | The Service took the task back | Save it or report it |
| *The Service did not confirm the reconfirm.* | The Service's answer did not include the task | Press **Reconfirm** again; if the task stays expired, tell technical support |
| *The task could not be reconfirmed.* (or the Service's reason) | The Service refused or did not answer | Try again later |

### Save as evidence {#tasks-evidence-messages requires=evidence:create}

| Message | Meaning | What to do |
|---|---|---|
| *Left empty, the Service names it.* | Under an empty **Title** | Type a title, or leave it to the Service |
| *300 of 300 characters: anything longer is cut.* (or *4,000 of 4,000* for the summary) | The field is full | Shorten the text |
| *Saved as evidence, with its graph (Reports ▸ Service evidence ▸ Analysts).* | Saved, and the Service kept the graph. A kept session is freed | Nothing to do; open it with **Open in Reports** |
| *Saved as evidence (Reports ▸ Service evidence ▸ Analysts).* | Saved; the Service did not say whether it kept the graph | Open it in Reports to check the graph |
| *Saved as evidence. The Service did not say whether it kept the graph, so the run’s session is still held: release it when done.* | Saved; the run's kept session is not freed, as its graph may still be needed | Check the evidence in Reports, then press **Release session** |
| *Saved as evidence, but the Service kept no graph with it (Reports ▸ Service evidence ▸ Analysts).* | You asked for the graph, but the Service kept none | Nothing to do, or run it again and save it with its graph |
| *Saved as evidence, without its graph (Reports ▸ Service evidence ▸ Analysts).* | Saved without the graph, as asked | Nothing to do |
| *The run’s graph cannot be reached right now. Retry, or save without the graph.* | The Service could not take the graph; **Save without the graph** is offered | Press **Save** again, or **Save without the graph** |
| *The Service did not confirm that the evidence was saved. Look in Reports ▸ Service evidence before saving again.* | The answer did not show a saved record | Look in Reports first, so it is not saved twice |
| *The Service does not know this task.* | The Service has no such task | Refresh the list; run it again if needed |
| *The run could not be saved as evidence.* (or the Service's reason, such as *Only a run that finished successfully can be saved.* or *The run has expired. Reconfirm it in Tasks first.*) | The save failed | Do what the reason says, or try again |

### Notices about your runs {#tasks-notice-messages}

| Message | Meaning | What to do |
|---|---|---|
| **… completed**: the input, or *The results are ready.* | A run finished. For a background run: *Its session is kept for its graph: save it or release it in Tasks.* | Choose **View task** to open it |
| **… failed**: the reason, the input, or *The analysis failed.* | A run in the background failed | Choose **View task** to read why |
| **… stopped**: the reason, the input, or *The analysis was stopped.* | A run in the background was stopped | Choose **View task** to read why |
| **A run ended while you were away** (or **… runs ended while you were away**): *… finished.* / *… failed: ….* / *… was stopped: ….* | Runs an earlier page left ended meanwhile; up to 5 are named, then *And … more* | Choose **View tasks** to open them |
| **A run lost its seat**: *… #… goes on while you are here, and stops about 2 minutes after you leave. You can ask for a seat again.* | The Service took back the seat of a run that kept going without you | Keep the page open, or turn on **Keep running while I'm away** again; **View task** opens it |

## The Graph window {#graph-messages requires=graph:create,graph:read,reports:read,reports:read_system,reports:read_evidence}

Messages from the Graph window appear as a notification at the corner of the screen, under the window's title, with a short heading in bold (shown first below). Texts in the window itself, such as an empty canvas or a field's red note, are listed too. See [The Graph window](#graph), [Working on the graph](#graph-canvas), [The Graph side panel and styling](#graph-panel), [Timeline and map](#graph-timeline-map) and [Alerts, pinned evidence and groups](#graph-cards).

### Linking to a Source window {#graph-link-messages requires=graph:create}

| Message | Meaning | What to do |
|---|---|---|
| **Graph link blocked**: *The selected source window could not be found.* | The ID you typed matches no open Source window | Check the window ID or session ID, or pick one of the suggested streaming sources |
| **Graph link blocked**: *The selected source is not actively ingesting or streaming. Start ingestion or streaming first, then try again.* | Only a Source window that is ingesting or streaming can be linked | Start the run or the stream in the Source window, then press **Link** again |
| *Starting… the graph can be linked in a moment* | The run has only just started | Wait a moment, then link |
| **Graph linked**: *Linked to session ….* | The window now follows that session | Nothing to do: the relationship tabs appear when the session reports them |
| **Graph link failed**: *The selected source window could not be linked. Please check the source window and try again.* | The Service refused the link | Check the Source window, then try again |
| **Graph unlinked**: *Source session … was terminated; the graph is kept.* | The run of the linked Source window was terminated | Nothing to do: the graph stays; link again to follow a new run |
| **Graph unlinked**: *Source session … was closed.* | The linked Source window was closed, so the window is reset | Link the window to another source, or open a graph |
| **Graph status update**: *Graph status is temporarily unavailable for this source.* | The live status of the linked session did not arrive | Usually nothing: it comes back by itself. If it lasts, check the Source window |

### Relationship tabs and loading {#graph-loading-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Waiting for relationships from session …* | The linked session has not reported its relationships yet | Wait; **All** loads by itself once they arrive |
| **Graph Empty**: *No graph data found for this session.* | The session has nothing to draw yet | Wait for the run to make links, then choose the tab again |
| **Graph Empty**: *No graph data found for relationship ….* | That relationship has no links | Choose another tab, or **All** |
| **Graph Empty**: *No graph data found for this evidence.* | The saved evidence holds no graph; the window closes | Open the evidence's report in Reports instead |
| **Graph not loaded**: *… The graph shown before is kept.* | A relationship tab could not be loaded; the reason comes first, and the tab before is chosen again | Try the tab again in a moment |
| **Graph not loaded**: *This window shows an earlier run. Its Source window has run again since, so the session now holds the newer run’s graph. Open that run’s graph from Tasks.* | The window belongs to a run that a newer run replaced | Open the newer run's graph from **Tasks** |
| **Could not load the graph**, with the reason (for example *Failed to fetch graph data.*) | The graph did not load | Choose **Retry** |
| *The … request is queued on the Service…* | The Service is busy and will send the graph when it can | Wait; the canvas fills as the parts arrive |
| **No graph to render**: *Open a graph from a report or a task, or link this window to a streaming Source session.* | The window is empty and not linked | Open a graph, link the window, or add entities from the right-click menu |
| **No graph data**: *This run has no relationships to draw. A run whose rows match no rule makes no network.* | The finished run made no links | Run it again with other data or another rule |
| **No graph data**: *Session … has no relationships to draw. A run whose rows match no rule makes no network.* | The linked session came back empty | Choose **Load again** later |
| **Choose a relationship**: *Pick a relationship tab above the canvas (or All) to load the graph.* | The relationships are known but none is loaded | Choose a tab, or **All** |
| **Waiting for the linked session**: *Linked to session …. Its relationships appear as tabs above the canvas once the session reports them.* | The link worked; the session has no relationships yet | Wait |
| **This graph could not be restored** | A window brought back with your workspace did not get its graph back | Open the graph again from Reports, Tasks or My graphs |
| **Graph loading**: *The graph can be edited once it has loaded.* | You right-clicked while the graph was loading | Wait for the graph to load |
| *Your account can view this graph, not change or export it.* | Your account is view-only, so this button or menu item is greyed | Ask an administrator if you need to change graphs |

### Drawing limits and faster drawing {#graph-drawing-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Drawing limit reached**: *… more nodes could not be shown: this renderer draws at most … at once.* | An expand, a path, **Bring to Front**, **Show only these** or a double-click wanted more nodes than this computer may draw | Draw less first (narrow **Nodes shown**, filter or search), or use GPU drawing |
| **Faster drawing available**: *This device can draw large graphs faster with its GPU. You can turn it on in Libraries → Graph rendering, after a short benchmark.* | Shown once on this device, when more than 300 nodes are drawn without the GPU | Choose **Open Libraries** to run the benchmark, or ignore it |
| **GPU benchmark needed**: *GPU graphs show at most … nodes until a short benchmark sets this computer’s own limit.* | GPU drawing is on but this computer has not been measured | Choose **Open Libraries** and run the benchmark |
| **Switched to standard rendering**: *GPU drawing stopped working, so graphs in this tab are drawn without it for now. Your view was kept. To try again: Libraries → Graph rendering → Check again.* | The graphics card failed while drawing | Go on working; to try the GPU again use **Check again** in Libraries ▸ Graph rendering |
| *Showing more than … nodes may be slow.* | More nodes are shown than this computer draws smoothly (the toolbar says **Large view: may be slow**) | Show fewer, or accept slower drawing |
| *Limited to …: the most standard drawing shows at once.* | The **Nodes shown** range asks for more than standard drawing allows (with the GPU: *this computer’s GPU benchmark (Libraries ▸ Graph rendering).* or *a temporary limit, until the GPU benchmark is run (Libraries ▸ Graph rendering).*) | Narrow the range, or use GPU drawing |
| *Kept at …, where your changes were made. Change the range to start again with up to ….* | You edited the graph while more nodes were drawn, so the range stays | Change the range to start again |
| *Hierarchical needs fewer than 300 shown nodes; layered is used instead.* | The hierarchical layout is not offered for this many nodes | Show fewer nodes, or keep the layered layout |
| *Physics stays off with 300 or more shown nodes.* | Physics is turned off for large views | Show fewer than 300 nodes to use it |

### Undo, Redo and Reset graph {#graph-history-messages requires=graph:create}

| Message | Meaning | What to do |
|---|---|---|
| **History**: *Undo and Redo are off for this graph: it holds more than 4,500 entities and links together.* | Shown once a window, at the first change past the limit. Changes are no longer kept as steps | Save to evidence or My graphs, or export, before a change you may want to take back |
| **Reset graph**: *Put this graph’s view back to the defaults: settings, formatting, filters, search, node styles and what is shown. Its entities and links stay as they are. You can undo it.* | The question before **Reset graph** | Choose **Reset**, or **Cancel** |
| **Reset graph**: *The original evidence is drawn. Save to evidence to make it the current version.* | **Back to the original evidence** worked; nothing is saved yet | Choose **Save to evidence** to keep it, or **Undo** |
| **Reset graph**: *The original evidence is archived (older than 180 days): it cannot be drawn or gone back to.* | The first version is no longer kept | Use a later version |
| **Reset graph**: *The original evidence could not be loaded.* | The Service did not send the first version | Try again later |
| **Reset graph**: *This window is not tied to Service evidence.* | The window does not show saved evidence | Nothing to do |

### Saving to STR results, evidence and My graphs {#graph-save-messages requires=graph:create}

The messages of **Save to STR results** are under [STR alerts](#alerts-messages).

| Message | Meaning | What to do |
|---|---|---|
| **Evidence saved**: *…: saved as version ….* | A new evidence version was saved (*, back to the original* when you went back to the first version) | Nothing to do |
| **Evidence not saved**: *The graph has not loaded in full: it cannot be saved.* | Part of the graph is missing | Load the graph again, then save |
| **Evidence not saved**: *… cannot be saved: …. Remove some of it, or save it as a file instead (Export).* | The graph is over the Service's size limit for a version | Delete some of it, or use **Export JSON** |
| **Evidence not saved**: *… was saved by … in the meantime.* | Someone saved a newer version while you worked | Choose in the **Changed elsewhere** question that follows |
| **Changed elsewhere**: *… was saved as version … by … while you worked. Save yours over it as the next version? Theirs stays in the history.* | Two people changed the same evidence | **Keep mine** saves yours as the next version; **No** asks whether to take theirs |
| **Take their version?**: *Version … is drawn here instead, and what you changed in this window is lost.* | Taking the other version replaces your changes | **Take theirs**, or **Not now** to keep working |
| **Evidence**: *Version … is drawn.* | The other person's version is now shown | Nothing to do |
| **Saved to My graphs**: *“…” is saved in Reports ▸ My graphs.* | The graph is saved under its name (*as version …* for a later version) | Open it later from **My graphs** |
| *Give the graph a name.* | The **Name** field is empty | Type a name |
| *This graph cannot be saved: …. Remove some of it, or save it as a file instead (Export).* | The graph is over the size My graphs can keep | Delete some of it, or use **Export JSON** |
| *The graph could not be saved.* | The Service did not save it | Try again |
| **Saved elsewhere**: *“…” was saved as version … in another window while you worked. Save this one over it as the next version? The other stays in its history.* | The same saved graph was saved from another window | **Save mine**, or **Not now** |
| *Wait for the graph to finish loading.* · *The graph has not loaded in full. Reload it before saving.* · *The graph could not be loaded. Reload it before saving.* · *There is nothing on this graph to save yet.* | Why **Save to My graphs** cannot be used yet | Do what the text says, then save |
| *The source analysis is still running. This saves a snapshot of the graph as it is now. Later results will not appear in this saved version.* | The run that feeds the graph is still going | Save now for a snapshot, or wait for the run to end |
| *This graph was loaded while the source analysis was running. Reload it to include any later results before saving.* | The graph may lack what came after it loaded | Reload the graph, then save |
| *This saved graph is empty.* | The graph saved in My graphs holds no nodes | Remove it from **My graphs** |
| **Not every window opened**: *… of the Table and Chart windows saved with this graph did not open: Graph, Chart and Table windows together are limited to 5 at a time. Close one and use Open as table or Open as chart.* | The saved graph came with more windows than may be open | Close a window, then open the table or chart from the graph |

### Opening a graph file {#graph-import-messages requires=graph:create}

| Message | Meaning | What to do |
|---|---|---|
| **Confirm Replace**: *Any unsaved progress will be lost. Continue?* | The file replaces what the window shows | **Continue**, or **Cancel** and save first |
| **Graph imported**: *…: … nodes, … links, … pinned, … saved views.* | The file opened; the pinned items and saved views it carried are named when there are any | Nothing to do |
| **Could not open the graph file**: *… is larger than 50 MB.* | The file is over the size limit | Export less, or split the graph |
| **Could not open the graph file**: *Unsupported file type. Only .json graph files are allowed.* | The file is not a .json file | Choose a graph file exported from Linkx |
| **Could not open the graph file**: *This JSON file could not be read; it may be corrupted.* | The file is not valid JSON | Export the graph again |
| **Could not open the graph file**: *This JSON file does not contain a valid graph.* | The JSON has no nodes and links | Choose a graph file |
| **Could not open the graph file**: *Graph data must contain nodes and edges arrays.* | The nodes or links are not lists | Choose a graph file exported from Linkx |
| **Could not open the graph file**: *This file has more than 100,000 nodes.* | Over the node limit | Export a smaller part |
| **Could not open the graph file**: *This file has more than 300,000 links.* | Over the link limit | Export a smaller part |
| **Could not open the graph file**: *This file has no nodes.* | No node has a usable id | Check the file |

### Export, snap, print and report {#graph-export-messages requires=graph:create}

| Message | Meaning | What to do |
|---|---|---|
| **Graph not ready**: *Wait until the graph has loaded.* | An export was chosen while the graph loads | Wait, then try again |
| **Graph not ready**: *The graph could not be loaded completely. Load it again first.* | The load failed | Load the graph again |
| **Incomplete graph**: *… Continue?* | Part of the graph is missing, or it was loaded while its run was still going (*The graph was loaded while its run was still going, so it may lack what came after.*) | **Continue** to export what is there, or **Cancel** and reload |
| **Export JSON**: *Graph is empty. Nothing to export.* | Nothing is drawn | Draw something first |
| **Export JSON**: *Could not export the graph: …* | The file could not be made | Try again; tell technical support if it continues |
| **Take a snap** or **Print graph**: *The graph is not ready to capture yet.* | The canvas has not finished drawing | Wait a moment, then try again |
| **Take a snap** or **Print graph**: *Graph is empty. Nothing to capture.* | Nothing is drawn | Draw something first |
| **Take a snap** or **Print graph**: *The picture could not be drawn on a page.* | The page could not be made | Try again, with a smaller view |
| *Actor profiles are off for this graph: turn on Show actor profile on node click in the right panel’s Settings tab.* | No profile cards can be added to the picture | Turn the cards on, or take the picture without them |
| *Select nodes on the graph to show their profile cards in the picture.* | No node is selected | Select up to 4 nodes first |
| **Graph report**: *Could not generate the graph report: …* | The PDF could not be made | Try again, with a smaller range |
| *Window limit reached: at most 5 Graph, Chart and Table windows (… open). Close one to open another.* | **New Table** or **New Chart** cannot open another window | Close a Graph, Chart or Table window |

### Right-click analysis, search and selection {#graph-analysis-messages}

These come with the heading **Graph analysis**, except the search.

| Message | Meaning | What to do |
|---|---|---|
| *Path found. Nodes: …. Hops: ….* (or *Total cost: …*) | The shortest path is drawn and highlighted | Read it on the canvas |
| *No path found between the selected nodes.* | The two nodes are not connected in what is drawn | Draw more of the graph, or allow **Include theme lines** or the other direction |
| *Found … path(s) within depth ….* | All paths up to that depth are highlighted | Read them on the canvas |
| *The search stopped at its limit, so there may be more.* | Added when 400 paths were found | Use a smaller depth |
| *No paths found between the selected nodes.* | No path within the depth | Try a larger depth |
| *No paths found before the search limit was reached. Try a smaller depth.* | The search was too large | Use a smaller **Max depth** |
| *… communities detected; the largest has … node(s).* | Each community is placed on its own ring and coloured | Read the groups; **Undo** to go back |
| *No communities detected in the current visible graph.* | What is drawn has no groups | Draw more of the graph |
| *Found … cut point(s).* | The cut points are marked and selected | Read them on the canvas |
| *No cut points found in the current visible graph.* | No single node splits the drawn graph | Nothing to do |
| *Expanded traversal up to 5 degree(s).* | **Link Traversal** drew up to 5 steps out | Read the highlight |
| *… node(s) selected.* | **Select by Property** found these | Act on the selection |
| *No drawn node matches.* | No drawn node has that value | Check the property and the value |
| *… hidden node(s) shown again.* | **Show Hidden Nodes** drew them again | Nothing to do |
| *…: highest … (0.123), ….* | A **Visualize by** measure ran; the three highest nodes are named | Read the sizes and colours |
| *…: every drawn node scores 0.* | The measure found no differences | Draw more of the graph |
| *… could not be computed: …* | The measure failed, for example *Eigenvector centrality does not settle on this graph; use another measure, or draw one connected part.* | Use another measure, or draw one connected part |
| *The visible nodes have no properties to visualize.* | **Visualize by Property** found no property | Use another tool |
| *The selected entities could not be arranged.* | The layout of the selection failed | Try another layout |
| **Search**: *No result found.* | The search matched nothing | Check the words, or clear the search |

### Editing: merge, images and properties {#graph-edit-messages requires=graph:create}

| Message | Meaning | What to do |
|---|---|---|
| **Delete selected components?**: *This will delete … items and … links from the graph. Deleting an item also removes its attached links.* | The question before [[Delete]] deletes | **Delete**, or **Cancel** |
| *Select at least two nodes to create a Theme Line.* | A theme line joins two or more nodes | Select at least two nodes |
| *Variable name is required (the result is variable_propertyKey).* | **Merge Nodes** needs a variable name | Type one, for example *merged* |
| *No valid property keys matched. Using all keys.* | None of the keys you listed exist; all are carried | Nothing to do, or merge again with the right keys |
| *Choose an image file (PNG, JPEG, WebP, GIF or SVG).* | The file is not a picture Linkx can place | Choose another file |
| *The image is too large (at most 12 MB).* | The picture is over 12 MB | Use a smaller picture |
| *The image could not be read.* | The picture is damaged | Use another copy |
| *Give the property a name.* | **Add property** row with no name | Type a name |
| *A name is at most 60 characters.* | The name is too long | Shorten it |
| *That name is used by Linkx itself.* | The name is reserved | Choose another name |
| *The entity has a property of that name already.* | The name exists, in any case | Choose another name, or change the existing value |
| *This name is in the table twice.* | Two rows have the same name | Remove one |
| *Write a number.* · *Choose a date.* · *Choose a date and a time.* | The value does not fit its type | Correct the value, or change the type |
| *An entity holds at most 100 properties.* | The entity is full | Remove properties first |
| *The file is larger than 5 MB.* | The property file is too large | Use a smaller file |
| *Old Excel files (.xls) cannot be read: save it as .xlsx or CSV.* | The workbook is in the old format | Save it as .xlsx or CSV |
| *This file is not an Excel workbook (.xlsx).* | The file is not a workbook | Use a CSV or .xlsx file |
| *This workbook is packed in a way Linkx cannot read.* | The workbook cannot be opened here | Save it again as .xlsx or CSV |
| *This workbook has no sheet Linkx can read.* | No usable sheet | Put the names and values on the first sheet |
| *The file has no rows to take properties from.* | The file is empty | Check the file |
| *The file has a row of names but no row of values under it.* | Only names | Add a row of values |
| *The file could not be read.* | The file is damaged | Use another copy |

### Timeline {#graph-timeline-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Entity added, not shown yet**: *The timeline is set to hide entities with no link on the chart, and the new entity has none yet. It appears once it is linked, or when "Hide entities with no link on the chart" is turned off in Settings ▸ Layout.* | The new entity is there, but the Timeline layout hides it | Link it, or turn the setting off |
| *No dates found on the shown nodes or links.* | The timeline strip found no field it can read as dates | Show other nodes, or check the data |

### Saved views {#graph-view-messages}

| Message | Meaning | What to do |
|---|---|---|
| *View “…” saved.* | The view is kept on this device for this graph | Nothing to do |
| *The view could not be saved: this browser’s storage is full or unavailable. Remove some saved views and try again.* | The browser has no room | Remove saved views, then save again |
| *View “…” loaded.* | The view is back | Nothing to do |
| *View “…” loaded with … of its … nodes: at most … can be drawn at once here. The saved view itself is unchanged.* | This computer draws fewer nodes than the view holds | Use GPU drawing, or accept the shorter view |
| *No saved views available for this graph.* | Nothing has been saved for this graph | Save a view first |
| *Removed … saved view(s).* | The chosen views are gone | Nothing to do |

### Alert rules and pinned evidence {#graph-card-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Alert rules updated.* | **Save rules** kept the new values on this device | Nothing to do: the card scans again |
| *Not scanned: too many items are drawn. Press Rescan.* | More than 5,000 nodes or 25,000 links are drawn | Press **Rescan**, or draw less |
| *No alert rule is on.* | Both rules are off in **Configure Alert Rules** | Switch one on |
| *Alert rules are turned off. Turn them on from the right-click menu: Alert Rules ▸ Enable Alert Rules.* | The alert rules are disabled for this graph | Do what it says |
| *No alerts triggered. The current view did not match any active alert rule.* | Nothing in the drawn view raised an alert | Draw more, then **Rescan** |
| *No “…” on this node; named automatically.* | The **Name by** property is missing on that node | Nothing to do, or choose another **Name by** |
| **Clear Pinned Evidence**: *Remove all … pinned item(s)? Pinned evidence is shared by every graph on this device.* | The question before clearing | **Clear all**, or close the dialog |
| *Cleared … pinned item(s).* | The pins are gone from every graph on this device | Nothing to do |

## Table and Chart {#table-chart-messages requires=graph:create,graph:read,reports:read,reports:read_system,reports:read_evidence}

Messages from the Table and Chart windows appear in the window itself (instead of the rows or charts), when you point at a greyed control, as a question before an action, or as a notification at the corner of the screen with a short heading in bold (shown first below). See [Table and Chart windows](#table-and-chart) and [The Chart window](#chart-window).

### Table {#table-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Graph, Chart and Table window limit reached**: *You can have up to 5 Graph, Chart and Table windows open at a time. Close one to open another.* | A sixth Graph, Chart or Table window was asked for | Close a Graph, Chart or Table window |
| *Open as table: the graph has no data yet* · *Open as chart: the graph has no data yet* | Why **Open as table** or **Open as chart** is greyed in the Graph window's toolbar | Load or draw the graph first |
| **Link a Graph window** · **The linked Graph window was closed** | The window is not linked to a graph, or its Graph window was closed | Choose a graph from the list under the heading |
| *Choose the graph to show as a table.* · *Open a Graph window first; its data is shown here as rows.* | What to do in an unlinked window, with or without Graph windows open | Choose a graph, or open one first |
| **Tip:** *To start a new graph from here, open the context menu.* | You may start a new graph from this window | Right-click and choose **New Graph window**, if you want one |
| *You can have up to 5 Graph, Chart and Table windows open at a time. Close one to open another.* (under the message, or on the greyed **New Graph window**) | The window limit is reached, so no new graph can start from here | Close a Graph, Chart or Table window |
| *Your account can view this, not change or export it.* | Your account is view-only, so this control is greyed | Ask an administrator if you need to change graphs |
| *The graph it was linked to does not come back.* · *Where it was, without its search.* | In the list of a restored workspace: the window comes back without its graph, or without its typed filter | Link it to a graph again; type the filter again |
| **Still loading**: *The graph is still loading: figures change until it has finished.* | A flag beside the counts: the rows change while the graph loads | Wait |
| **Incomplete**: *The graph could not be loaded completely.* · *The Service delivered only part of this graph.* | A flag beside the counts: the rows may lack part of the graph | Load the graph again in its Graph window |
| **Out of date**: *The graph has changed since its window was last shown. Show the Graph window to update what is drawn.* | A flag beside the counts, with the scope **Drawn** or **Selected** | Show the Graph window once |
| **Run not finished**: *The graph was loaded while its run was still going, so it may lack what came after.* | A flag beside the counts | Open the run's graph again once it has finished |
| **Settings not recorded**: *Run settings: not recorded, so it is not known whether own columns or an own column mapping were used.* | A flag beside the counts: the run's settings are not known | Nothing to do; the remark goes into every export |
| *Loading the graph…* | The linked graph is loading, or waits in the Service's queue | Wait |
| *The linked graph could not be loaded.* (and the reason) | The Graph window's load failed | Load it again in the Graph window |
| *The linked graph has no data yet.* | The linked graph is empty | Load or draw the graph first |
| *Waiting for the Graph window…* | With **Drawn** or **Selected**: the Graph window has not shown what it draws yet | Show the Graph window once, or choose **All** |
| *Nothing selected on the graph. Select nodes there, or switch the scope.* · *… Select links there, …* | The scope is **Selected** and nothing of this kind is selected | Select on the graph, or switch the scope |
| *No nodes in this scope.* · *No links in this scope.* | The scope holds no rows of this tab | Choose the other tab or another scope |
| *No rows match the filter.* | **Filter rows…** matches nothing in the shown columns | Clear or change the filter |
| *Export: nothing to export.* and the reason (for example *No rows match the filter.*) | Why **Export** is greyed | Load or link a graph, or change the scope or the filter |
| *At least one column stays shown: show another before hiding this one.* | Why the last shown column cannot be unticked | Show another column first |
| **Copy rows**: *… rows copied; paste them into a spreadsheet.* | The rows are on the clipboard, under the CONFIDENTIAL line | Paste them; handle them as confidential |
| **Copy rows**: *The browser did not allow copying. Export CSV instead.* | The browser blocked the clipboard | Use **Export CSV**, or allow clipboard access |
| *Composing…* · *No preview* | The **Print table** preview is being made, or could not be made | Wait; you can still print |
| *Choose a column to print.* | No column is ticked in **Print table**; **Download PDF** and **Print** are greyed | Tick a column |
| *Making the PDF…* | The PDF is being made; the popup's buttons are greyed | Wait |
| *… columns: printed in about … page sets, Label repeated in each (no column narrower than 28 mm).* | More columns than one page holds | Choose **Landscape**, or untick columns |
| *The first 5,000 of … rows (the PDF says so).* | The PDF holds only the first 5,000 rows | Filter or narrow the scope to print the rows you need |
| **Print table**: *The browser did not open a new tab: the PDF was downloaded instead; print it from there.* | The browser blocked the new tab | Print the downloaded file, or allow pop-ups for Linkx |
| **Print table**: *The PDF could not be made: …* | The PDF failed; the reason follows | Try again; untick a column if the reason names one |
| *This table has no linked Graph window.* | A presentation pane shows a Table window with no graph | Link the Table window to a graph |

The messages of **Save to STR results** (**STR results saved**, **STR results not saved**) and of an STR alert's **Open table** and **Open charts** are under [STR alerts](#alerts-messages); **Not every window opened** is under [Saving to STR results, evidence and My graphs](#graph-save-messages).

### Chart {#chart-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Choose the graph to chart.* · *Open a Graph window first; its network metrics are charted here.* | What to do in an unlinked Chart window | Choose a graph, or open one first |
| *New chart: the graph is still loading. Charts can be added once it has loaded.* | Why **New chart** is greyed | Wait |
| *New chart: the linked graph could not be loaded, so there is nothing to chart.* | Why **New chart** is greyed | Load the graph again in its Graph window |
| *New chart: the linked graph has no data yet, so there is nothing to chart.* | Why **New chart** is greyed | Load or draw the graph first |
| *New chart: waiting for the Graph window. Charts can be added once it is shown.* | Why **New chart** is greyed | Show the Graph window once, or choose **All** |
| *Your account can view this, not change or export it.* | Your account is view-only: **New chart**, **Colours**, **Reset** and the charts' own colour controls are greyed | Ask an administrator if you need to change charts |
| *Colours: no charts yet. Add one with New chart.* · *Export: no charts yet. Add one with New chart.* · *Reset: no charts to remove.* | Why **Colours**, **Export** or **Reset** is greyed | Add a chart first |
| *Already on the board* | Pointing at a chart in **New chart** that is already shown | Nothing to do: each chart is on the board once |
| **Remove every chart?**: *The … charts on this board are removed. This cannot be undone.* | The question before **Reset** | **Remove**, or **Keep** |
| **Remove every global-level chart?** (or **node-level**, **edge-level**): *The … global-level charts on this board are removed. This cannot be undone.* | The question before unticking a heading in **New chart** | **Remove**, or **Keep** |
| **No charts yet**: *Each chart measures the linked graph in its scope; selecting on a chart selects on the graph.* | The board is empty | Choose **New chart** |
| *Nothing selected on the graph. Select entities there, or switch the scope.* | The scope is **Selected** and nothing is selected; said once for the whole board | Select on the graph, or switch the scope |
| *Computing…* | The chart is being worked out | Wait |
| *Nothing to chart in this scope.* | The measure found nothing to show | Choose another scope, or another chart |
| *The chart could not be computed.* | The measure failed while it was worked out | Close the chart and add it again; choose a smaller scope |
| *The chart library could not be loaded.* | The charts could not be drawn in this browser | Reload the page |
| *… is limited to 5,000 entities; this scope has …. Draw fewer, or choose Selected.* | **Global Metrics**, **Betweenness Centrality**, **Closeness Centrality** or **Edge Betweenness** on a large **Drawn** scope | Draw fewer, or choose **Selected** |
| *… Select fewer on the graph.* | The same, with the scope **Selected** | Select fewer entities |
| *… Draw fewer, or choose Drawn or Selected.* | The same, with the scope **All** | Choose **Drawn** or **Selected** |
| *… did not settle for this graph; try another scope.* | An iterative measure gave no stable result | Choose another scope |
| *No dated links in this scope: the Graph window’s timeline finds no date field on them.* | **Temporal Metrics** found no dates | Set the timeline's date field in the Graph window, or choose another scope |
| *Hold Ctrl and scroll to zoom · Ctrl + drag to slide* | You scrolled over a chart without [[Ctrl]]: the board scrolled instead | Hold [[Ctrl]] to zoom the chart |
| *No chart is drawn yet: a chart can be pictured once it is shown.* · *Still being drawn: it can be pictured once shown* · *Drawing…* | In **Take snaps** or **Print charts**: a chart not drawn yet cannot be chosen | Wait, or scroll the chart into sight first |
| *Choose a chart to picture.* | No chart is ticked | Tick a chart |
| *Making the pictures…* · *Preparing the pages…* · *Making the PDF…* | The snaps, the print or the PDF are being made | Wait |
| **Take snaps** / **Print charts**: *No chart to capture yet.* | None of the chosen charts had a picture | Wait for the charts to draw, then try again |
| **Take snaps** / **Print charts**: *The charts could not be drawn on a page. Try Individual.* · *The charts could not be drawn on a page.* | The pages could not be made | Choose **Individual**, or try again |
| **Take snaps** / **Print charts**: *1 chart could not be drawn in time and is not in the snap: ….* (or *… charts …*, *… print*, *… PDF*) | Some chosen charts were left out; they are named | Take the snaps or print again once they are drawn |
| **Take snaps** / **Print charts**: *The snap could not be made: ….* (or *The print …*, *The PDF …*), for example *The chart drawing library could not be loaded.* | The export failed; the reason follows | Try again; reload the page if it stays |
| *This chart has no linked Graph window.* · *Nothing selected on the linked graph.* | A presentation pane shows a Chart window with no graph, or with nothing selected | Link the Chart window to a graph, or select on the graph |

The unlinked headings, the window limit, the data flags and *Loading the graph…*, *The linked graph could not be loaded.*, *The linked graph has no data yet.* and *Waiting for the Graph window…* read as in the Table window above.

## Keeping a run going without you

| Message | Meaning | What to do |
|---|---|---|
| *No seat is free now. Try again later.* | Every seat is taken | Try again later; without a seat the run ends a little after you leave |
| *You already have a run that keeps going.* | One run per person may keep going | Wait for it to end, or turn it off |
| *Only a batch run can keep going without you.* | Live runs need the page open | Keep the page open for live runs |
| *Only a run that has started can keep going without you.* | The run has not started | Wait until it is running |
| *The Service offers no seats now: its workers are needed for running work.* | Seats are switched off for now | Keep the page open, or try later |
| *Off: it stops about 2 minutes after your last browser is gone. … of … seats free.* | The switch **Keep running while I'm away** is off and can be turned on | Turn it on if you want the run to go on without you |
| *Asking the Service…* | Your change is being sent | Wait |
| *It goes on if you leave, sign out or lose the connection, until ….* | The run has a seat | Nothing to do |
| *Available once the Service has accepted the run.* | The switch is greyed: the Service has not taken the run yet | Wait |
| *Available once the run has started.* | The switch is greyed: the run is queued or starting | Wait until it is running |
| *You can keep one run going, and task #… is it.* | The switch is greyed: another of your runs has the seat | Turn it off on that task first |
| *Checking the Service for a free seat…* | The switch is greyed: the seat count has not arrived | Wait |
| *No seats are offered now: the workers are needed for running work.* | The switch is greyed: the Service offers no seats now | Keep the page open, or try later |
| *No seat is free now: running work comes first. Try again later.* | The switch is greyed: every seat is taken, or work waits for a worker | Try again later, or keep the page open |
| *The Service does not offer this yet.* | The switch is greyed: the Service has no seats to give | Keep the page open until the run ends |
| *The Service could not be asked for a seat.* (or the Service's reason) | The switch is greyed: the seat check failed | Try again later |
| *The run has ended.* / *The Service did not confirm it.* / *The Service refused the seat.* (or the Service's reason) | Your change did not go through; the switch stays as it was | Try again, or keep the page open |

## STR alerts {#alerts-messages requires=graph:create}

Messages about STR alerts appear as a notification at the corner of the screen from the source **STR alerts**, with a short heading in bold (shown first below), under an alert's steps on its **Analysis** tab, as a question before an action, or when you point at a greyed button. In a notice, the dots at the start stand for the alert's reference. See [STR alerts](#alerts) and [Reporting back](#alerts-feedback).

### Notices about your alerts {#alerts-notice-messages}

| Message | Meaning | What to do |
|---|---|---|
| **New STR alert**: *…: subject.* (*(its data is still arriving)*) | A new alert was assigned to you | Choose **Open in Reports** |
| **STR alert assigned to you**: *…, by ….* | An existing alert was assigned to you | Choose **Open in Reports** |
| **STR alert reassigned**: *… is now assigned to …; you can no longer send its feedback.* | The parent case system gave your alert to someone else | Nothing to do |
| **STR alert ready for analysis**: *…: all its data has arrived.* | You can analyse it now | Run the analysis |
| **STR alert data incomplete**: *…: part of its data did not arrive.* (or the case system's note) | Part of its data is missing; it cannot be analysed | Ask the case system to send it again |
| **n STR alerts need your analysis**: the references | Your alerts awaiting analysis, after sign-in, a reload or a renewed connection | Choose **Open in Reports** |
| **STR analysis started**: *…: link analysis is running.* | Your run started | Follow it with **View task** |
| **STR analysis finished**: *…: n rules flagged (…). Extract the results and report them back.* (or *no rule flagged*) | The run finished | Extract the results |
| **STR analysis not started**: *…:* and the reason | The Service refused to start the run; nothing ran | See [Analysing](#alerts-analyse-messages) |
| **STR analysis failed**: *…:* and the reason, or *the analysis did not finish.* | The run did not finish | Run it again; check its task in **Tasks** |
| **Remember to save to the STR results**: *What you adjust in …’s graph, and in the tables and charts linked to it, goes into the results only when saved: use the save icon beside Redo (or in the Table / Chart window) before reporting back.* | You opened the alert's Graph window | Save to the STR results before reporting back |
| **STR feedback sent**: *…: delivered to the parent service, waiting for its acknowledgement.* | The feedback was delivered | Nothing to do |
| **STR feedback acknowledged**: *…: the parent service confirmed it received the findings.* | The alert is closed | Nothing to do |
| **STR feedback failed**: *…:* and the reason, or *the parent service did not accept it*, then *Retry from Reports.* | The feedback was not delivered; the alert is **Feedback failed** | Choose **Retry sending** on the alert |
| **STR feedback not confirmed**: *…:* and the reason (see [Sending the feedback](#alerts-feedback-messages)) | Linkx does not know whether the feedback arrived | Do what the reason says |
| **STR feedback PDF not made**: *…: The PDF could not be made: ….* | The feedback PDF failed | Try again |

### Analysing {#alerts-analyse-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Run link analysis on the alert’s data. A task is recorded; follow it with View task.* | Step 1 is ready | Choose **Run link analysis** |
| *Link analysis is running on the alert’s data.* | The run is going; the button reads **Analysing…** | Wait, or follow it with **View task** |
| *The last run failed: … Run it again when ready.* | The previous run failed | Run it again |
| *Your account cannot run analyses (analysis:run).* | Why **Run link analysis** is greyed: your account lacks `analysis:run` | Ask an administrator |
| *Assigned to …; only the assignee can analyse it.* · *Not assigned to you.* | Why **Run link analysis** is greyed: another analyst's alert | Ask the assignee or a supervisor |
| *Its data is still arriving from the parent service.* | Why **Run link analysis** is greyed | Wait for **STR alert ready for analysis** |
| *Its data arrived incomplete; the parent service has to send it again.* | Why **Run link analysis** is greyed | Ask the case system to send it again |
| *The analysis is running.* | Why **Run link analysis** is greyed | Wait |
| *Feedback was already sent for this alert.* | Why **Run link analysis** is greyed: the alert is answered | Nothing to do |
| *Available when the analysis has finished* | Why **View task**, **Extract results**, **Result** and the step 3 buttons are greyed | Wait for the run to end |
| *Only the assignee of this alert (or a supervisor) can do that.* | The Service refused: the alert is someone else's | Ask the assignee or a supervisor |
| *The alert’s data has not fully arrived.* (or the Service's reason) | The parent is still sending the alert | Wait, and try again |
| *An analysis of this alert is already running.* | It is being analysed | Wait for the analysis |
| *You already have the maximum number of alert analyses running. Wait for one to finish.* | Your own limit is reached | Wait for one to finish |
| *The Service is running the maximum number of alert analyses. Try again in a few minutes.* | The Service's limit is reached | Try again in a few minutes |
| *All analysis sessions are in use.* (or the Service's reason) | Your analysis sessions are all taken | Close a Source window, or stop or release a task in **Tasks** |
| *The alert has too many records to analyse.* | The alert holds more records than one analysis can take | It cannot be analysed as it is: tell your supervisor or technical support |
| *The analysis could not be queued. Try again.* | The Service could not start it | Try again |
| *The alert service is not running.* | Linkx is not connected to the alerts at this moment | Wait a moment and try again; if it stays, tell technical support |
| *The analysis could not start.* (or the Service's own words) | Another error | Try again; if it stays, tell technical support |

### Extracting and saving the results {#alerts-extract-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Run the analysis first* | Why **Extract results** is greyed | Run the analysis |
| *The results are being extracted.* | Why **Extract results** or **Save again** is greyed | Wait |
| **Drop the modified results?**: *Extracting again starts over from the alert’s graph with the default tables and charts. …* | **Extract again** would drop the results saved from the windows | **Extract again**, or cancel to keep them |
| *Changed since extraction: the alert’s windows were adjusted. Save again (Extract again, or Save to STR results in those windows).* · *The alert’s windows changed since these results were extracted.* | The results are out of date | Save again |
| **STR results saved**: *Saved to …’s results.* | **Save to STR results** extracted the results again from the windows | Report back when ready |
| **STR results not saved**: and the reason below | **Save to STR results** did not work | See below |
| *Run the analysis first: the alert has no graph yet.* | The alert has no graph yet (also from **Open table** or **Open charts**) | Run the analysis first |
| *The alert’s graph is still loading. Extract the results when it has finished.* | The alert's graph has not finished loading | Wait, then try again |
| *The alert’s graph did not load in full. Load it again in its Graph window first.* | Part of the alert's graph is missing | Load it again, then try again |
| *The alert’s Graph window holds no graph. Load it first.* | The window is empty | Load the alert's graph, then try again |
| *The Service delivered only part of this alert’s graph. Try again.* | A partial answer | Try again |
| *The alert’s graph could not be loaded.* (or the Service's reason) | The graph could not be read | Try again later |
| *The alert’s Graph window did not open.* | **Open table** or **Open charts** could not open the alert's Graph window first | Choose **Open graph**, then try again |
| *Only the analyst the alert is assigned to can work on it.* | Not your alert: the results are read-only for you | The assignee works on them |
| *The results could not be extracted.* | Another error | Try again |
| *Available once the analysis has run* | Why **Open graph**, **Open table** or **Open charts** is greyed | Run the analysis |
| *Nothing of this part was extracted.* | Why an **Include in the feedback** switch is greyed | Nothing to do, or extract again from windows that hold it |
| *The feedback was sent; it can no longer be changed.* | Why the switches, the verdict and the texts are greyed | Nothing to do |
| *That did not work. Try again.* | An action of the steps failed without a reason | Try again |

### Closing the alert's windows {#alerts-close-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Close without saving?**: *…'s results have not been extracted yet. What you adjusted in this window will not reach them unless you save to the STR results first (the save icon in its toolbar).* | You are closing the alert's Graph, Table or Chart window before any results were extracted | **Keep open** and save, or **Close anyway** |
| **Close without saving?**: *This window changed since …'s results were saved. Close it, and those changes will not be in the results unless you save to the STR results first (the save icon in its toolbar).* | The window changed since the results were saved | **Keep open** and save, or **Close anyway** |
| *n alert windows have adjustments not saved to the STR results* | A line in the question before closing every window | Save them first, or close anyway |

### Sending the feedback {#alerts-feedback-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Send the feedback?**: *It goes to the parent case system and cannot be changed afterwards. It sends the verdict …, n findings, n tables, n charts and the graph picture.* (or *no graph picture*), then what is left out | The question before sending | **Send**, or **Keep editing** |
| **Change the verdict**: *The system set this alert's verdict to … from its flagged rules (…). Change it to …?* (or *from the Service’s own verdict*) | You chose another verdict than the system's | **Set …**, or cancel |
| *Send the findings to the parent service for this alert.* | Step 3 is ready | Choose **Send feedback** |
| *Your account cannot report findings back (alerts:feedback).* | Why **Send feedback** is greyed: your account lacks `alerts:feedback` | Ask an administrator |
| *Only the assignee can send the feedback.* | Why **Send feedback** is greyed: not your alert | The assignee sends it |
| *The analysis is still running.* · *Run the analysis first.* | Why **Send feedback** is greyed: no finished run | Wait, or run the analysis |
| *Extract the results first.* | Why **Send feedback**, **Download PDF** or **Options** is greyed | Extract the results |
| *Choose a verdict.* | Why **Send feedback** is greyed | Choose one in **Result** |
| *Write the findings or a comment.* | Why **Send feedback** is greyed: both texts are empty | Write at least one |
| *The feedback is n MB; the Service takes up to 10 MB. Leave out the charts or the graph picture.* | The feedback is too large; nothing was sent | Switch off **Charts** or **Graph** in **Result** |
| *The feedback is too large for the Service to take (10 MB at most). Leave out the charts or the graph picture, then send it again.* | **STR feedback not confirmed**: the Service refused it as too large | Switch off **Charts** or **Graph**, then send again |
| *The Service is taking too many requests. Wait n seconds, then send it again.* (or *Wait a moment*) | **STR feedback not confirmed**: too many requests | Wait, then send again |
| *The feedback was not confirmed: the Service could not be reached. It may not have reached the parent service. Try again.* | **STR feedback not confirmed**; in place of *the Service could not be reached*: *the sign-in was not accepted*, *the Service did not find the alert*, *the Service answered with an error (n)*, *the Service answered n* or *no answer came*. The alert keeps its status | Try again |
| *An image is larger than 3 MB.* | A picture in the feedback is too large | Switch off **Graph** or **Charts**, or draw a smaller graph |
| *The alert was reassigned; you can no longer send its feedback.* | The parent gave it to someone else | Nothing to do |
| *This is not the alert’s latest analysis. Run it again or refresh.* | A newer analysis exists | **Refresh**, or run it again |
| *The alert has not been analysed yet.* | Feedback needs an analysis first | Analyse the alert |
| *The run has expired. Reconfirm it in Tasks first.* | The run is too old | Reconfirm it in **Tasks** |
| *The feedback is already being sent.* | Delivery is in progress | Wait for it |
| *Feedback was already sent for this alert; it stays locked.* | The answer was delivered | Nothing to do |
| *This feedback was already delivered; nothing was sent again.* | The same feedback was delivered before | Nothing to do |
| *External access is turned off; the feedback is sent when it is turned back on.* | An administrator turned external access off; the feedback is kept | Nothing to do: it is sent when access is back on |
| *The parent service could not be reached.* | Delivery failed; the alert is **Feedback failed** | Choose **Retry sending**; tell technical support if it continues |
| *The parent service’s address is not set on the Service.* | Feedback has nowhere to go; the alert is **Feedback failed** | Ask technical support |
| *… The Service keeps retrying automatically; Retry sends it now.* | Added when the Service retries by itself | Wait, or choose **Retry sending** |
| *Delivery failed: … Retry when ready.* | Step 3 of a **Feedback failed** alert | Choose **Retry sending** |
| *The feedback could not be sent.* | Another refusal | Try again |
| *Your account lacks the “alerts:feedback” permission.* · *Your account lacks the “alerts:read_all” permission.* | The Service refused the action for that right | Ask an administrator |

### The feedback PDF {#alerts-pdf-messages}

| Message | Meaning | What to do |
|---|---|---|
| *How long the PDF is, and what its entities are named by* | Pointing at **Options** | Choose it to set the PDF |
| *The PDF is being made.* | Why **Download PDF** is greyed; it reads **Making PDF…** | Wait |
| *The parent service acknowledged the feedback; its pictures and tables are no longer kept in this page, so the PDF cannot be made here.* | Why **Download PDF** and **Options** are greyed once the alert is acknowledged | Nothing to do |
| *The alert’s graph could not be loaded.* | The PDF needs the alert's graph, which could not be read | Try again later |
| **STR feedback PDF not made**: *…: The PDF could not be made: ….* | The PDF failed; the reason follows | Try again |

### The list and the details {#alerts-list-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Loading alerts…* | The list is being loaded | Wait |
| **Could not load alerts**: *The alerts could not be loaded from the Service.* (or the Service's reason) | The STR alert list could not be loaded | Choose **Retry** |
| *Your account cannot see every alert.* (beside the filters) | The Service refused **All alerts**; **Assigned** goes back to **Assigned to me** | Ask an administrator if you need it |
| *No STR alert is assigned to you.* · *There are no STR alerts yet.* | The list is empty | Nothing to do |
| *Only the analyst the alert is assigned to can work on it.* | Under the chips: the alert is someone else's, so it is read-only for you | Nothing to do |
| *This alert’s graph and results are on its Analysis tab: analyse it there to build them.* | The footer of an alert's details | Use the **Analysis** tab |
| *Nothing has happened to this alert yet.* | The alert's **History** is empty | Nothing to do |

## Reports {#reports-messages requires=graph:create,reports:read,reports:read_system,reports:read_evidence}

Messages from the Reports window appear in the list itself, as a question before an action, or as a notification at the corner of the screen with a short heading in bold (shown first below). Texts that explain a greyed button appear when you point to it. See [Reports and evidence](#reports-and-evidence), [A report record](#report-record) and [My graphs](#my-graphs). Messages about STR alerts, including the alert list, are under [STR alerts](#alerts-messages).

### The list {#reports-list-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Loading reports…* · *Loading alerts…* | The list is being loaded, and there is nothing to show yet | Wait |
| **Access denied**: *You do not have permission to view this report data.* | The Service refused this list for your account | Ask an administrator |
| **Check the dates**: *The **To** time must be later than **From**. Change one of them to see the reports.* | The second date and time is not later than the first; nothing is asked of the Service | Change one of the times |
| **Could not load reports**: *These dates could not be used. Check the From and To times, then try again.* | The Service refused the dates | Change the dates, then choose **Retry** |
| **Could not load reports**: *This combination of filters could not be used. Change or clear a filter, then try again.* | The Service refused the filters or the sort | Change or clear a filter, or choose **Reset filters** |
| **Could not load reports**: *The Service’s answer could not be read. Nothing is shown from it; try again.* | The answer was not a list | Choose **Retry** |
| **Could not load reports**: *The reports request failed.* (or the Service's reason) | The list could not be loaded | Choose **Retry**; if it stays, tell technical support |
| **No reports found**: *Try adjusting your filters or date range.* · *Try another search or status.* | Nothing matches the search or filters | Change them, or choose **Reset filters** |
| **No reports found**: *No STR alert is assigned to you.* · *There are no STR alerts yet.* · *There are no alert reports yet.* · *There are no system reports yet.* · *There is no service evidence yet.* | The tab has no records, and nothing narrows it | Nothing to do |
| *The record asked for (…) is not on this page: search for it by its id.* | A link named a record that is not on the first page, or not within the filters | Type its id in **Search reports** |
| *Previous page: this is the first page.* · *Next page: this is the last page.* · *Wait for the list to load.* | Why a page arrow is greyed | Nothing to do, or wait |
| *Loading the list…* | Why **Refresh** is greyed | Wait |
| *Wait for the list to load.* · *No reports listed to download.* | Why **Download list** is greyed | Wait, or change the filters |
| *Making the PDF…* · *Choose a column to print.* | Why **Download PDF** and **Print** are greyed in **Download list** | Wait, or tick a column |
| *Choose at least one column.* | No column is ticked in the **Columns** popup | Tick a column |
| **Success**: *Reports list downloaded successfully.* | The list PDF was saved | Nothing to do |
| **Print list**: *The browser did not open a new tab: the PDF was downloaded instead; print it from there.* | The browser blocked the new tab | Print the downloaded file, or allow pop-ups for Linkx |
| **Error**: *Failed to generate PDF: …* (or *Failed to generate PDF.*) | The list PDF could not be made; the reason follows when there is one | Try again; if the reason names a column or value, untick that column |

### A record and evidence versions {#reports-record-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Checking graph…**: *Checking graph data availability…* | Linkx is asking whether the record has a graph | Wait |
| **Loading graph…**: *Fetching and opening the evidence graph…* | **Open graph** is loading the graph | Wait |
| **Loading**: *Checking evidence graph data…* · **Queued**: *Evidence graph request is queued…* | The graph is being fetched, or waits its turn on the Service | Wait |
| **No graph available**: *No graph data was included for this report* | The record has no graph | Use **Payload** and **Overview** |
| **No graph available**: *Graph visualization is only available for system and service evidence reports* | Records on **Alert reports** open no graph from here | Use the alert's own steps |
| **Graph archived**: *The graph is older than 180 days and was moved to cold storage by the Service* | The graph is no longer kept for opening | Ask an administrator |
| **No graph**: *No graph data found for this evidence report.* | The Service sent an empty graph | Use **Payload** and **Overview** |
| **Incomplete graph**: *The Service delivered … entities and … links of … and …. Load it again before relying on it.* | Only part of the graph came | Close the Graph window and choose **Open graph** again |
| **Unavailable**: *Failed to fetch graph data.* (or the Service's reason) | The graph could not be fetched, for example the request timed out; **Open graph** stays usable | Try again later |
| **Copied**: *Payload copied to clipboard.* | **Copy JSON** worked | Nothing to do |
| **Copy failed**: *The clipboard is not available.* | The browser gives no clipboard here, or blocked it | Allow clipboard access, or select the JSON by hand |
| *Loading the versions…* | The evidence's **History** is being loaded | Wait |
| *The versions could not be loaded.* (or the Service's reason) | The **History** could not be loaded | Open the record again later |
| *Changed and saved in LinkX; the original is kept* · *Saved back to the original* | Pointing at **Modified · version n** or **Reverted · version n** under the type | Nothing to do |
| *Changed since version …: save to evidence as version …* · *Back to the original evidence, not saved: save to make it version …* | Pointing at the save icon of an evidence Graph window with changes not saved | Choose it to save |
| *Saved: version …* (*(the original)*, *(modified)* or *(reverted to the original)*) | Pointing at the save icon: nothing to save | Nothing to do |
| *The graph has not loaded yet* · *Saving to evidence…* · *Saved by someone else in the meantime: choose which version to keep* | Why the save icon is greyed, or what it waits for | Wait, or choose it to answer the question |
| **Evidence not saved**: *The evidence could not be saved.* (or the Service's reason) | The Service did not save the version | Try again |
| **Evidence not saved**: *… cannot be saved. …* | The Service refused the version as too large | Delete some of it, or use **Export JSON** |
| **Evidence**: *The current version could not be loaded.* · *The Service delivered only part of the graph. Try again.* | **Take theirs** could not draw the other version | Try again |

The other messages about saving evidence versions (**Evidence saved**, **Changed elsewhere**, **Take their version?**) and **Reset graph** are under [Undo, Redo and Reset graph](#graph-history-messages) and [Saving to STR results, evidence and My graphs](#graph-save-messages).

### The evidence report {#reports-report-messages}

| Message | Meaning | What to do |
|---|---|---|
| *The Evidence Report of this evidence, as the Service analysed it (PDF)* · *The Evidence Report of this evidence, at its current version (PDF)* | Pointing at **Download report** | Choose it |
| *Checking whether this record has a graph…* · *Available for System reports and Service evidence with a graph* | Why **Download report** is greyed | Wait, or use a record with a graph |
| **Which version?**: *… is at version … (modified). Draw the report of the current version, stamped and with its history, or of the original?* (or *(reverted to the original)*) | The evidence is saved in versions | **Version …** for the current one, **The original**, or **Cancel** ([[Esc]], × or a click outside also cancel) |
| **Unavailable**: *The original evidence is archived (older than 180 days): it cannot be drawn or gone back to.* | The original is no longer kept | Draw the current version |
| **Unavailable**: *The original evidence could not be loaded.* (or the Service's reason) | The original did not come | Try again later |
| **Success**: *Evidence report downloaded successfully.* | The PDF was saved | Nothing to do |
| **Evidence report**: *Could not generate the evidence report: …* | The PDF could not be drawn | Try again; choose a smaller **Amount** or **Range** |

### My graphs {#reports-my-graphs-messages requires=graph:create}

| Message | Meaning | What to do |
|---|---|---|
| *Loading My graphs…* | The list is being loaded | Wait |
| **Access denied**: *Your account may not see My graphs (it lacks the “graph:create” permission).* | The Service refused the list for your account | Ask an administrator |
| **Could not load My graphs**: *The Service did not find the My graphs list, so it could not be loaded.* · *The request failed.* (or the Service's reason) | The list could not be loaded | Choose **Retry**; if it stays, tell technical support |
| **No graphs saved yet**: *In a Graph window, choose the save icon (Save to My graphs) beside Redo to keep a graph here.* | You have no saved graphs | Save one from a Graph window |
| **No saved graph has that in its name**: *Try another word, or clear the search.* | Nothing matches **Search by name** | Change or clear the search |
| *Wait: the list is loading.* · *Wait: the last action on this graph is still running.* | Why a button is greyed | Wait |
| *Type a name first.* | **Save name** is greyed: the name is empty | Type a name |
| **Could not open the graph**: *This saved graph is empty.* · *The graph could not be opened.* (or a reason below) | The saved graph could not be drawn | Try again, or delete it if it is empty |
| **An older version**: *Version … of “…” is drawn. Saving it makes it the newest version; the ones after it stay in the history.* | You opened an earlier version | Nothing to do; save only if you want it to become the newest |
| **Not renamed**: *The graph could not be renamed.* (or a reason below) | The new name was not saved | Try again |
| **Delete this graph?**: *“…” and all … of its versions are removed from My graphs for good. A Graph window showing it stays open, and can be saved again as a new graph.* | The question before deleting | **Delete**, or **Cancel** |
| **Not deleted**: *The graph could not be deleted.* (or a reason below) | The graph was not removed | Try again |
| *The versions could not be loaded.* (or a reason below) | **Versions** could not list them | Try again |
| *The Service keeps the newest … versions of a graph.* · *The Service keeps only the newest versions of a graph.* | Under **Versions**: older versions are not kept | Nothing to do |
| *“…” was saved elsewhere in the meantime (version …).* | Saving: the same graph was saved from another window | Answer the **Saved elsewhere** question that follows |
| *Wait for the save to finish.* | Why the **Save to My graphs** popup's buttons are greyed | Wait |
| *You have reached the number of saved graphs allowed (…). Delete one in Reports ▸ My graphs, then save again.* | Your account keeps as many graphs as it may | Delete one you no longer need |
| *Your saved graphs have used the space allowed (… MB). Delete one in Reports ▸ My graphs, then save again.* | Your account's space is used up | Delete one you no longer need |
| *This graph has more entities or links than a saved graph may hold. Save it as a file instead (Export).* · *This graph is larger than a saved graph may be. Save it as a file instead (Export).* | The graph is over the size My graphs keeps | Delete some of it, or use **Export JSON** |
| *The Service could not read this graph, so it was not saved. Save it as a file instead (Export).* | The Service refused the graph | Use **Export JSON** |
| *Too many saves in a short time. Wait a minute, then save again.* | Too many saves a minute | Wait a minute |
| *A service account cannot save graphs.* · *A service account cannot use My graphs.* | My graphs is for people, not service accounts | Sign in as yourself |
| *That version is no longer kept: only the newest versions of a graph are.* | The version you asked for was removed | Open a newer version |
| *This graph is no longer in My graphs. It may have been deleted.* | The graph is gone | Open another graph |
| *Your account may not … (it lacks the “…” permission).* | The Service refused the action, for example *open saved graphs*, *save graphs*, *rename saved graphs*, *delete saved graphs* or *see the versions of saved graphs* | Ask an administrator |
| *The Service refused the name or the note. Use a name of 1 to 120 characters.* | The name or note was not accepted | Shorten or change it |
| *The Service’s answer could not be read: the graph may not have been saved.* · *…: the version may not have been saved.* · *The Service’s answer could not be read.* | The answer did not show what was saved or sent | Look in **My graphs** before saving again |

The messages when saving from a Graph window (**Saved to My graphs**, **Saved elsewhere**, **Not every window opened**) are under [Saving to STR results, evidence and My graphs](#graph-save-messages).

## Configuration {#configuration-messages}

The messages of the Configuration window: see [Configuration](#configuration), [Domains](#configuration-domains) and [Domain profiles and the Activity log](#configuration-admin). Where a message names a domain, a person or a file, it is shown in place of the dots.

### Saving, reloading and resetting {#configuration-save-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Configuration saved**: *Configuration saved successfully.* | The configuration was saved | Nothing |
| *The configuration has not been loaded, so it cannot be saved. Reload it first.* | Nothing was loaded to save over | Click **Reload** |
| *Saved, but the updated configuration could not be loaded. Use Reload before connecting Source windows.* | The save worked, the reload did not | Click **Reload** |
| *The Service did not send the configuration back; nothing was changed here. Reload to see what it holds.* | After Reset, Import or a domain switch, the configuration could not be loaded | Click **Reload** |
| **Changed meanwhile**: *… saved this domain’s profile mapping or formatting rules since you opened them. Replace theirs with yours?* | Someone saved them while you were editing | **Keep mine** or **Take theirs** |
| *Theirs were loaded. Save again to keep your other changes.* | You chose **Take theirs** | Click **Save** again |
| **Profile and formatting not saved**: *They were changed again meanwhile. Try once more.* (or the Service's reason) | The profile mapping or formatting rules were refused | Save again |
| *The profile and formatting settings are over 1 MB together. Use smaller or fewer icons.* | They are too large | Use smaller or fewer icons |
| **Saved password cleared**: *The address changed, so the Service dropped: …. Enter it again.* | An address changed, so its saved password was dropped | Enter the password again |
| *Only an administrator can change passwords and the trusted and risk lists.* | The Service refused those settings for the account | Ask an administrator who holds `config:write` and `users:manage` |
| *Could not save configuration. Try again.* | The save failed | Try again |
| **Configuration loaded**: *Latest session configuration loaded.* | **Reload** worked | Nothing |
| *Could not load configuration. Try again.* | The configuration could not be loaded | Click **Reload** |
| **Discard unsaved changes?** *Reloading discards your unsaved configuration changes. Continue?* | **Reload** would drop unsaved changes | **Reload** to drop them, **Cancel** to keep them |
| **Reset to defaults?** *Load the default configuration for this session? It replaces the current settings for every Source window.* | You clicked **Reset** | **Reset**, or **Cancel** |
| **Configuration reset**: *Default configuration loaded for this session.* | Reset worked | Nothing |
| *Could not reset configuration. Try again.* | Reset failed | Try again |
| **Cancelled**: *The configuration request was cancelled.* | You cancelled loading | Click **Reload** when ready |
| *Session is still initializing. Please try again in a moment.* | The session has not started yet | Wait a moment |
| **Permission denied**: *Your account lacks the “config:write” and “users:manage” permissions.* | Your rights changed while the window was open | Ask an administrator |
| **Close without saving?** *Configuration has changes that are not saved. Close it, and they are lost.* | You are closing the window with unsaved changes | **Keep open** and save, or **Close anyway** |
| *Configuration has changes that are not saved: they will be lost.* (in **Sign out now?**) | Signing out would drop unsaved changes | **Stay** and save, or **Sign out anyway** |
| *This is switched off on the Service.* | The feature is not enabled | Ask technical support |
| *Someone saved another version meanwhile.* | Someone saved the same settings first | Check them, then save again |

### Export and import {#configuration-lxac-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Unsaved changes**: *Export uses the saved session configuration. Save first to include your edits.* | The file will not hold your unsaved changes | Save first if you need them |
| *Please enter an encryption password.* / *Please enter the decryption password.* | No password typed | Type it |
| *Use at least 10 characters for the encryption password.* | The password is too short | Type a longer one |
| *Use at least 5 different characters.* | The password repeats too few characters | Use more different characters |
| *The password cannot start or end with a space.* | A space at an end | Remove it |
| *Passwords do not match.* | The two passwords differ | Type the same password twice |
| **Configuration exported**: *Encrypted configuration exported as …. Keep your password safe.* | The file was downloaded | Keep the password apart from the file |
| *Failed to export encrypted configuration. Try again.* | The export failed | Try again |
| **Discard unsaved changes?** *Importing a configuration replaces the current settings and discards your unsaved changes. Continue?* | Import would drop unsaved changes | **Continue**, or **Cancel** |
| **Invalid file type**: *Only LinkX encrypted configuration files (.lxac) are supported.* | Wrong kind of file | Choose the `.lxac` file |
| **Invalid file format**: *The selected file is not a valid LinkX encrypted configuration file.* | The file is not an export | Choose a file made by **Export** |
| *Select an encrypted configuration file first.* | No file chosen | Click **Select file…** |
| *The password is wrong, or the file is damaged.* | Wrong password or changed file | Check the password, or export again |
| *Incorrect password. Please verify the password and try again.* | Wrong password | Check the password |
| *Integrity check failed: the file appears to be damaged or modified.* | The file was changed after export | Export it again |
| *Could not decrypt configuration file. Try again.* | The import failed | Try again |
| **Configuration imported**: *Configuration decrypted and imported. Multi-domain settings applied.* | The import worked | Nothing |

### System, the domain and external access {#configuration-system-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Discard unsaved changes?** *Switching the domain pillar discards unsaved configuration changes. Continue?* | The switch would drop unsaved changes | **Switch domain**, or **Cancel** |
| **Domain pillar switched**: *Session domain switched to …. Storage targets and connection settings re-projected.* | The switch worked | Nothing |
| **Domain switch failed**: *Could not switch to ….* (or the Service's reason) | The Service refused the switch | Choose another domain, or ask for access |
| **Domain switch error**: *Failed to switch domain pillar.* | The switch failed | Try again |
| **Permission denied**: *Your account lacks the “analysis:run” permission.* | Your rights changed while the window was open | Ask an administrator |
| *The Service does not let this be changed.* (on a timeout field) | The Service fixes this field | Nothing |
| **Session policy save failed**: *Could not save the Service session policy.* | The timeout policy was not saved | Try again |
| *Could not refresh the Service session policy.* | The timeout policy could not be read | Reopen the tab |
| *The state of external access could not be read.* | The switch's state is unknown, so it is greyed | Reopen the tab later |
| *External access is turned off.* | Service accounts and external parties are refused | Turn it back on under **Services** when the incident is over |
| **External access is off**: *Every request from service accounts and external parties is refused. People signed in to Linkx go on working.* | You turned it off | Turn it back on when the incident is over |
| **External access is on**: *Service accounts and external parties are accepted again.* | You turned it on | Nothing |
| *Give the reason for the change.* | Turning external access on or off needs a reason | Type the reason |
| *The reason is longer than 500 characters.* | The reason is too long | Shorten it |
| *The reason is not accepted: give 1 to 500 characters.* | The Service refused the reason | Type 1 to 500 characters |
| *Only a person signed in to Linkx can do that, not a service account.* | Only people change external access | Change it from the app |
| *External access could not be changed. Try again.* | The change failed | Try again |

### Rules and own columns {#configuration-rules-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Row … has no Key: it is left out when you save.* (or *Rows … have no Key*; for call data, *Identifier*) | Classified entities without a key are not saved | Fill in the key, or remove the row |
| **Presets**: *Emergency hotlines (911, 994, 991, 980) are already present.* | Nothing to add | Nothing |
| *Turn on Show the actor profile on node click first.* | The profile fields are greyed while the card is off | Turn the card on |
| **Own columns saved**: *…: it applies from your next search and dataframe.* (or **Columns restored**) | Your own columns were saved or restored | Nothing |
| **Own columns not saved**: *The columns could not be saved.* (or the Service's reason) | The Service refused them | Read the reason, then try again |
| *The fetch columns no longer hold a field the rules need.* | A column the rules need was removed | Add it back |
| *Not accepted: “…”. Use letters, digits, _ . and - only.* | A column name has other characters | Correct the name |
| *At most 200 columns (… now).* | The list is too long | Remove some columns |
| *You use the domain’s columns already.* (on **Restore all**) | No list is your own | Nothing |

### Domains {#configuration-domains-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Could not load detection thresholds.* (or *It could not be loaded.*) | The Service did not answer | Click **Retry** |
| **Thresholds saved**: *…: … changed. They apply from the next run.* | The thresholds were saved | Nothing |
| **Score lineage saved**: *…: saved as a new version.* | The score lineage was saved | Nothing |
| **Not saved: changed meanwhile** | Someone saved the same part first; theirs is shown and your edits are kept | Check their values, then save again |
| **Not applied: changed meanwhile** | Someone changed the domain while you applied a preset | Apply the preset again if you still want it |
| **Preset applied**: *… uses “…” from the next run.* | The preset was applied | Nothing |
| **Nothing to change**: *… is on the preset “…” already.* | The preset is in use already | Nothing |
| **Save failed**: *The thresholds could not be saved.* / *The score lineage could not be saved.* | The Service refused the save | Read the reason, then try again |
| **Columns not saved**, **Column mapping not saved**, **Preset not applied** | The Service refused the change | Read the reason, then try again |
| **Check the columns**, **Check the column mapping** (for example *Nothing is mapped to … any more.*) | Saved, with a warning from the Service | Check what it names |
| **Discard unsaved changes?** *Your unsaved changes to … are dropped and the saved values are shown again. This cannot be undone.* | You chose to discard your edits | **Discard**, or **Cancel** |
| *Use letters, digits, _ . and - only (at most 128).* | A source column name has other characters | Correct the name |
| *This column is in the list already.* | The column is mapped already | Change that row instead |
| *The domain “…” is inactive: it takes no new searches, dataframes or runs. Its records stay readable.* | A superuser deactivated the domain | Use another domain, or ask a superuser |
| *There is no such domain.* | The domain was not found | Choose a domain from the list |

### Domain profiles {#configuration-profiles-messages requires=domains:manage}

| Message | Meaning | What to do |
|---|---|---|
| *The list of domains could not be loaded.* | The Service did not answer | Reopen the tab |
| *The Service does not offer this yet. When it does, a superuser creates domains and changes their profiles here.* | The Service has no domain profiles | Ask technical support |
| *The profile could not be loaded.* / *The Service’s answer was not a domain profile.* | The profile could not be read | Choose the domain again |
| *The history could not be read: ….* | The profile's history could not be read | Try again later |
| **Profile saved**: *New runs in this domain use it.* | The profile was saved | Nothing |
| **Not saved**: *… saved another version meanwhile. Your changes are kept: check them, then save again.* | Someone saved the profile first | Check, then save again |
| **Changed meanwhile**: *Someone saved another version of this profile. Check your changes against it.* | Seen while previewing | Check your changes |
| **No preview**: *The Service could not show what would change.* | The preview failed | Try again |
| **Profile not saved**: *The profile could not be saved.* (or the Service's reason) | The Service refused the profile | Read the reason |
| **Check the domain’s settings** | Saved, with a warning from the Service | Check what it names |
| *The display name cannot be empty.* | No display name | Type one |
| *This part of a domain's profile cannot be changed from a screen.* | The field is fixed | Ask technical support |
| **Domain activated** / **Domain deactivated** | The domain's state changed | Nothing |
| **Not changed**: *The domain could not be changed.* (or the Service's reason) | The Service refused the change | Read the reason |
| *This domain still has work tied to it, so it cannot be deactivated.* | The domain is in use; the message says by what | Move or end that work first |
| *Give the domain an id.* / *The id is 2 to 40 lower case letters, digits or _.* | The id is missing or not accepted | Type a valid id |
| *A domain with this id exists.* / *This id is another name of an existing domain.* / *A domain with this id, or with this id as another name, exists already.* | The id is taken | Choose another id |
| *Give the domain a display name.* / *Another domain has this display name.* | The display name is missing or taken | Choose another name |
| *Choose a rule set.* / *No domain uses this rule set.* | The rule set is missing, or no domain to copy from has it | Choose another rule set |
| **Domain created**: *… starts as a copy of …. An admin can now tune its thresholds and columns on the Domains page.* | The domain was created | Tune it in Domains |
| **Domain not created**: *The domain could not be created.* (or the Service's reason) | The Service refused it | Read the reason |

### Activity log {#configuration-activity-messages requires=users:manage}

| Message | Meaning | What to do |
|---|---|---|
| *Could not load cleanup activity logs.* | The Service did not answer | Click **Refresh** |
| *Limit: a whole number from 1 to 100.* | **Limit** is not accepted | Type 1 to 100, or leave it empty for 20 |
| *Provide a valid session ID before cleanup.* | No session ID typed | Type the session ID |
| *Session ID: only letters, digits and _ . : - are accepted.* (or *Run ID: …*) | The id has other characters | Correct it |
| *Session ID: at most 128 characters.* (or *Run ID: …*) | The id is too long | Correct it |
| *Cleanup type is not valid.* | The type is not one of the list | Choose a type from the list |
| **Queue cleanup?** *Queue cleanup for …? Session artifacts will be removed.* | You asked to remove them | **Queue cleanup**, or **Cancel** |
| *Preview queued: what it would remove shows in its entry under Cleanup activity once it has run (Refresh).* / *Cleanup queued.* | The request was accepted | Refresh **Cleanup activity** and read its entry |
| *Cleanup request failed.* | The Service refused or failed | Try again |

## Libraries {#libraries-messages}

Messages from the Libraries window appear as a notification at the corner of the screen, with a short heading in bold (shown first below), as a question, or on the page itself. Texts that explain a greyed button appear when you point to it. See [Libraries](#libraries) and [Window defaults and icon sets](#libraries-defaults).

### Rules {#libraries-rules-messages requires=config:read}

| Message | Meaning | What to do |
|---|---|---|
| **Rules not loaded**: *Could not load configuration. Try again.* (or the Service's reason, such as *Your account lacks the “…” permission.*) | The rule list could not be read | Click **Reload**; ask an administrator if the reason names a permission |
| **Session not ready**: *The analysis session is not initialized yet.* | The session is still starting | Wait a moment and try again |
| *The analysis session is not initialized yet.* · *Wait until the current rule action has finished.* | Why **Reload**, **Upload rule** or **Remove** is greyed | Wait |
| *Choose a rule file first.* | Why **Upload rule** is greyed | Choose the rule file |
| **Rule uploaded**: *Rule uploaded successfully.* | The rule was added to the session | Nothing to do |
| **Rule uploaded**: *Rule uploaded, but the list could not be read again: Reload to see it.* | The rule was added, but the list is out of date | Click **Reload** |
| **Rule upload**: the Service's reason, or *Rule upload failed.* | The Service did not take the rule | Check the file against the rule template |
| **Rule upload failed**: *Rule upload failed.* (or the Service's reason) | The rule file was refused | Check the file against the rule template |
| **Rule upload failed**: *“…”: This rule name belongs to a built-in rule set. Choose another.* | The name is reserved | Choose another name |
| **Rule upload failed**: *“…”: A relationship in this rule is a built-in pattern. Rename it.* | A relationship name is reserved | Rename it in the file |
| *Click “Confirm remove” within 6 seconds to permanently remove “…”.* | **Remove** was clicked once; the button reads **Confirm remove (… s)** | Click **Confirm remove** in time, or wait to cancel |
| **Rule removed**: *Rule “…” was removed.* | The rule was deleted for the whole session | Nothing to do |
| **Rule removed**: *Rule “…” was removed, but the list could not be read again: Reload to see it.* | The rule was deleted, but the list is out of date | Click **Reload** |
| **Built-in rule**: the Service's reason | The rule is built in and cannot be removed; it is marked **Built-in** from then on | Nothing to do; choose another active rule if needed |
| **Rule removal**: the Service's reason, or *Could not remove the selected rule. Try again.* | The rule was not removed | Try again; if it stays, ask technical support |
| **Rule template**: *The Service has no rule template.* | No template is offered | Ask technical support for the rule format |
| **Rule template**: *The rule template could not be downloaded.* | The download failed | Try again later |

### Graph rendering {#libraries-rendering-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Choice not kept**: *This browser would not keep the GPU drawing choice (its storage is full or blocked), so graphs stay with standard drawing.* | The browser refused to store the choice | Free space in the browser, or allow it to store site data |
| *GPU drawing may be slow here: …* | The browser can use the graphics card, but the check found a reason it may be slow | GPU drawing can still be used; compare with standard drawing |
| *GPU drawing cannot be used now (see Drawing above), so there is nothing to measure.* | Why **Run benchmark** is greyed | Follow **What you can try**, then **Check again** |
| *GPU graphs use a temporary limit of 5,000 nodes until the benchmark is run.* | GPU drawing is on without a benchmark | Run the benchmark |
| *The last benchmark did not finish: the browser stopped at … nodes.* | The browser froze or closed during a run | Run it again |
| *This result may be out of date: …* | The graphics card or the browser changed since the benchmark | Run it again |
| *The benchmark was cancelled. Nothing was changed.* | You cancelled the run | Run it again when you like |
| *The benchmark stopped because this tab was not visible, which would make the result wrong. Keep it in front and run it again.* | The tab went to the background | Keep the tab in front and run it again |
| *The browser is holding frames back (a battery saver, or a very busy computer), so nothing could be measured. Plug the computer in, close other heavy programs, and run it again.* | The browser slowed itself down | Do what it says |
| *The benchmark could not run. Nothing was changed.* | Something else went wrong | Try again; if it stays, use **Copy details** and ask technical support |
| *The smallest graph could not be drawn with the GPU, so there is no result and nothing was changed.* | The GPU could not draw even 1,000 nodes | Use standard drawing |
| **Standard drawing suits this computer better**: *With the GPU, 2,000 nodes ran below 15 frames a second. Standard drawing already allows 2,000, so GPU drawing is off.* | The GPU was slower than standard drawing; GPU drawing was turned off | Use standard drawing |
| **Could not copy** | The browser refused **Copy details** | Allow the page to use the clipboard, or try again |

The Graph window's own notices about drawing (**Faster drawing available**, **GPU benchmark needed**, **Switched to standard rendering**) are under [Drawing limits and faster drawing](#graph-drawing-messages).

### Window defaults {#libraries-defaults-messages}

| Message | Meaning | What to do |
|---|---|---|
| **Reset graph defaults?**: *Every graph setting on this page goes back to how it was built in. The on-graph components are not changed. This cannot be undone.* | The question before **Reset to built-in** in **Graph defaults** | Choose **Reset**, or cancel |
| **Reset table defaults?**: *Every setting on this page goes back to how it was built in. This cannot be undone.* | The question before **Reset to built-in** in **Table defaults** | Choose **Reset**, or cancel |
| **Reset chart defaults?**: *Every setting on this page goes back to how it was built in. This cannot be undone.* | The question before **Reset to built-in** in **Chart defaults** | Choose **Reset**, or cancel |
| **Defaults not kept**: *This browser would not keep the change (its storage is full or blocked). It applies until the page is reloaded.* | The browser refused to store the change | Free space in the browser, or allow it to store site data |

### Icon sets {#libraries-icon-messages requires=graph:create}

| Message | Meaning | What to do |
|---|---|---|
| **Icon set created**: *The set is ready with … icons, and is offered in the icon album.* | The new set was kept | Nothing to do |
| **Icons added**: *… icons added.* | The icons were added to the set | Nothing to do |
| **Icon set imported**: *… icons added as a new set.* (and, when some were left out, *… left out: …*, for example *2 larger than 100 KB*) | The file became a new set; icons that were *not an SVG, PNG, JPEG or WebP image*, *larger than 100 KB*, *not a valid SVG image* or *over the 200 icons a set holds* were left out | Nothing to do, or fix the icons left out and add them by hand |
| **Icon set exported**: *“…” was saved as a file. Import it in another browser to use it there.* | The set was downloaded as a file | Import it in the other browser |
| **Icon set deleted**: *“…” was removed. Graphs that use its icons keep them.* | The set is gone from this browser | Nothing to do |
| *Click “Confirm delete” within 6 seconds to delete “…” for good.* | **Delete set** was clicked once; the button reads **Confirm delete (… s)** | Click **Confirm delete** in time, or wait to cancel |
| **Remove this icon?**: *“…” is removed from “…”. Graphs that use it keep it. This cannot be undone.* | The question before **Remove icon** | Choose **Remove**, or cancel |
| **Icon sets**: *That is not an icon set file.* | The file chosen in **Import set…** is not an exported icon set | Choose a file made by **Export** |
| **Icon sets**: *The file holds no usable icons.* (with the reasons) | No icon in the file could be used | Export the set again |
| **Icon sets**: *No more than 20 icon sets.* | You have 20 sets already (also why **New set** is greyed) | Delete a set first |
| **Icon sets**: *A set holds up to 200 icons.* | The set is full (also why **Add icons** is greyed) | Make another set |
| **Icon sets**: *The icon library is full (3 MB for your account). Remove some icons first.* | All custom icons together would pass 3 MB | Remove icons or sets |
| **Icon sets**: *This browser has no room left to keep the icons.* | The browser's storage is full | Free space in the browser |
| **Icon sets**: *That icon set no longer exists.* | The set was deleted meanwhile, for example in another tab | Choose another set |
| *… images cannot be used and will be left out.* (each with *Not an SVG, PNG, JPEG or WebP image.*, *Larger than 100 KB.*, *Not a valid SVG image.*, *The image could not be read.* or *The file could not be read.*) | Some chosen images cannot be used | Leave them out, or choose other files |
| *Only the first … fit: a set holds up to 200 icons.* | More images were chosen than the set has room for | Make another set for the rest |
| *The set has no icons to export.* | Why **Export** is greyed | Add icons first |

## Preferences and the Theme Studio {#preferences-messages}

Settings ▸ **Preferences** needs no permission: these are your own settings. Messages about your inactivity times show under the field, or as a notification with a short heading in bold (shown first below). Theme Studio messages show on a line at the top of the studio for a few seconds; a refused value shows in red under its field. See [Your preferences](#preferences).

### Workspace behaviour and inactivity times {#preferences-times-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Saving…* | Your inactivity time is being saved; the three fields wait meanwhile | Wait |
| *Not saved: type a number of minutes, from … to ….* | The field was left blank, or holds something that is not a number. Nothing was saved, and the time you had before still applies | Type a whole number of minutes in the range shown and press [[Enter]]. See [Inactivity](#preferences/inactivity) |
| **Times not saved**: *That is longer than your organisation allows: at most … minutes.* | The Service refused the time as above your organisation's limit. Your times go back to those the Service keeps for you | Type a time no longer than the limit shown |
| **Times not saved**: *That is longer than your organisation allows.* | The same, when the Service does not give the limit | Type a shorter time; the limit shows as **At most … min** under the field |
| **Times not saved**: *Your account lacks the “…” permission.* | The Service refused the change for your account | Ask an administrator |
| **Times not saved**: *Your times could not be saved. Try again.* | Anything else, for example the Service could not be reached | Try again; if it repeats, contact technical support |
| **Use your organisation’s times?** | The question after **Use the organisation’s**: *Your own warning, lock and sign-out times are removed; your organisation’s apply.* | **Use them** to go back to your organisation's times, or **Keep mine**. See [Going back to your organisation's times](#preferences/organisation-times) |
| **Forget your kept workspace?** | The question when you turn **Remember window layout** off: *The workspace kept for your account in this browser is forgotten, and none is kept from now on. Other accounts’ kept workspaces stay.* | **Forget it** to turn it off, or **Keep it**. See [Turning off Remember window layout](#preferences/remember-layout-off) |

### Theme Studio {#preferences-theme-messages}

| Message | Meaning | What to do |
|---|---|---|
| *That is not a colour: use #hex, rgb(…), rgba(…), a colour name or a gradient.* | The typed colour was refused; it is not applied or kept | Type a colour in one of those forms, or leave the field empty for the theme's own value. See [Changing a value](#preferences/changing-a-value) |
| *Use a number from 0 to 1.* | The typed opacity is outside 0 to 1, or not a number | Type a number such as 0.5 |
| *That is not an angle: use, for example, 180deg or to right.* | The typed direction was refused | Type an angle (180deg) or a direction (to right) |
| *That is not a shadow: use, for example, 0 2px 6px rgba(0, 0, 0, 0.1).* | The browser does not read the typed value as a shadow | Type a shadow in that form |
| *A bracket is not closed.* | The value opens a bracket it does not close | Close the bracket, for example rgb(0, 0, 0) |
| *Links, expressions and the characters ; { } < > \ ! and quotes are not allowed here.* | The value holds a link, an expression or one of those characters, which a theme value may never contain | Remove them |
| *That is too long for a theme setting.* | The value is over 300 characters | Type a shorter value |
| *No changes in this theme yet* | Why **Copy configuration** and **Reset all changes** are greyed | Change something first |
| *Paste a configuration first* | Why **Apply** is greyed in **Import…** | Paste a copied configuration |
| *Copied to the clipboard.* | **Copy configuration** worked | Paste the text somewhere you can reach later. See [Keeping and sharing a theme](#preferences/keep-and-share) |
| *The browser did not allow copying here (it needs a secure page). Select the text and copy it yourself.* | The browser gave no clipboard; the text shows in a box instead | Click in the box, copy it with [[Ctrl]]+[[C]], then choose **Close** |
| *That is not a theme configuration: check the text and try again.* | The pasted text could not be read as a configuration; nothing changed | Paste the whole text copied with **Copy configuration** |
| *Nothing in it is a theme setting.* | The pasted text holds no theme changes the studio can use; nothing changed | Check that you pasted a theme configuration from Linkx |
| **Import this theme configuration?** | The question before an import, saying what it replaces, for example *It switches the theme to … and replaces your … changes in … with … settings from the configuration.*, *Its theme is not known here, so it goes to ….* and what is left out | **Import**, or **Cancel** to leave everything as it is |
| *Imported … settings into ….* (with *Left out …: … is not a theme setting, … has a value of the wrong kind or one that is not allowed.* when some were left out) | The import is done; the settings left out were not taken | Nothing to do; change by hand anything that was left out |
| *Remove the … changes in this part?* | The question after **Reset this part** | **Yes, reset**, or **Keep them**. See [Resetting a part](#preferences/reset-part) |
| *This part is back to the theme’s own values.* | **Reset this part** removed your changes in that part | Nothing to do |
| *Remove all … changes?* | The question after **Reset all changes** | **Yes, reset**, or **Keep them** |
| *All changes removed: the theme is back to its own values.* | **Reset all changes** removed every change in the current theme | Nothing to do |

A value typed in **Pick on screen** is checked the same way: a refused value shows its reason under the field and is not applied. See [Picking on screen](#preferences/pick-on-screen).

## Users and service accounts {#users-messages requires=users:manage}

| Message | Meaning | What to do |
|---|---|---|
| *That username is already taken.* | Another account has it | Choose another username |
| *That client ID is already taken.* | Another service account has it | Choose another client ID |
| *The password does not meet the Service’s password rules.* | The password is too weak | Choose a stronger password |
| *A selected role is not accepted by the Service.* | The level is not known | Choose another level |
| *Your account cannot give that role.* | The level is above what you may assign | Ask a superuser |
| *Your account cannot change this account.* | The account is above your level | Ask a superuser |
| *Your account cannot give those permissions.* | You do not hold them | Remove them, or ask a superuser |
| *Privileges come from the role and cannot be given one by one.* | Privileges by hand are not offered | Choose another level |
| *That would lock you out of your own account.* | The change would remove your own access | Ask another administrator |
| *You cannot deactivate your own account. Ask another administrator to do it.* | Your own account cannot be switched off | Ask another administrator |
| *The account no longer exists.* | It was removed meanwhile | Refresh the list |
| *That privilege comes with a role only.* | It cannot be given by hand | Change the level instead |
| *That privilege cannot be given or taken by hand.* | The Service does not allow it | Change the level instead |
| *Your account cannot give or take a privilege it does not hold.* | You do not hold it | Ask an administrator who does |
| *You cannot change your own privileges.* | Self-protection | Ask another administrator |
| *An added privilege needs another one the account would not hold.* | A required privilege is missing | Add it too |
| *Each privilege added or taken away needs a reason.* | A reason is missing | Type a reason of at least 10 characters |
| *The end date is not accepted.* | The date is too near or too far | Choose a date from tomorrow up to 90 days ahead |
| *The level changes: say whether to keep or drop the privileges by hand.* | A choice is needed | Choose **Keep them** or **Drop them** |
| *The username is not accepted: 3 to 120 letters, digits, or . _ @ : -* · *The username is not accepted (3 to 120 letters, digits, or . _ @ : -).* | The Service refused the username | Use only those characters, 3 to 120 of them |
| *The display name is not accepted.* | The Service refused the display name | Change the display name, or leave it empty |
| *Your account cannot grant that role or those permissions.* | The level or privileges are above what your account may give | Ask a superuser |
| *A selected permission is not accepted by the Service.* | The Service does not know a privilege that was sent | Click **Refresh** in Settings, then try again |
| *A required field is missing.* · *The Service does not know a field that was sent.* · *A field is not accepted.* (with the Service's reason) | The Service refused the form as sent | Check the fields named, then try again; if it repeats, contact technical support |
| *The Service does not allow privileges by hand.* | Privileges by hand are switched off in the Service | Change the account's level instead |
| *The privileges by hand were not sent in a form the Service accepts.* | The Service could not read the changes by hand | Click **Refresh** in Settings, open the account again and repeat the change |
| *The role already gives that privilege, or does not give the one taken away.* | A change by hand means nothing at this level | **Withdraw** or **Give back** that change |
| *The Service refused it: …* · *The Service refused these fields: ….* | The Service refused without one of the reasons above | Check the fields named; if it repeats, contact technical support |
| *… The Service said the request was invalid but gave no reason.* | The Service refused without a reason | Check each field, then try again |
| **User not created**: *The user could not be created.* | Creating the account failed without a reason | Try again; if it repeats, contact technical support |
| **User not updated**: *The user could not be updated.* | Saving the account, or its switch, failed without a reason | Try again; if it repeats, contact technical support |
| *At least one allowed role is required.* | No access level is chosen | Choose a level |
| *The level changes and the account has privileges by hand: choose to keep or drop them (Access level).* | You changed the level of an account with privileges by hand | Choose **Keep them** or **Drop them** under **Access level** |
| *…: give a reason of at least 10 characters.* · *…: the reason is longer than 300 characters.* | A new change by hand has no reason, or one of the wrong length | Type a reason of 10 to 300 characters |
| *…: the end date is not a date.* · *…: the end date must be tomorrow (UTC) or later.* · *…: the end date is more than 90 days away.* | The **Until** date of an addition is not accepted | Choose a date from tomorrow up to 90 days ahead |
| *Needs …, which the account would not hold: without it, this does nothing.* | An added privilege needs another one | Add that one too, or choose another level |
| *The Service has not said which privileges this role gives.* | The Service's rules for levels have not loaded | Click **Refresh** in Settings, then reopen the form |
| *The users could not be read.* | The list of accounts could not be read | Click **Refresh** in Settings |
| *The role and privilege rules could not be read. Until they are read, the levels offered are a guess and privileges by hand are not offered.* | The Service's rules could not be read | Click **Retry** |
| *The privilege history could not be read.* | The account's history of changes by hand could not be read | Click **Retry** |
| *The domains could not be read.* · *The Service’s answer could not be read.* | The account's domain access could not be read | Click **Retry** |
| *The domains could not be saved.* | Saving the domain access failed without a reason | Try again |
| *Choose at least one domain. To block the account, deactivate it.* | No domain is chosen and **All domains** is off | Choose a domain, or switch the account off instead |
| **Access restricted**: *You need users:manage to open this tab.* | Your account lost `users:manage` while the tab was open | Close Settings; ask an administrator if you need it |
| **Switch off …?** | The question before an account is switched off | **Switch off**, or **Cancel** |
| **Discard the changes to …?** · **Discard the new account?** | You are closing Modify User or Create user with changes | **Discard**, or **Keep editing** |
| *Protected system accounts cannot be deactivated.* | System accounts are protected | Nothing to do |
| *Protected system account secret cannot be modified.* | System secrets are protected | Nothing to do |
| *Could not copy: select the secret and copy it by hand.* | The browser did not let Linkx copy the new client secret | Select the secret with the mouse and copy it yourself. See [The secret](#service-accounts/secret) |
| **Deactivate service account**: *Deactivate "…"? It can no longer authenticate until it is switched on again.* | The question before a service account is switched off, on its card or from its form | **Deactivate**, or **Cancel** |
| **Service account created**: *The Service returned no secret. Rotate it to get one.* | The account was created, but no secret came back | Click the key to rotate the secret |
| **Secret rotated**: *The Service rotated it but returned no secret. Rotate it again.* | The secret was changed, but the new one did not come back | Rotate it again, and copy the secret this time |
| **Action restricted**: *Protected system account permissions cannot be modified.* | The system service account's permissions are managed by the platform | Nothing to do |
| **Action restricted**: *Protected system accounts cannot be deleted.* | System service accounts are protected | Nothing to do |
| *Failed to create service account.* | Creating the service account failed without a reason; shown at the top of the form | Try again; if it repeats, contact technical support. See [When the Service refuses](#service-accounts/refusals) |
| **Action restricted**: *Failed to update service account.* · *Failed to rotate secret.* · *Failed to delete service account.* | Saving, rotating or deleting failed without a reason | Try again; if it repeats, contact technical support |
| *Failed to load service accounts.* | The list of service accounts could not be loaded | Click **Refresh** in Settings |

## Linkx Vigilance {#vigilance-messages requires=graph:create}

Messages from Settings ▸ **Linkx Vigilance** appear in the page itself, as a question before an action, or as a notification at the corner of the screen with a short heading in bold (shown first below). Linkx words every failure itself; a missing permission is named (*Your account lacks the “…” permission.*). See [Linkx Vigilance](#linkx-vigilance).

### The page and its findings {#vigilance-page-messages}

| Message | Meaning | What to do |
|---|---|---|
| *Failed to load xVigilance health data.* | The engine's health could not be read; shown in red with **Retry request** | Click **Retry request**; if it repeats, contact technical support |
| **No records**: *This audit run processed 0 records, so there are no findings to display.* | You clicked a run that analysed nothing (*call records* for call data). Nothing opens | Nothing to do |
| **No reports found**: *No flagged reports are available for this audit window.* | The run's window has no reports. Nothing opens | Nothing to do |
| **Check failed**: *Could not verify reports; opening the findings anyway.* | The check for the run's reports got no answer; Reports opens on the run's window anyway | Nothing to do; if Reports shows nothing, try again later. See [Findings](#linkx-vigilance/findings) |
| **Summary**: *The browser did not open a new tab: the PDF was downloaded instead; print it from there.* | **Print** in **Download summary**: the browser blocked the new tab | Print the downloaded file, or allow pop-ups for Linkx |
| **Summary**: *Failed to generate the PDF. Please try again.* | The summary PDF could not be made | Try again |

### Pausing and re-analysing {#vigilance-engine-messages requires=users:manage}

| Message | Meaning | What to do |
|---|---|---|
| **Pause Linkx Vigilance**: *Pause Linkx Vigilance? No new windows are analysed, for anyone, until it is resumed.* | The question when you turn the switch to **Engine off** | **Pause engine**, or **Cancel** to leave it running. See [Pause and resume the engine](#linkx-vigilance/pause-resume) |
| **Engine state**: *The engine state could not be changed. Try again.* | Pausing or resuming failed; the switch stays as it was | Try again; if it repeats, contact technical support |
| *Choose a date and time first.* | Why **Confirm rewind** is greyed | Choose a date and time in **Select date & time** |
| **Rewind**: *Choose a date and time in the past.* | The chosen time is later than now; nothing was sent | Choose an earlier date and time. See [Re-analyse history](#linkx-vigilance/re-analyse) |
| **Rewind failed**: *The rewind could not be started. Try again.* | The Service did not start the re-analysis | Try again; if it repeats, contact technical support |

## Related

- [Reference: limits and privileges](#reference)
- [Glossary](#glossary)
