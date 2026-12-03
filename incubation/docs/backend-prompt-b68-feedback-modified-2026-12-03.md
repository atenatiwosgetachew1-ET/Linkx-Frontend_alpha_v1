# B-68. STR feedback: say when the results were modified by the analyst

From the Linkx incubation frontend, 2026-12-03.

## Why

An analyst may adjust an alert's graph, tables and charts in Linkx and save the results from those windows. Reports marks such results **Modified**, and the feedback PDF now says so too. The feedback sent to the parent (H-5) does not: the parent cannot tell an adjusted picture and tables from the Service's own analysis.

## Asked

1. Accept one more optional field in the feedback body (`POST` feedback, H-5): `results_modified` (boolean; absent means false).
2. Keep it with the feedback record, and return it on the alert wherever the sent feedback is returned.
3. Pass it on to the parent in the delivery, under whatever name suits the parent's contract.

## Questions

1. Does the feedback route refuse unknown fields today? The frontend will not send `results_modified` until you answer.
2. Does the parent's contract have room for it, or does it need a change on their side?
3. Would you rather derive it yourselves (the Service knows whether alert results were saved from the windows) than take the frontend's word?

Nothing else in the feedback changes.
