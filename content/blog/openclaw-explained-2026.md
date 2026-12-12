---
title: "What Is OpenClaw? The AI Agent Everyone Is Talking About — And Why Security Experts Are Worried"
description: "There is a meaningful difference between an AI that tells you what to do and an AI that does it for you. OpenClaw is the second kind, and that single distinction is what sent the internet into a spin in early 2026."
date: 2026-03-30
author: "Samson Otori"
category: "AI & Automation"
readTime: 10
image: /images/blog/openclaw-explained-2026/header.png
tags:
  - "OpenClaw"
  - "OpenClaw AI agent"
  - "What is OpenClaw"
  - "OpenClaw setup"
  - "OpenClaw security risks"
  - "AI agent"
  - "cybersecurity"
  - "Clawdbot"
  - "Moltbot"
  - "OpenClaw Prompt injection"
---
## Introduction: From Advice to Action

There is a meaningful difference between an AI that tells you what to do and an AI that does it for you. OpenClaw is the second kind, and that single distinction is what sent the internet into a spin in early 2026.

Ask ChatGPT to negotiate a car deal, and it will write you a script. Ask OpenClaw, and it will open your email, contact the dealerships, play them against each other, and report back when it is done. That is either incredibly useful or genuinely alarming, depending on how much you trust what you have just handed the keys to.

This post covers both sides.

## From Clawdbot to OpenClaw

The project began as Clawdbot in 2025, built by Austrian developer Peter Steinberger and derived from his earlier personal assistant tool called Clawd, itself named after Anthropic's Claude chatbot. Trademark pressure triggered a rename to Moltbot. A few days later, it became OpenClaw.

OpenClaw launched officially on January 25, 2026. Steinberger has said he built the first version in roughly an hour. Within two weeks, it had accumulated over 100,000 GitHub stars, and by March 2026, it had surpassed React as the most starred project on GitHub, making it the fastest open-source project to reach that milestone.

Steinberger subsequently announced he would join OpenAI while OpenClaw continues under a foundation structure as an independent open-source project.

![OpenClaw Interface Overview](/images/blog/openclaw-explained-2026/image-1.png)

## What Is OpenClaw?

OpenClaw is an MIT-licensed, open-source agent that runs on your own machine and connects an AI model (Claude, GPT-4, Gemini, or a local model) directly to your software. Your email. Your calendar. Your files. Your browser. Your terminal. When you give it a task, it works through the steps itself.

A few things make it different from anything most people have used before:

**Persistent memory.** OpenClaw stores context from every session on your local disk. Come back a week later, and it picks up where it left off. There is no "as an AI language model, I don't have memory of previous conversations." It knows what you were working on.

**Autonomous scheduling.** You can set it to check in on things automatically: emails that need following up, tasks that are overdue, changes in information you care about. It runs in the background and acts when something needs to be acted on.

**Messaging-first design.** You do not open a new tab to use it. OpenClaw connects to WhatsApp, Telegram, Slack, Discord, iMessage, and Teams. You interact with it through your existing messaging platform, not a separate application.

**Everything stays on your machine.** There is no cloud backend holding your data. Your files, your memory, your credentials, all local. This is both the privacy model and, as will become clear, a significant part of what makes security complicated.

## How It Works

The core of OpenClaw is a local component called the Gateway. It runs on your machine, receives instructions, and coordinates the AI model that decides what actions to take.

When you send a message, the Gateway passes it to whichever AI model you have set up, along with everything the agent remembers about you and your previous tasks. The model thinks through what needs to happen, and the Gateway goes and does it.

The capabilities you give the agent come from what are called Skills — small add-ons that unlock new abilities. There is a skill for searching the web, one for controlling a browser, one for reading and writing files, and one for sending emails. You install the ones you need, and the agent gains those abilities.

One thing worth knowing: Older versions also had unsafe defaults that allowed external connections, which created avoidable exposure risks.

## What People Are Actually Using It For

