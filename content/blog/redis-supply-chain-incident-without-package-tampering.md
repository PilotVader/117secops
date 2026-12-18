---
title: "A Supply-Chain Incident Without Package Tampering Is Still a Supply-Chain Warning"
date: "2026-12-18"
excerpt: "Redis’s development-system breach shows why the software supply chain includes repositories, CI workflows, signing keys and release controls, not only the packages customers download."
seoDescription: "The Redis development-system breach explained in plain English: what happened, why CI and signing systems matter, and how defenders can reduce software supply-chain risk."
author: "Samson Otori"
category: "Incidents"
readTime: 8
image: "/images/blog/redis-development-systems/redis-hero-code-to-release-16x9.png"
imageAlt: "Software pipeline from source repository through CI workflow, build and signing key to release. The upstream area is marked as investigated, keys are shown replaced, and the release stays intact. Caption: Redis found no modified or published products; the pipeline still matters."
tags:
  - Redis
  - software supply chain
  - CI/CD security
  - GitHub Actions
  - signing keys
  - credential rotation
  - blue team
---

## The package is not the whole supply chain

When people hear “software supply-chain attack,” they often picture a poisoned package. That is understandable. Published code is the thing most users install, so it feels like the obvious place to look.

But software is produced by a chain of systems before it reaches a package registry or container repository. Source control, test-result services, CI workflows, build runners, cloud accounts and signing keys all sit upstream of the final artifact.

Redis’s official incident post was updated on 17 December at 23:26 UTC. According to Redis, an attacker entered a service used to manage test results on 13 December and read stored credentials. On 14 December, the attacker used compromised GitHub tokens to add malicious workflows to public and internal repositories.

Redis found malicious workflow files in nine public repositories. Those public workflows never ran because GitHub held them for approval. Internal malicious workflows did run and exposed limited credentials. Redis disabled GitHub Actions across affected repositories, isolated development and test systems, restricted automated deployments, and revoked and rotated at-risk release and cloud credentials. By 15 December, Redis reported that Actions was disabled across 208 repositories in its incident inventory.

Redis also says an attacker retrieved 8.4 MB of backup data from 26 entry-level Redis databases held through third-party services.

The important boundary is this: Redis says the attacker did not modify, replace or publish Redis Open Source, Redis Software, Redis Cloud, modules, official container images, client libraries or the Terraform provider. No rollback, pin or reinstall is needed because of this incident. That is a reassuring finding, but it does not make the development-system breach irrelevant.

## What happened in the pipeline

It helps to separate the pieces.

### Source repositories

A source repository stores the code and configuration that a project maintains. It is where developers review changes, discuss work and protect important branches.

If an attacker obtains a token with enough permission, they may be able to change code or automation. That does not prove a release was altered, but it creates a serious question for the incident team: what could the token change, and what did it actually change?

### CI workflows

CI means continuous integration. In plain English, it is automation that runs tests and other tasks when code changes.

A workflow is the set of instructions that tells that automation what to do. Workflows can build software, publish test results, access cloud services or prepare a release. A malicious workflow can therefore matter even when the application’s source code looks untouched.

### Build systems

The build system turns source code into something users can run, such as a package, binary or container image. It may use credentials and tools that are not present in the source repository.

That is why a development-system incident needs a broader review than a quick search for changed application files. Defenders need to understand the path from source to artifact.

### Signing keys

A signing key helps users verify that a release came from the expected publisher and was not changed after signing. It is a high-value secret.

Redis says it replaced three GitHub App release keys, revoked or rotated at-risk credentials, revoked the crates.io token as a precaution, replaced the old APT key, created separate APT/RPM keys, re-signed repositories and is moving signing into AWS KMS outside GitHub Actions. Releases remain paused while systems are restored. Key replacement is a sensible containment step when the surrounding environment may have exposed secrets. It does not, by itself, answer every question about what happened earlier.

## Why this is still a supply-chain warning

The completed Redis findings are stronger than an interim “nothing confirmed” statement. Redis says the attacker did not modify, replace or publish Redis Open Source, Redis Software, Redis Cloud, modules, official container images, client libraries or the Terraform provider. Customers do not need to roll back, pin or reinstall because of this incident. Customers using packages.redis.io still need the new signing key before their next install or update.

They should not be stretched into a claim that the incident had no downstream risk.

Development systems often hold the permissions and automation needed to influence a release. Even if a published artifact is checked and found clean, the incident may reveal weaknesses in token scope, workflow permissions, signing-key storage or deployment approvals.

That is the supply-chain lesson. The risk is not limited to the final file. It includes the trust relationships that create, test, sign and distribute that file.

Redis reports that no Redis Cloud production database or service was affected and no attacker access to systems running customer databases was found. There is still no basis here to claim a broader downstream compromise beyond the completed findings Redis reports.

## A defender’s response path

![Planning board of the same pipeline with four defender checks: review workflows, check repository history, rotate keys and verify the release. Caption: map the route from code to release.](/images/blog/redis-development-systems/redis-inline-where-to-look-4x3.png)

### 1. Map the route from code to release

Draw the actual pipeline. Start with repositories and continue through workflows, runners, build systems, artifact stores, signing services and deployment environments.

