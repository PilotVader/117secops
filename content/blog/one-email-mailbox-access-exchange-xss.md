---
title: "How One Email Can Become Mailbox Access Without Stealing a Password"
date: "2026-12-12"
excerpt: "A critical Microsoft Exchange Server flaw shows how a crafted email can turn a normal Outlook on the web session into a mailbox-access risk. Here is what beginners, small organisations, and home-lab builders need to know."
seoDescription: "A beginner-friendly guide to CVE-2026-145693, an actively exploited Exchange Server XSS flaw that can let attackers read or send email through a victim’s OWA session."
author: "Samson Otori"
category: "Threats & Incidents"
readTime: 8
image: "/images/blog/exchange-owa-session-hijack-2026/email-to-mailbox-access.svg"
imageAlt: "How one email turns into mailbox access"
tags:
  - Exchange Server
  - Outlook on the web
  - OWA
  - XSS
  - CVE-2026-145693
  - email security
  - blue team
  - SOC
  - patch management
  - homelab security
---

Most people picture an account takeover as a stolen password, a fake login page, or a guessed MFA code.

There is another route: make the victim’s already-open browser session do something it should never do.

That is the risk behind CVE-2026-145693, a critical cross-site scripting, or XSS, vulnerability affecting on-premises Microsoft Exchange Server. Microsoft says a specially crafted email can cause attacker-controlled JavaScript to run in the victim’s Outlook on the web, also called OWA, browser session under required interaction conditions.

In practical terms, the attacker may be able to read or send email as the affected user without directly stealing their password.

This is a serious vulnerability, but it is important to describe it accurately. It is an XSS issue, not confirmed server-side remote code execution. The browser session is the key part of the story.

## The short version

CVE-2026-145693 affects on-premises Exchange Server Subscription Edition at any update level, according to Microsoft’s advisory. Exchange 2016 and Exchange 2019 are already unsupported, so organisations running them should treat this as a permanent exposure until they migrate or replace the service.

Exchange Online is not affected.

Microsoft rated the issue Critical, with a CVSS 3.1 base score of 9.3 and a temporal score of 8.6. CISA added it to the Known Exploited Vulnerabilities catalogue on 7 December 2026, which means it belongs on an organisation’s urgent remediation list.

No confirmed victims, sectors, regions, or named threat actor were provided in the available reporting. That does not make the vulnerability harmless. It means defenders should avoid inventing details that have not been confirmed.

## How can an email lead to mailbox access?

A normal web application should keep data separate from executable code. For example, an email subject should be displayed as text, not interpreted as a command.

An XSS vulnerability breaks that separation.

The attacker prepares content that contains, or causes the application to process, JavaScript in an unsafe way. The victim receives the crafted email and interacts with it in the way required by the vulnerability. When the message is handled in OWA, the browser may run the attacker’s script in the context of the trusted Exchange web session.

A simplified chain looks like this:

1. The attacker sends a specially crafted email.
2. The victim opens or interacts with it in OWA.
3. The browser runs attacker-controlled JavaScript in the trusted session.
4. The script may perform actions available to that user, such as reading or sending mail.
5. The attacker may gain access to sensitive correspondence or use the mailbox to impersonate the victim.

The attacker does not necessarily need to know the password. They are abusing the authority already held by the active browser session.

![Four-step diagram. A normal-looking email arrives. The user opens it in Outlook on the web. Hidden code runs inside their signed-in session. The attacker can then act as the user and read or send mail, without ever learning the password.](/images/blog/exchange-owa-session-hijack-2026/email-to-mailbox-access.svg)

That distinction matters. It also explains why changing a password alone may not be enough after suspected exploitation. Existing sessions, tokens, mailbox rules, and recent activity may need investigation and revocation.

![Comparison. On the left, password theft, where a fake login page captures a password and multi-factor sign-in helps. On the right, this attack, where code in an email runs inside the user's existing session, so multi-factor sign-in doesn't help and installing the Exchange update is the fix.](/images/blog/exchange-owa-session-hijack-2026/password-vs-session.svg)

## What CVE-2026-145693 is not

The public information currently describes this as CWE-79, the common weakness category for improper neutralisation of input during web-page generation, commonly called XSS.

It is not confirmed server-side RCE. That means the available evidence does not show the attacker executing arbitrary operating-system commands directly on the Exchange server through this flaw.

It is still dangerous. A browser session connected to a business mailbox can expose confidential messages, send convincing internal requests, alter workflows, and help an attacker move toward further compromise.

Good security writing keeps both facts in view: do not downplay the impact, and do not inflate the vulnerability into a different one.

## Who needs to pay attention?

The main concern is organisations running on-premises Exchange Server with OWA exposed to users, especially where the service is reachable from the internet.

Pay particular attention if you have:

