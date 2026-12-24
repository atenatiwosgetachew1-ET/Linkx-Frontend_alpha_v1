---
id: co-analyst
title: The co-analyst
part: Analysts
order: 23
summary: The Linkx AI Co-analyst in the right panel: what it is for, how to ask, and its limits.
windows: right/assistant
requires: graph:create, graph:read, reports:read, reports:read_system, reports:read_evidence
---

The **Linkx AI Co-analyst** is an assistant in the right panel, beside your Graph, Table and Chart windows. You ask it about the graph you are working on: which alerts to look at first, where the critical entities and clusters are, and how to go about the analysis.

> **Note:** The co-analyst guides your analysis; it does not decide it. Check what it points to in the Graph window, its cards and the Chart window before you record a finding.

![The co-analyst](images/co-analyst.png "The Assistant tab: the conversation, the suggested prompts and the message box")

## Who can use it

Every account can open the co-analyst while a **Graph**, **Chart** or **Table** window is in front. With any other window in front, the **Assistant** tab is disabled; its tooltip says "Co-Analyst (select a Graph, Chart or Table window)". With no analysis window open at all, the whole right panel is disabled.

## Where to find it

There are two ways in:

- The **Assistant** tab of the right panel (the speech-bubble icon; its tooltip says **Co-Analyst**).
- The **Co-analyst** card on the right panel's **Overview** tab, with its **Open co-analyst** button.

### The Co-analyst card

The card on **Overview** repeats what the graph's **Graph Alerts** card found (see [Alerts, pinned evidence and groups](#graph-cards)):

| Part | What it shows |
| --- | --- |
| **Suspicious** | Shows when the graph's alert rules flagged something. |
| **Graph Alerts** | The alert summary, for example "2 alerts · 1 high · 1 medium · 25 of 26 entities checked", or **No graph selected**, **No graph loaded**, **Not scanned yet**. |
| **high** / **medium** chips | How many alerts of each severity. |
| Hint | "Ask the co-analyst which to look at first." when there are alerts; otherwise "Ask the co-analyst about this graph." |
| **Open co-analyst** | Opens the **Assistant** tab. When the graph has alerts, a question about them is put in the message box for you. |

## Asking a question

### To ask the co-analyst

1. Bring a Graph, Chart or Table window to the front.
2. Open the right panel's **Assistant** tab, or choose **Open co-analyst** on **Overview**.
3. Type in **Message assistant...**, or check the question already there.
4. Press [[Enter]] or choose **Send message**. [[Shift]] + [[Enter]] starts a new line.

### Suggested prompts

Below the conversation, one click sends a ready question:

- **Analyze this graph**
- **Identify critical nodes**
- **Identify clusters**
- **Summarize the graph**
- **Guide me to analyze the graph**

## Questions about Linkx

Ask the co-analyst how to do something in Linkx, or what something means, and it answers from this manual. For example: *How do I restart a stream?*, *How long is the analyst note kept?* or *What does the stream dot colour mean?*

- The answer is the manual's own text: the table entry, sentence or steps that match your question.
- Under it, **Platform help** lists, one per line, the section the answer comes from and up to two others that may help. Click one to open Help at that section and read around it. Your open windows are minimized first, as [[Ctrl]]+[[`]] does, so Help has the workspace to itself; [[Ctrl]]+[[`]] brings them back.

When the manual has nothing that matches, the co-analyst answers as usual.

## The conversation

| Control | What it does |
| --- | --- |
| **Copy message** | On any message: copies its text. It reads **Copied!** for a moment. |
| **Edit message** | On your own messages: puts the text back in the box to change it. Send it again to replace the message; **Cancel edit** stops editing. |
| **Stop generating** | While a reply is coming: stops it. A notice says **Response Interrupted**. |
| **Reset chat** | Clears the conversation and starts a new one. |
| **Language** | Not available yet. |
| **Scroll to bottom** | Shows when you have scrolled up; brings you back to the latest message. |

## Limits

| Limit | Value |
| --- | --- |
| Length of one message | 100 words. The box counts the words as you type and marks the count past 90. |
| Conversation | Kept only while the **Assistant** tab is open; it is not saved. |

A longer text is cut to 100 words, and a notice says **Word Limit Reached**.

## Troubleshooting

| Symptom | Cause | What to do |
| --- | --- | --- |
| The **Assistant** tab is greyed | No Graph, Chart or Table window is in front. | Bring one to the front. |
| **Open co-analyst** is greyed | The same: the tab is not available. | Bring a Graph, Chart or Table window to the front. |
| "Input text was automatically trimmed to the 100-word limit." | You typed past 100 words. | Shorten the question. |
| "Pasted content was automatically trimmed to fit the 100-word limit." | The pasted text was too long. | Paste less, or split the question. |
| "Cannot paste. Input has already reached the 100-word limit." | The box is full. | Remove words first. |
| An answer does not fit what you see | The co-analyst guides; the graph is the record. | Check the entities in the Graph window, and ask again with more detail. |

## Related

- [The workspace](#workspace): Help, where the source links take you.

- [The Graph window](#graph)
- [Alerts, pinned evidence and groups](#graph-cards)
- [Table and Chart windows](#table-and-chart)