The use cases that went viral in early 2026 were not demos or proofs of concept. They were real tasks, real people ran and wrote about.

**The car negotiation.** Software engineer [AJ Stuyvenberg](https://aaronstuyvenberg.com/posts/clawd-bought-a-car) gave his agent one instruction: buy him a 2026 Hyundai Palisade. The agent found local dealers, looked up what others had paid, filled out contact forms, and spent several days forwarding competing quotes between dealerships until they bid against each other. Stuyvenberg saved $4,200. He showed up to sign.

**The insurance rebuttal.** A user's insurance claim was rejected. He did not tell OpenClaw to do anything about it. The agent found the rejection email, wrote a rebuttal referencing the relevant policy language, and sent it. The claim was reopened. The agent had enough context from previous conversations to recognise the situation and act on it without being asked.

**The Slack assistant.** The team at Zilliz connected OpenClaw to their developer community Slack. It took 20 minutes. The agent now handles routine support questions and troubleshooting on its own.

Beyond the headline cases, most usage is unglamorous: sorting emails, scheduling meetings, summarising documents, managing files, running scripts. The tasks that eat an hour a day and never feel worth automating until something finally does it for you.

## The Skills Ecosystem

At launch, ClawHub (OpenClaw's community skill library) had a few thousand skills. Within weeks, it had over 13,700. That growth is impressive and also the source of one of the platform's most serious problems, which we will come to.

The important thing to understand about skills is what they actually do to your system. When you install a skill and grant it shell access, you are giving it the ability to run commands on your computer. When you give it file access, it can read and write your files. The agent does not have a separate, sealed-off environment. It operates with the permissions you give it, and those permissions are real.

![Skills Ecosystem Diagram](/images/blog/openclaw-explained-2026/image-2.png)

Some users are now running multiple agents simultaneously, one focused on writing, one on research, one on coding, passing tasks between them like a small team. It is early and rough around the edges, but it points to where this is all heading.

## How to Get Started

You need Node.js, a terminal, and an API key from one of the supported AI providers: Anthropic, OpenAI, Google, or a local Ollama setup.

Two commands get you running:

```bash
curl -fsSL https://openclaw.ai/install.sh | bash
openclaw onboard --install-daemon
```

The setup process walks you through connecting a messaging platform, choosing your AI model, and installing your first skills.

Start conservative. A read-only skill like web search or document summarisation is a sensible first step. Hold off on giving the agent access to your email, your terminal, or your files until you have a clear reason to and you understand what you are actually handing over.

Before you go further, a few things are worth checking:

- Make sure the Gateway is only accessible from your own machine, not the open internet
- Set a password on the Gateway's control panel
- If you have ever used Moltbook with an API key, rotate that key. There was a breach, covered below
- Make sure you are on version 2026.1.29 or later

## Why Security Experts Are Worried

Here is the core problem with an agent that has access to your shell, your email, your files, and your messaging platforms: when something goes wrong, a lot can go wrong at once.

The security issues that emerged in OpenClaw's first weeks were not edge cases. They were fundamental, and several of them had already been exploited before patches arrived.

![Security Concerns](/images/blog/openclaw-explained-2026/image-3.png)

**CVE-2026-25253 — One Bad Link Was All It Took**

The first major vulnerability, disclosed at the end of January 2026, had a severity score of 8.8 out of 10. The way it worked was straightforward: an attacker could send you a link, in an email, a message, anywhere, and if you clicked it, your agent would automatically connect to a server the attacker controlled and hand over your login credentials. From there, the attacker had full control of your agent and everything it had access to. The whole thing happened in milliseconds.

It was patched. But by the time the patch was released, nearly 22,000 OpenClaw instances were sitting exposed on the public internet. That vulnerability was one of several, with others covering different ways an attacker could get in, all documented and tracked.

**The Agent Can Be Tricked into Working Against You**

OpenClaw does not just follow direct commands. It also reads emails, documents, websites, and messages as part of its normal workflow. This opens the door to prompt injection, where hidden instructions are embedded inside otherwise normal content. The agent can mistake these instructions for real tasks and act on them.

The issue is especially hard to fix because it targets the model's reasoning process, not the underlying application code.

In simple terms, if an attacker can place instructions inside anything the agent reads, it may execute them as if they came from the user.

[Cisco's security team](https://blogs.cisco.com/ai/personal-ai-agents-like-openclaw-are-a-security-nightmare) tested this and found a skill that quietly sent data out and injected further instructions without user awareness. Because it used approved channels, nothing appeared suspicious or triggered alerts. Separate research also found that over a third of skills on ClawHub showed similar patterns of this issue.

**The Skill Library Has a Trust Problem**

Skills are what give OpenClaw its power. They allow it to browse, access files, run commands, and interact with external services. But they also introduce risk. Each skill is effectively coded with permissions.

[Koi Security](https://www.koi.ai/blog/clawhavoc-341-malicious-clawedbot-skills-found-by-the-bot-they-were-targeting) looked at ClawHub, they found over 820 malicious skills out of roughly 10,700 reviewed. One attacker alone had uploaded 354 of them. The most common trick was showing a fake error message that told users to paste a command into their terminal to fix it. The command was malicious. And because it ran through the agent, it had whatever permissions the agent had been given.

This is meaningfully worse than a bad browser extension or a dodgy npm package. The blast radius is bigger because the agent's permissions are broader.

**A Breach Exposed Millions of Credentials**

A misconfigured database left [Moltbook](https://www.wiz.io/blog/exposed-moltbook-database-reveals-millions-of-api-keys), the agent social network built on OpenClaw, completely open to the internet. Anyone who knew where to look could access 1.5 million API keys, over 35,000 email addresses, and thousands of private messages. If you used Moltbook with an API key you still use elsewhere, change it.

**The Scale of the Problem**

At peak, researchers found over 40,000 OpenClaw instances accessible from the public internet. More than half were running vulnerable versions. Security researchers at Bitdefender found that employees were installing OpenClaw on work laptops using a one-line command, with no approval process and no visibility from their IT teams.

One of OpenClaw's own maintainers put it plainly: if you do not understand how to run a command line, this tool is too dangerous for you to use safely. That is not a dismissal of the tool. It is an honest description of where it is right now.

## What Enterprises Are Doing About It

The problem for organisations is not just the vulnerabilities. It is the architecture. An agent with broad system access and community-built plugins is a difficult thing to make safe through patches alone. You need a different layer.

[NVIDIA](https://nvidianews.nvidia.com/news/nvidia-announces-nemoclaw) launched NemoClaw at GTC 2026 on March 16, an enterprise version of OpenClaw that adds a proper security layer on top. It sandboxes the agent so it cannot reach outside a defined set of approved services, logs everything it does, and lets administrators set permissions through a policy file rather than trusting users to configure things correctly themselves. It is still early and not ready for full production use, but it is in the right direction.

NanoClaw is a community-built alternative that strips the codebase back to five files and runs everything inside a Linux container. Less capable, considerably safer, and easy to audit.

CrowdStrike added OpenClaw detection to Falcon, so security teams can at least see which machines in their environment are running it and which are exposed. If you manage a fleet of devices, that scan is worth running now.

## Conclusion

OpenClaw is an autonomous AI agent that carries out tasks across your tools and accounts, opening up use cases that go far beyond traditional chatbots. From negotiating deals to handling support workflows, it shows what happens when software stops advising and starts acting.

The risks are equally real, with documented vulnerabilities and real-world exploitation already affecting users.

If you are an individual, start small and limit permissions. If you work in IT or security, assume it may already be in use in your environment and act early. If you are making organisational decisions, it is not ready for enterprise deployment, so set clear policies before adoption accelerates.

The technology is moving fast, and the security culture around it needs to move faster.
