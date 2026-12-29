---
title: "PaperCut Holiday Security Release: What Internet-Facing Print Servers Should Check"
date: "2026-12-29"
excerpt: "PaperCut’s December 2026 security release gives administrators a defensive checklist for internet-facing NG and MF servers, before and after upgrading."
seoDescription: "A defensive PaperCut NG and MF checklist covering the December 2026 releases, internet exposure, account changes, scans, plugins, logs and outbound connections."
author: "Samson Otori"
category: "Threats & Incidents"
readTime: 4
image: "/images/blog/generated/five-drafts-2026-12-29/papercut-hero-print-room-16x9.png"
imageAlt: "A cutaway isometric print room with copiers and a server rack, lit with a warm glow"
draft: false
tags:
  - PaperCut
  - print server security
  - NG
  - MF
  - patching
  - internet-facing services
  - incident response
  - blue team
---

## Print servers are part of the security boundary

Print infrastructure is easy to overlook because it feels operational rather than strategic. In practice, a print server may hold user accounts, administrator settings, plugins, scan destinations and connections to other systems. If it is reachable from the internet, it deserves the same defensive attention as any other exposed service.

PaperCut says NG/MF 26.0.8 and 25.0.15 are available in its December 2026 security release. NG/MF 24.x or earlier must move to 26.0.8. The vendor warns about targeted exploitation of internet-reachable servers and recommends checking accounts, administrator changes, scan and configuration changes, plugins, logs, restarts and outbound connections.

PaperCut’s wording is vendor reporting. The references supplied for this draft do not independently verify the vendor’s description of AI activity or establish a complete victim list. The safe response is therefore straightforward: update, reduce exposure and review the places where a print server could show unexpected activity.

## Before the upgrade

### Confirm the estate

List every PaperCut NG and MF server, exact version, owner, operating system, public address, reverse proxy and network path. Include test servers and sites that are managed by a different team.

Record which servers are internet-reachable and why. If the answer is “we are not sure”, treat that as a priority investigation rather than an excuse to leave the setting unchanged.

### Check the release path

Compare each server with PaperCut’s security bulletin and move to the vendor-recommended fixed release, 26.0.8 or 25.0.15 as applicable to the deployment. Follow the change process, preserve relevant configuration and confirm that printing and scanning work after the change.

If a server may already be compromised, coordinate evidence preservation with the incident owner before making changes that could remove useful records.

### Limit unnecessary reachability

Review firewall rules, NAT, reverse proxies and remote administration. An internet-facing print server should have a clear business reason and a controlled path. Where possible, restrict management and user access to the networks that need it.

Do not assume the update makes public exposure harmless. Patching and boundary control solve different problems.

![A cutaway isometric office with several copiers and a separate purple-lit server room behind a door, showing limited exposure](/images/blog/generated/five-drafts-2026-12-29/papercut-reduce-exposure-4x3.png)

## After the upgrade: the review checklist

### Accounts and administrator changes

Look for new accounts, unexpected administrator roles, changed email addresses, altered permissions and activity outside normal maintenance windows. Compare each change with approved work.

Review service accounts as well as human accounts. A forgotten automation identity can be as important as a new administrator account when building a timeline.

### Scan and configuration changes

Check for new scan destinations, altered workflows, changed printer settings, unexpected templates, modified network paths or configuration values that do not match the known baseline.

The goal is not to declare every change malicious. It is to separate authorised operational change from activity that needs investigation.

### Plugins and extensions

Inventory installed plugins and compare them with the approved list. Check for newly added, replaced or modified extensions and confirm who authorised them.

Plugins deserve attention because they can add capability and connections beyond the core print service. Keep the review factual and preserve the files or configuration needed for later analysis.

### Logs and restarts

Review application, operating-system, reverse-proxy and firewall logs. Look for unusual logins, administrative actions, repeated failures, unexpected restarts and gaps in logging.

A restart is not proof of compromise. It is a timeline event. Note when it happened, who initiated it and whether it matches maintenance or recovery work.

### Outbound connections

Check where the server connects out, when those connections occur and whether the destinations are expected. Compare firewall or network telemetry with normal PaperCut behaviour and approved integrations.

Unexpected outbound traffic should trigger a measured investigation, not an assumption about attribution. Preserve evidence and involve the owner of the affected network path.

![A desk with a clipboard checklist with one ticked item, a printer, a server diagram, an open log book and puzzle pieces](/images/blog/generated/five-drafts-2026-12-29/papercut-review-checklist-background-4x3.png)

## A useful small-team workflow

Split the work into three columns: patch status, exposure status and review status. Assign one owner and one evidence location to each server. That prevents the common failure mode where everyone assumes somebody else checked the test site, the logs or the public firewall rule.

For a homelab, the same workflow can be a short exercise. Create a known-good configuration snapshot, update in a test window, check accounts and plugins, review logs and confirm the outbound connection list. You are practising the response pattern, not trying to recreate an incident.

## Keep the claim boundary clear

The vendor’s bulletin is the source for the release numbers, warning and recommended checks. It is not a complete independent investigation into every event described around the release. A good defensive article can say both things at once: the update is important, and the public evidence does not justify inventing victims, actors or a universal compromise story.

## Sources

- [PaperCut advance notice for the December 2026 security update](https://www.papercut.com/kb/Main/advance-notice-papercut-ng-mf-security-update-scheduled-for-tuesday-29-december-2026/)
- [PaperCut December 2026 security bulletin](https://www.papercut.com/kb/Main/papercut-ng-mf-security-bulletin-29-dec-2026/)
