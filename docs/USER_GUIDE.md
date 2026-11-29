# User guide

## Sign in and settings
Sign in at the web address given by your administrator. Settings lets you change your password and switch light or dark mode. Your session renews automatically while you work.

## Investigator or analyst: working a case
Investigators create, edit, advance, review and close cases. Analysts work inside cases (upload, verify and download evidence, update response actions, generate ATT&CK candidates) but do not create, edit, advance or close them.

1. **Investigations > New investigation.** Choose a scenario; it selects the response playbook.
2. **Evidence tab.** Upload logs and files. Text logs become timeline events using the times inside the log. Identical content is flagged before you store it again.
3. **Timeline and Indicators tabs.** Review events and extracted IP addresses.
4. **Reconstruction & ATT&CK tab.** Read the classification, risk and explanation. Generate ATT&CK candidates; an investigator validates each one.
5. **Incident response tab.** Apply the playbook, mark actions done with notes, then use "Complete phase and advance".
6. **Communications tab.** Draft messages. External audiences (donor, partner, regulator) need a rationale and a need-to-know confirmation. After approval, record the channel and recipients when it is sent.
7. **Post-incident review tab.** Record root cause, conclusion, lessons learned and recovery status. A GRC manager or administrator approves the report. Closing the investigation needs all of this.
8. **Report tab.** Download the Markdown incident report.
Treat classifications as leads. Check them against the original evidence.

## GRC manager
Place or release preservation holds, set retention dates and approve or reject communications on the Evidence and Communications tabs. Dispose of evidence only after retention expires and with no hold. The Governance page shows how CARE supports NIST, ISO and ASVS controls.

## Auditor
Read-only access to cases, evidence records and custody history, plus the audit log under Users & Audit. Auditors cannot download evidence files.

## Administrator
Create users and assign roles, disable accounts that should lose access, and review the audit log.
