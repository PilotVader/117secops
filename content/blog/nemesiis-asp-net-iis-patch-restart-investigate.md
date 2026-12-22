---
title: "NemesIIS: Patch, Restart, Then Investigate Your ASP.NET Servers"
date: "2026-12-13"
excerpt: "CVE-2026-142748 is a critical, actively exploited flaw in the runtime-compilation pipeline used by classic ASP.NET on .NET Framework. Learn who is exposed, why a reboot matters, and what to investigate after patching."
seoDescription: "A beginner-friendly guide to NemesIIS, CVE-2026-142748: affected classic ASP.NET/.NET Framework systems, patching, reboot requirements, and safe post-compromise checks."
author: "Samson Otori"
category: "Threats & Incidents"
readTime: 8
image: "/images/blog/nemesiis-iis-2026/nemesiis-hero-v2-16x9.png"
imageAlt: "Illustration of a glowing server rack in a dark server room, with a network cable running out of frame. A green protective shield covers the rack and a circular restart symbol glows above it. A security analyst in a purple hoodie studies a tablet beside a cart of log printouts lit by an amber lamp. Patch, restart, then investigate."
tags:
  - NemesIIS
  - CVE-2026-142748
  - Microsoft IIS
  - ASP.NET
  - .NET Framework
  - remote code execution
  - patch management
  - incident response
  - blue team
  - SOC
  - homelab
---
A web server can look ordinary from the outside while quietly running some of an organisation’s most important services.

That is why CVE-2026-142748, known as NemesIIS, deserves attention from anyone responsible for Microsoft web applications. It is a Critical, CVSS 9.8 pre-authentication remote-code-execution and code-injection vulnerability in the runtime-compilation pipeline used by classic ASP.NET on Microsoft .NET Framework.

The important detail is the scope: this is not a generic flaw in every IIS installation. It affects vulnerable IIS-hosted applications that use classic ASP.NET and the relevant .NET Framework functionality. ASP.NET Core and modern .NET 5 or later are distinct technologies and should not be included automatically.

Microsoft is tracking active exploitation. The UK National Cyber Security Centre says it is aware of active exploitation, while Huntress and Palo Alto Networks Unit 42 have independently observed exploitation activity.

The practical advice is simple to remember:

**Patch, restart, then investigate.**

## What is NemesIIS?

IIS, short for Internet Information Services, is Microsoft’s web-server software. Organisations use it to publish websites, APIs, portals, and internal applications.

ASP.NET is a Microsoft web-application framework that can run on IIS. Older or “classic” ASP.NET applications use the .NET Framework, including versions in the 3.5 and 4.x families. Newer ASP.NET Core applications use a different technology path and should not be treated as automatically affected by this vulnerability.

CVE-2026-142748 is connected to how vulnerable classic ASP.NET applications handle runtime compilation. Runtime compilation is a legitimate development and application feature, but a flaw in that pipeline can allow an unauthenticated attacker to reach dangerous server-side behaviour.

In plain language, a remote attacker may be able to send a request to an exposed application and make the server execute code with the permissions available to that application.

No prior login is required, and no user interaction is required. The attacker does not need a valid account before attempting exploitation.

## Who may be affected?

The affected scope is narrower than “all IIS servers,” but it is broad enough to matter in real environments.

A system may be exposed when it runs an IIS-hosted application using classic ASP.NET on the .NET Framework and the vulnerable ASP.NET functionality or runtime-compilation path is in use. The UK NCSC lists affected use cases involving .NET Framework 3.5, 4.6.2, 4.7, 4.7.1, 4.7.2, 4.8, and 4.8.1.

Microsoft says potentially exposed servers can include systems running:

- Exchange Server.
- SharePoint Server.
- Remote Desktop Web Access.
- Third-party ASP.NET applications and frameworks.
- Custom business portals and web services built on classic ASP.NET.

That list is not a declaration that every installation of each product is vulnerable. Exposure depends on the application, framework, configuration, and relevant functionality in use.

ASP.NET Core and modern .NET 5 or later are separate technology paths. Do not include them in an affected inventory simply because the word “ASP.NET” appears in a product description.

