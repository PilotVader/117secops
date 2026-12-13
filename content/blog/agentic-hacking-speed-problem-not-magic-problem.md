---
title: "Agentic Hacking Is a Speed Problem, Not a Magic Problem"
date: "2026-12-13"
excerpt: "Agentic offensive frameworks can plan a sequence, use ordinary security tools, read the results, retry after failure, and continue toward an operator-set goal. The defensive lesson is practical: reduce exposed attack paths, limit secrets and privileges, and detect behaviour at machine speed."
seoDescription: "A beginner-friendly guide to agentic offensive frameworks such as ARTEX, PentAGI, and CAIRN, what they change for defenders, and how to reduce the risk without AI hype."
author: "Samson Otori"
category: "AI & Automation"
readTime: 9
image: "/images/blog/agentic-speed-2026/agentic-speed-hero-16x9.png"
imageAlt: "Illustration of a fast loop of five steps: plan, ordinary tools, result, adapt and report. The loop sits inside a green boundary ring, a human operator's hand rests on an approval switch outside it, and security monitoring screens watch from behind."
tags:
  - agentic AI
  - ARTEX
  - PentAGI
  - CAIRN
  - CyberStrikeAI
  - AI security
  - threat detection
  - blue team
  - SOC
  - secrets management
  - cloud security
  - incident response
---

# Agentic Hacking Is a Speed Problem, Not a Magic Problem

The phrase “AI-powered hacking” can make cybersecurity sound like science fiction. It suggests a machine that thinks like an attacker, finds every weakness, and breaks into anything on its own.

The real lesson from recent reporting is more practical and more useful: agentic offensive frameworks can make familiar attack work faster, more persistent, and easier to scale.

Frameworks such as ARTEX, PentAGI, and CAIRN can help an operator plan a sequence of tasks, call ordinary security tools, read the results, retry after a failed step, and continue toward an objective set by a human. Google Threat Intelligence Group and Mandiant have observed these frameworks in intrusion activity. Microsoft has reported ARTEX use in several campaigns, including activity associated with Storm-0940 and an intrusion involving CyberStrikeAI.

That does not mean every operation is fully autonomous. It does not mean every scan is a breach. It does mean defenders have less time to rely on slow, manual assumptions.

The most useful summary is this:

**Agentic hacking changes the tempo. It does not repeal the fundamentals of security.**

## What is an agentic offensive framework?

An agentic offensive framework is software that connects an AI model to a collection of security and administration tools.

A traditional script might perform one defined task: check a list of hosts, query an API, or test a known condition. An agentic workflow can be given a broader objective and then coordinate several tasks around it.

At a high level, the workflow looks like this:

1. **Plan:** Decide which steps might help reach the operator’s objective.
2. **Use ordinary tools:** Run familiar discovery, web, identity, or cloud-management tools.
3. **Read the result:** Interpret what came back from the target.
4. **Retry or adapt:** Change the next step when a request fails or reveals a new path.
5. **Report:** Summarise discovered systems, credentials, permissions, or progress for the operator.

The individual tools may not be new. Scanning, web requests, credential testing, cloud queries, and scripting have existed for years. The change is the coordination loop and the speed at which it can repeat.

A human may still choose the target, provide access, set limits, approve important decisions, or review the output. The framework can automate portions of the work without becoming a completely independent attacker.

## Why does speed matter?

Security teams often work with a time budget. A vulnerability is discovered, an alert appears, or a secret is exposed. Defenders then need to identify the asset, understand the risk, contain the activity, and fix the weakness.

Agentic tooling can shorten the attacker’s side of that timeline.

The UK National Cyber Security Centre has warned that familiar weaknesses are being exploited faster. Forgotten websites, old systems, exposed services, weak credentials, and leaked secrets can be found and tested at a pace that is difficult to match with manual investigation alone.

This creates a simple imbalance:

- The defender may need to confirm which of 2,000 systems is real and important.
- The attacker’s tooling may test many reachable systems while keeping track of results.
- A failed attempt may not end the operation; it may cause the next variation to be tried.

The framework does not need a revolutionary new exploit to cause trouble. It may be enough to find an old weakness that was already exposed and waiting for attention.

## The GitHub-secret-to-Key Vault example

