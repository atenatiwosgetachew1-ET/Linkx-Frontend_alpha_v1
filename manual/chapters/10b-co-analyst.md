---
id: co-analyst
title: The co-analyst
part: Analysts
order: 23
summary: The Linkx AI Co-analyst in the right panel: what it is for, how to ask, and its limits.
windows: right/assistant
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

The **Linkx AI Co-analyst** is an assistant in the right panel, beside your Graph, Table and Chart windows. It is meant to help with the graph you are working on: which alerts to look at first, where the critical entities and clusters are, and how to go about the analysis.

> **Note:** The co-analyst is marked **Preview**. Its header says "Sample replies only: they are not read from your graph." Its answers about graphs are fixed samples, the same whatever your graph holds: they do not describe your data. Only its answers about how Linkx works are real, taken from this manual. Read your graph itself in the Graph window, its cards and the Chart window, and never record a finding from a co-analyst reply.

![The co-analyst](images/co-analyst.png "The Assistant tab: the conversation, the suggested prompts and the message box")

## Who can use it {#who}

Every account can open the co-analyst while a **Graph**, **Chart** or **Table** window is in front. With any other window in front, the **Assistant** tab is disabled; its tooltip says "Co-Analyst (select a Graph, Chart or Table window)". With no analysis window open at all, the whole right panel is disabled.

## Where to find it {#where}

There are two ways in:

- The **Assistant** tab of the right panel (the speech-bubble icon; its tooltip says **Co-Analyst**).
- The **Co-analyst** card on the right panel's **Overview** tab, with its **Open co-analyst** button.

### The Co-analyst card {#overview-card}

The card on **Overview** repeats what the graph's **Graph Alerts** card found (see [Alerts, pinned evidence and groups](#graph-cards)). With a Chart or Table window in front, it speaks of the graph behind that window. This part does read your graph: it shows the alert scan's own summary.

| Part | What it shows |
| --- | --- |
| **Suspicious** | Shows when the graph's alert rules flagged something. Its tooltip says "The graph's alert rules flagged something here". |
| **Graph Alerts** | The alert summary, as on the Graph Alerts card, for example "2 alerts · 1 high · 1 medium · 25 of 26 entities checked" or "No alerts in this graph."; "Alert rules are off." when the graph's alert rules are disabled; otherwise **No graph selected**, **No graph loaded** or **Not scanned yet**. |
| **high** / **medium** chips | How many alerts of each severity. |
| Hint | "Ask the co-analyst which to look at first." when there are alerts; "Ask the co-analyst about this graph." when there are none; "Select a Graph, Chart or Table window to ask about its graph." when no such window is in front; "Load a graph to ask about it." when the graph is empty. |
| **Open co-analyst** | Opens the **Assistant** tab. When the graph has alerts, a question about them is put in the message box for you, for example "This graph has 2 alerts (1 high). Which should I look at first, and why?". It is not sent until you send it. |

## Asking a question {#asking}

### To ask the co-analyst

1. Bring a Graph, Chart or Table window to the front.
2. Open the right panel's **Assistant** tab, or choose **Open co-analyst** on **Overview**.
3. Type in **Message assistant...**, or check the question already there. The box grows up to 10 lines.
4. Press [[Enter]] or choose **Send message**. [[Shift]] + [[Enter]] starts a new line.

**Send message** is greyed while the box is empty, while a reply is coming, and when the text is over 100 words. While a reply is coming, the box itself is greyed too.

### The starting conversation {#start}

The tab opens with a short sample conversation already in it: a welcome ("Hello! I am your Linkx AI Assistant. How can I help analyze your active workspace today?") and one sample question and answer. They are examples, not about your work. **Reset chat** clears them and leaves one line: "Chat instance reset. How can I help analyze your workspace today?"

### Suggested prompts {#prompts}

Below the conversation, one click sends a ready question. Each gets a fixed sample reply, for example "Analyzing graph topology... 65 active nodes and 120 connecting edges are active with 0 anomalies.": the figures are samples, not counted from your graph. The prompts are greyed while a reply is coming.

- **Analyze this graph**
- **Identify critical nodes**
- **Identify clusters**
- **Summarize the graph**
- **Guide me to analyze the graph**

## Questions about Linkx {#questions-about-linkx}

Ask the co-analyst how to do something in Linkx, or what something means, and it answers from this manual. For example: *How do I restart a stream?*, *How long is the analyst note kept?* or *What does the stream dot colour mean?*

- The answer is the manual's own text: the table entry, sentence or steps that match your question.
- It answers only from the chapters and sections your account may read, as Help does: a part of the manual about something your account cannot use is never quoted.
- Under it, **Platform help** lists, one per line, the section the answer comes from and up to two others that may help. Click one to open Help at that section and read around it. Your open windows are minimized first, as [[Ctrl]]+[[`]] does, so Help has the workspace to itself; [[Ctrl]]+[[`]] brings them back.

When the manual has nothing that matches, the co-analyst only repeats your question back as a sample reply ("Received request: "…". Workspace telemetry parameters updated cleanly."). Rephrase the question with the words on the screen, or open Help.

## The conversation {#conversation}

| Control | What it does |
| --- | --- |
| **Copy message** | On any message: copies its text. It reads **Copied!** for about two seconds. |
| **Edit message** | On your own messages: puts the text back in the box, which then reads **Edit your message...**. Send it again to replace the message in place; **Cancel edit** stops editing. |
| **Stop generating** | While a reply is coming: stops it. A notice says **Response Interrupted**: "Co-analyst response generation was stopped." |
| **Reset chat** | Clears the conversation and starts a new one. |
| **Language** | Not available yet (greyed). |
| **Scroll to bottom** | Shows when you have scrolled up; brings you back to the latest message. |

## Limits {#limits}

| Limit | Value |
| --- | --- |
| Length of one message | 100 words. While you type, the box shows the count as "… / 100 words", highlighted past 90. |
| Conversation | Kept only while the **Assistant** tab is open; it is not saved. |

A longer text is cut to 100 words, and a notice says **Word Limit Reached**.

## Troubleshooting {#troubleshooting}

| Symptom | Cause | What to do |
| --- | --- | --- |
| The **Assistant** tab is greyed | No Graph, Chart or Table window is in front. | Bring one to the front. |
| **Open co-analyst** is greyed | The same: the tab is not available. | Bring a Graph, Chart or Table window to the front. |
| "Input text was automatically trimmed to the 100-word limit." | You typed past 100 words. | Shorten the question. |
| "Pasted content was automatically trimmed to fit the 100-word limit." | The pasted text was too long. | Paste less, or split the question. |
| "Cannot paste. Input has already reached the 100-word limit." | The box is full. | Remove words first. |
| An answer does not fit what you see | Replies about graphs are fixed samples (**Preview**): they are not read from your graph. | Read the graph itself in the Graph window and its cards. |
| **Send message** is greyed | The box is empty, a reply is coming, or the text is over 100 words. | Type a question, wait, or shorten it. |
| A Linkx question gets "Received request: …" back | Nothing in the manual your account may read matches it. | Use the words on the screen, or open Help. |

## Related {#related}

- [The workspace](#workspace): Help, where the source links take you.

- [The Graph window](#graph)
- [Alerts, pinned evidence and groups](#graph-cards)
- [Table and Chart windows](#table-and-chart)