- Exchange Server Subscription Edition servers that have not been updated or mitigated.
- Unsupported Exchange 2016 or Exchange 2019 installations.
- Internet-facing OWA.
- Users who access OWA through Internet Explorer or Edge IE mode.
- Limited visibility into mailbox sign-ins, session activity, or message actions.

Exchange Online is not affected by this specific vulnerability, according to Microsoft’s advisory. That does not mean every email security risk disappears in the cloud. It means this Exchange Server flaw is about the on-premises product described by Microsoft.

## What should defenders do now?

### 1. Find every internet-facing Exchange system

Start with an inventory. Identify Exchange servers, OWA URLs, reverse proxies, load balancers, test systems, and forgotten hosts.

A server that is “only for testing” is still a real target if it is reachable from the internet.

### 2. Verify the mitigation or update

Microsoft recommends using the Exchange Emergency Mitigation Service on Subscription Edition servers that have been updated since June 2026. Administrators should verify the result with the Exchange Health Checker.

Microsoft also describes a manual path using the EOMT and the mitigation associated with CVE-2026-42897.

Do not assume that installing a tool means the protection is active. Confirm the server’s status, record what was applied, and check again after maintenance or configuration changes.

### 3. Avoid OWA through Internet Explorer or IE mode

The mitigation does not protect OWA accessed through Internet Explorer or Edge IE mode. Users and administrators should avoid those access paths while this issue is being handled.

This is one of those small compatibility details that can decide whether a mitigation works in practice. Security controls are only useful on the path people actually use.

### 4. Watch mailbox and session activity

Review suspicious sign-ins and unusual OWA activity. Look for unexpected sent messages, forwarding rules, deleted messages, mailbox searches, or access at unusual times.

If exploitation is suspected, revoke active sessions and investigate the account and mailbox. Consider password resets and broader incident-response actions based on what the evidence shows.

Revoking sessions is not a substitute for fixing the Exchange server. It is a containment step while the root cause is addressed.

### 5. Apply Microsoft’s permanent fix when released

Mitigations reduce risk. They are not the same as a permanent security update.

Track Microsoft’s Exchange security guidance and apply the permanent fix as soon as it is available and tested for your environment. Keep evidence of the update, validation, and any exceptions.

## What should a small organisation do?

A small team does not need a huge security operations centre to take sensible action.

Use a short checklist:

- Ask whoever manages email whether Exchange is hosted on-premises.
- Confirm whether OWA is exposed to the internet.
- Check whether the server is Subscription Edition, Exchange 2016, or Exchange 2019.
- Verify the Microsoft mitigation or update rather than relying on memory.
- Make sure users are not using IE mode for OWA.
- Review recent mailbox and sign-in activity.
- Revoke sessions and investigate if anything looks suspicious.
- Plan migration away from unsupported Exchange versions.

If the organisation cannot confidently answer those questions, that uncertainty is itself a useful finding. It tells you where to start.

## A safer home-lab lesson

Do not expose Exchange Server to the internet just to practise security testing. A home lab should teach you skills without creating a public target.

To study XSS safely, use a deliberately vulnerable local web application, such as a training app designed for security education. Keep it isolated, use fake data, and practise the defensive side:

- Identify where untrusted input enters the application.
- Observe how unsafe output becomes browser code.
- Test how output encoding changes the result.
- Explore Content Security Policy, or CSP, as a browser-side layer of defence.
- Review logs and write a short incident timeline.

The point is to learn the mechanism, not to recreate a vulnerable public-facing mail server.

## Final takeaway

One email can become a mailbox-access problem when a vulnerable web application lets attacker-controlled script run inside a trusted browser session.

CVE-2026-145693 is a reminder that email security is not only about malicious attachments and fake login pages. The webmail application, the browser session, the server’s update status, and the organisation’s response process all matter.

If you run on-premises Exchange, identify exposure, verify the mitigation, avoid IE mode, inspect mailbox activity, revoke suspicious sessions, and apply Microsoft’s permanent fix when available.

## Sources

- [Microsoft Security Response Center advisory](https://msrc.microsoft.com/update-guide/en-US/advisory/CVE-2026-145693)
- [Microsoft Exchange guidance on CVE-2026-145693](https://techcommunity.microsoft.com/blog/exchange/addressing-the-exchange-server-december-2026-vulnerability-cve-2026-145693/4579588)
- [Microsoft December 2026 Exchange security updates](https://techcommunity.microsoft.com/blog/exchange/released-december-2026-exchange-server-security-updates/4579442)
- [CISA KEV announcement](https://www.cisa.gov/news-events/alerts/2026/12/07/cisa-adds-one-known-exploited-vulnerability-catalog)
- [NVD entry](https://nvd.nist.gov/vuln/detail/CVE-2026-145693)
- [BleepingComputer report](https://www.bleepingcomputer.com/news/security/cisa-orders-feds-to-mitigate-exploited-exchange-flaw-by-thursday/)