![Two server racks side by side. The older rack on the left glows amber with a warning sign and is labelled &quot;Affected path: Classic ASP.NET on .NET Framework. Assess now: patch, fully restart, investigate.&quot; The modern grey rack on the right, under a magnifying glass, is labelled &quot;Separate path: ASP.NET Core and modern .NET 5+. Different technology: assess separately.&quot; Footer: &quot;Not every IIS server is affected. Microsoft's advisory lists the exact versions.&quot;](/images/blog/nemesiis-iis-2026/nemesiis-scope-v2-4x3.png)

## Why is the vulnerability serious?

The main risk is unauthenticated remote code execution. That means an attacker may be able to reach the vulnerable service over the network without first signing in, and the resulting code runs with the application’s permissions.

Those permissions vary. A tightly restricted application account may limit the immediate impact. A poorly separated or overprivileged service account may give an attacker a much stronger foothold.

A compromised web server can expose application data, credentials, configuration files, internal connections, and other services reachable from that host. It can also become a place to install persistence, such as a web shell, that remains after the original vulnerability is patched.

That is why a successful update is necessary but not always sufficient. If an attacker reached the system before patching, defenders still need to ask what changed.

## What did Microsoft release?

Microsoft released the applicable .NET Framework security update on 8 December 2026.

A full server reboot is required. Restarting IIS or recycling an application pool alone is not enough to complete the remediation. After patching, confirm the installed update, reboot the server as required, and verify that the application returns to service.

Microsoft and Azure guidance also discusses Azure Web Application Firewall, or WAF, protections. A WAF can add temporary defence in depth by filtering suspicious web traffic, but it is not a replacement for the security update.

If immediate patching is impossible, restrict or isolate exposure while a remediation window is arranged. That may mean reducing internet reachability, placing the service behind a controlled access path, or taking an affected application offline where the business can safely tolerate it.

Legacy .NET Framework 2.0–3.5 deployments need special caution. Confirm the supported remediation path before making changes.

## A safe defender checklist

![Illustrated desk with a clipboard checklist, four items ticked and the fifth marked with a magnifying glass, beside small icons for a server, a shield, a restart arrow, a health line and a magnifying glass. Text panel: &quot;NemesIIS defender checklist. Patch, restart, then investigate. 01 Inventory: find internet-facing IIS servers running classic ASP.NET. 02 Patch: apply Microsoft's .NET Framework security update. 03 Reboot: fully restart the server. 04 Validate: check sites and services come back healthy. 05 Investigate: review logs for signs of compromise from before the patch. Note: a WAF rule is temporary defence in depth. It is not a patch.&quot;](/images/blog/nemesiis-iis-2026/nemesiis-checklist-v2-4x3.png)

### 1. Build the right inventory

List every internet-facing IIS server and record what each one actually runs.

For each host, identify:

- Whether it hosts classic ASP.NET.
- Which .NET Framework versions are installed and used.
- Which applications are public, internal, or administrative.
- Whether Exchange, SharePoint, RD Web Access, or third-party frameworks depend on it.
- Which service account runs the application.
- Whether the system is behind a WAF, reverse proxy, or other access control.

The goal is not to label every IIS server vulnerable. The goal is to find the systems that match the affected technology and exposure conditions.

### 2. Patch and complete the reboot

Apply Microsoft’s applicable .NET Framework update. Complete the required full server reboot, not only an IIS restart or app-pool recycle.

Then verify the update and application health. If the machine cannot be patched promptly, reduce exposure and document the temporary control.

### 3. Treat WAF rules as a temporary layer

A WAF may reduce some suspicious traffic, but it does not remove the vulnerability from the server. Continue toward the actual update.

### 4. Investigate before declaring recovery

For suspected or confirmed compromise, review evidence such as:

- Unexpected web-shell files.
- Suspicious child processes launched by `w3wp.exe`, the IIS worker process.
- Unusual compiler activity.
- New or modified application files.
- Unexpected administrator or service-account activity.
- Outbound connections that do not fit the application’s normal role.
- Signs that ASP.NET machine keys were accessed or changed.

This is an investigation checklist, not a reason to assume every vulnerable server was compromised.

### 5. Handle machine keys carefully

ASP.NET machine keys help protect forms authentication, view state, and other application functions. If an attacker steals relevant keys, patching the original vulnerability may not remove the attacker’s ability to use what was exposed.

Replace ASP.NET machine keys when compromise is suspected. In a web farm, synchronise the rotation across the nodes that legitimately share those keys.

Additional credential and key rotation, and rebuilding from a known-good backup, are incident-response actions for suspected or confirmed compromise, not blanket requirements for every vulnerable host.

## What should small organisations do?

Small teams can still take a disciplined approach:

1. Ask whether any public website, portal, Exchange service, or remote-access page runs on IIS.
2. Check whether it uses classic ASP.NET on the .NET Framework.
3. Identify the application and service account, not just the server name.
4. Apply Microsoft’s update and complete the full reboot.
5. Confirm the update and service health.
6. Review logs for suspicious activity if the service was exposed before patching.
7. Escalate for incident response if you find a web shell, unusual worker-process behaviour, stolen keys, or unexplained outbound activity.

If nobody knows what framework a public application uses, that is an inventory gap worth fixing.

## A safe home-lab lesson

Do not expose an intentionally vulnerable IIS or ASP.NET service to the public internet for practice.

A safer lab uses an isolated network, fake data, snapshots, and a deliberately vulnerable training application. Focus on asset inventory, patch validation, logging, and recovery decisions rather than reproducing a live exploit.

## Final takeaway

NemesIIS is a critical reminder that “we run IIS” is not a sufficient asset description.

The important questions are: which application framework is running, is the service exposed, has the correct update been installed, has the server completed a full reboot, and is there evidence of activity before remediation?

CVE-2026-142748 affects vulnerable classic ASP.NET/.NET Framework use cases, not every IIS host. Microsoft has released the applicable update, but defenders should not stop at the patch screen. Patch, restart, then investigate when the exposure or evidence justifies it.

The exact scale of exploitation remains uncertain. Keep that uncertainty visible while acting on the part that is clear: exposed vulnerable systems need urgent remediation and careful validation.

## Sources

- [Microsoft Security Blog](https://www.microsoft.com/en-us/security/blog/2026/12/11/critical-asp-net-iis-vulnerabilities-exploitation-mitigation-microsoft-defender-guidance/)
- [Microsoft Security Update Guide](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748)
- [Microsoft December 2026 Security Update](https://www.microsoft.com/en-us/msrc/blog/2026/12/202612-security-update)
- [Microsoft Azure Network Security guidance](https://techcommunity.microsoft.com/blog/azurenetworksecurityblog/addressing-nemesiis-cve-2026-142748-upgrade-guidance-and-azure-waf-mitigations/4580359)
- [UK NCSC alert](https://www.ncsc.gov.uk/news/active-exploitation-of-vulnerability-affecting-microsoft-net-framework-aspnet)
- [Huntress analysis](https://www.huntress.com/blog/nemesiis-exploitation-iis-aspnet)
- [Palo Alto Unit 42 analysis](https://unit42.paloaltonetworks.com/nemesiis-cve-2026-142748/)