One Microsoft observation illustrates the risk of speed and follow-on activity.

Microsoft reported an agentic workflow that moved from searching public GitHub repositories for exposed secrets to taking data from Azure Key Vault in five minutes.

The important lesson is not the exact timing as a promise that every attack will move that quickly. It is the chain:

1. A secret is accidentally published.
2. Automated tooling finds and classifies it.
3. The secret is tested against a real service.
4. The attacker follows the permissions it provides.
5. Cloud data or further credentials become reachable.

![Four-step diagram: a code repository, an exposed key, a cloud vault, and a green shield with a rotation arrow. Labels read Repository, Exposed key, Cloud vault, and Rotate plus revoke, showing that a leaked key is replaced and switched off.](/images/blog/agentic-speed-2026/agentic-speed-secret-chain-4x3.png)

Secret exposure has always been dangerous. Agentic tooling can reduce the time between exposure and abuse, which makes secret removal and rotation more urgent.

Removing a secret from the latest version of a repository is not enough if the old value remains valid. The affected credential needs to be revoked or replaced, and systems that used it should be checked for unexpected access.

## What Microsoft and Google/Mandiant observed

Google Threat Intelligence Group and Mandiant reported seeing frameworks including ARTEX, PentAGI, and CAIRN used in real intrusion activity. Their observations describe frameworks that can support multiple stages of an operation, including reconnaissance, vulnerability work, troubleshooting, and preparation for further access.

Microsoft has separately described ARTEX use by multiple actor groups. Its reporting on Storm-0940 linked ARTEX to rapid attacks against organisations and cloud environments. Microsoft has also described a CyberStrikeAI-linked intrusion against an internet service provider, where activity moved quickly across Linux systems. In that case, Microsoft later observed the operator replace the CyberStrikeAI console with a modified version of ARTEX called “Hounded.”

That change does not prove that every ARTEX-related operation belongs to the same actor. Microsoft has specifically noted that ARTEX reuse by multiple groups makes the framework alone a poor attribution signal.

The evidence also has limits. Rapid activity can be consistent with AI-assisted orchestration without proving that an AI system made every decision. A controlled test can demonstrate capability without proving reliable compromise of hardened enterprise environments.

Good reporting should separate three different statements:

- **Attempted access:** The system was probed, scanned, or targeted.
- **Confirmed privilege:** The attacker obtained a specific account, token, role, or administrative capability.
- **Confirmed impact:** Data was accessed, changed, stolen, or used to affect operations.

Those are not interchangeable. A scan is not a breach, every sign-in is not data theft, and every operation is not fully autonomous.

## How should defenders respond?

The response is not to buy a magic AI detector. It is to reduce the number of useful paths an automated workflow can find and to improve the speed of your own detection and containment.

![Six protective layers around a core, from outside in: asset inventory, short-lived identity, least privilege, segmentation, a restricted control plane, and behavioural telemetry.](/images/blog/agentic-speed-2026/agentic-speed-defence-layers-16x9.png)

### 1. Know what is exposed

Maintain an accurate inventory of internet-facing websites, APIs, remote access services, cloud applications, identity providers, repositories, and forgotten systems.

Agentic tooling is especially useful against organisations that do not know what they own. Old websites and legacy equipment can remain reachable long after the team that created them has moved on.

### 2. Remove and rotate secrets

Keep credentials, tokens, private keys, and API keys out of source code and public repositories. Turn on secret scanning and push protection where available.

If a secret is exposed, remove it from the code and invalidate or rotate the live credential. Review where it was used, who accessed it, and what permissions it granted.

A vault helps store secrets safely, but it does not make an already-leaked credential harmless. The old value still needs to be replaced.

### 3. Prefer short-lived credentials

Long-lived credentials give an attacker more time to test, reuse, and spread. Use short-lived tokens, managed identities, workload identity controls, and time-bound access where the platform supports them.

The goal is to reduce the value of one stolen secret and make suspicious reuse easier to spot.

### 4. Apply least privilege

A service principal, application, build system, or automation account should have only the permissions it needs.

Review who can read Key Vault, assign roles, create application credentials, access production data, or change network settings. A secret that grants read-only access to one service is a very different risk from a credential that can assign an administrator role.

### 5. Segment important systems