For each stage, record which identity can access it, what it can change and where its logs go. If a team cannot draw this route, it will struggle to decide what must be reviewed after a credential breach.

### 2. Review tokens and workflow permissions

Identify the tokens used by source control, CI and cloud automation. Replace long-lived credentials where practical with short-lived credentials and workload identity. Apply least privilege so a workflow can do only what its job requires.

Pay special attention to workflows that can publish artifacts, change deployment configuration, access signing systems or read secrets. Protect important branches and environments with review requirements and deliberate approval steps.

### 3. Check what changed, not only what exists now

Review repository audit logs, workflow history, pull requests, branch protection changes, runner activity and cloud identity events. Compare changes with approved work and known automation.

If malicious workflow files were present, preserve the relevant evidence before deleting them. Removing a file may be necessary for containment, but it can also remove information about how the attacker operated.

### 4. Rotate secrets in a controlled order

Revoke and rotate exposed release, cloud and source-control credentials. Start with the identities that can create or publish artifacts, then work through connected systems according to the incident plan.

Where signing keys may have been exposed, follow the key owner’s replacement and trust-update process. Make sure consumers know how to validate new signatures and how old signatures will be treated. For packages.redis.io, install the new signing key before the next install or update.

Rotation should be paired with access review. A new secret with the same excessive permissions is not a complete fix.

### 5. Separate development from production

Development and test systems need useful access to do their jobs, but they should not quietly become a bridge into production. Review network paths, cloud roles, deployment approvals and the identities shared between environments.

Automated deployment is not inherently unsafe. Unreviewed privilege is the problem. Require stronger controls when an automation step can change production or publish a trusted artifact.

## A safe home-lab exercise

You can practise this without touching a real package or repository.

Create a fictional project with five boxes: source repository, CI workflow, build runner, signing service and artifact store. Add one arrow for each data or permission flow. Then label every arrow with the identity used and the minimum action required.

Now remove one credential from the diagram and ask:

- Which systems must be isolated first?
- Which logs would show use of the missing credential?
- Which artifact or signing checks would help prove whether a release changed?
- Which permission should be reduced after recovery?

The exercise teaches a practical habit: treat the pipeline as a system, not a collection of unrelated tools.

## The bigger lesson

Supply-chain security is often presented as a choice between scanning dependencies and signing releases. Those controls are useful, but they are only part of the picture.

Teams also need to know who can alter workflows, where credentials live, which automation can publish, how signing keys are protected and how a clean recovery would work after a development breach.

Redis’s incident does not show that packages were poisoned. It does show why a breach upstream of release systems deserves serious attention even when the completed review found no modification, replacement or publication of the named Redis products and artifacts.

The reassuring statement is that Redis found no modification, replacement or publication of the named Redis products and artifacts, and no access to systems running customer databases. The responsible follow-up is to restore the pipeline carefully, keep releases paused until systems are ready and update the signing trust used by packages.redis.io.

The supply chain starts before the package exists.

## Sources and claim ledger

- **Claim:** An attacker entered a test-result service on 13 December and read stored credentials **Source:** [Redis incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) **Status:** Confirmed Redis statement
- **Claim:** Redis’s official incident post was updated on 17 December at 23:26 UTC **Source:** [Redis incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) **Status:** Source freshness metadata
- **Claim:** Compromised GitHub tokens were used to add malicious workflows on 14 December **Source:** [Redis incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) **Status:** Confirmed Redis statement
- **Claim:** Malicious workflow files were found in nine public repositories and never ran because GitHub held them for approval; internal malicious workflows did run and exposed limited credentials; Actions was disabled across 208 repositories in the incident inventory by 15 December **Source:** [Redis incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) **Status:** Confirmed Redis statement
- **Claim:** 8.4 MB of backup data from 26 entry-level Redis databases held through third parties was retrieved **Source:** [Redis incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) **Status:** Confirmed Redis statement
- **Claim:** Redis says the attacker did not modify, replace or publish Redis Open Source, Redis Software, Redis Cloud, modules, official container images, client libraries or the Terraform provider; no rollback, pin or reinstall is needed because of this incident **Source:** [Redis incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) **Status:** Confirmed completed Redis finding
- **Claim:** Redis replaced three GitHub App release keys, revoked or rotated at-risk credentials, revoked the crates.io token as a precaution, replaced the old APT key, created separate APT/RPM keys, re-signed repositories and is moving signing into AWS KMS outside GitHub Actions; releases remain paused during restoration **Source:** [Redis incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) **Status:** Confirmed Redis response statement
- **Claim:** No Redis Cloud production database or service was affected and no attacker access to systems running customer databases was found; packages.redis.io users need the new signing key before their next install or update **Source:** [Redis incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) **Status:** Confirmed Redis customer guidance
- **Claim:** The event represents broader software-supply-chain risk despite no confirmed package tampering **Source:** [BleepingComputer](https://www.bleepingcomputer.com/news/security/redis-suffers-security-breach-exposing-customer-database-backups/), [SecurityWeek](https://www.securityweek.com/redis-development-systems-hacked-customer-data-exposed/) **Status:** Secondary interpretation
- **Claim:** Any impact beyond Redis’s completed findings, including broad downstream compromise, actors or victims **Source:** No approved primary source supplied **Status:** Not claimed; uncertain