Separate public applications from identity systems, databases, management interfaces, and sensitive data. Restrict east-west movement so a compromised web server cannot freely reach every internal service.

Segmentation does not stop every intrusion, but it makes the next step harder and gives defenders more opportunities to detect the attempt.

### 6. Restrict control-plane access

Protect cloud management interfaces, Key Vault, application registration, role assignment, and deployment systems. Limit which networks, identities, and administrators can perform high-impact changes.

Pay particular attention to new application credentials, unusual consent, unexpected role assignments, and service-principal activity from unfamiliar locations.

### 7. Monitor behaviour, not just tool names

Attackers can change a framework’s branding, console, user agent, or infrastructure. A durable detection strategy focuses on behaviour:

- A burst of reconnaissance followed by exploitation attempts.
- Many failed sign-ins followed by a successful service-principal login.
- A web process starting a shell or scripting interpreter unexpectedly.
- New web-accessible files appearing after an application event.
- Rapid reads of configuration, environment, or secret files.
- Key Vault access from an unusual application, location, or workload identity.
- Credential changes or privileged role assignments immediately after suspicious sign-ins.

These signals can have benign explanations, so they should trigger investigation rather than automatic conclusions. The best alerts connect events into a timeline.

## What should beginners take from this?

You do not need to build or run an offensive agent to understand the defensive lesson.

Start with a simple question: if a tool could inspect our public systems continuously, what would it find first?

The answer may be an old test site, a forgotten cloud identity, a secret in a repository history, an overprivileged service principal, or a management interface exposed to the internet.

Then ask a second question: how quickly would we know if that weakness was being used?

That points toward practical learning projects:

- Build an inventory of your lab systems and exposed services.
- Use fake credentials and practise secret rotation.
- Create short-lived lab tokens instead of permanent keys.
- Review service-principal and cloud-control-plane logs.
- Generate a harmless test event and write the timeline from alert to containment.
- Practise separating evidence from assumptions in an incident note.

Keep any testing inside an isolated, authorised lab. Do not point security tools at systems you do not own or have permission to assess.

## Final takeaway

Agentic offensive frameworks are best understood as force multipliers for familiar attack work.

They can plan, call ordinary tools, read results, retry after failure, and continue toward an operator-set objective. That can make reconnaissance, credential abuse, vulnerability exploitation, and cloud follow-on activity faster and more persistent.

But the technology is not magic, and the reporting has limits. Human operators still matter. Controlled tests do not prove universal enterprise compromise. Tool use does not automatically identify an actor. A scan is not a breach, a sign-in is not proof of data theft, and an AI-assisted workflow is not necessarily fully autonomous.

The defensive answer is familiar and urgent: know your assets, remove and rotate secrets, use short-lived credentials, limit privileges, segment critical systems, restrict control-plane access, and monitor behaviour across identity, endpoint, network, and cloud logs.

The better your basics are, the fewer useful paths an automated attacker can find. A slightly less cinematic conclusion, perhaps, but much more useful before the coffee gets cold.

## Sources

- [Google Cloud GTIG/Mandiant: ARTEX and Friends: Enter Agentic Offensive Frameworks](https://cloud.google.com/blog/topics/threat-intelligence/artex-and-friends-enter-agentic-offensive-frameworks)
- [Microsoft: AI-driven, large-scale nation-state campaign using ARTEX](https://www.microsoft.com/en-us/security/blog/2026/10/21/storm-0940-uses-artex-agentic-ai-connectwise-supply-chain-compromise/)
- [Microsoft: Threat actors use AI-assisted framework to target Linux systems](https://www.microsoft.com/en-us/security/blog/2026/12/01/threat-actors-use-ai-assisted-framework-to-target-linux-systems-cyberstrike/)
- [Microsoft: Threat actors use agentic AI tooling to find and abuse exposed secrets](https://www.microsoft.com/en-us/security/blog/2026/11/05/threat-actors-use-agentic-ai-tooling-to-find-and-abuse-exposed-secrets/)
- [Microsoft: What defenders need to know about ARTEX](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/)
- [UK NCSC: Familiar weaknesses, exploited faster: defending against agentic cyber attacks](https://www.ncsc.gov.uk/blogs/familiar-weaknesses-exploited-faster-defending-against-agentic-cyber-attacks)
