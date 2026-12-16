# Aman Sagar — Resume Skills and Writing Guide

Use this file as source material when writing my resume, application answers, portfolio copy, or interview introduction. My goal is to show how I take a product from an idea through interface design, backend development, integration, and deployment. Match the level of detail to the audience. Use the job description to select relevant examples.

## Profile

- Name: Aman Sagar
- Location: Delhi, India
- Preferred headline: Software Engineer | Product Engineering & Applied AI
- Experience: 2+ years as of December 2026, with professional roles beginning in October 2024.
- Target roles: Software Engineer, Product Engineer, Applied AI Engineer, Forward Deployed Engineer.
- Portfolio: https://www.amansagar.in/
- GitHub: https://github.com/AmanSagar0607
- LinkedIn: https://www.linkedin.com/in/amansagar0607/
- Email: amansagar0307@gmail.com
- Phone: +91 7470527664

**Example summary:** Software engineer with 2+ years of experience taking products from UI design to production. Builds operational software at Nirnaya for the Ministry of Defence’s ASDC department. Independent work includes Zappa, a web analytics product for developers, and TrueMemory, a platform for persistent AI agent memory.

## Skills and evidence

| Area | Skills | What I can discuss in an interview |
| --- | --- | --- |
| Languages | TypeScript, JavaScript, Python, SQL | Building React and Next.js interfaces, implementing Node.js and FastAPI services, and using PostgreSQL for application and analytics data. |
| Product and UI engineering | React, Next.js, Tailwind CSS, shadcn/ui, TanStack Query, Figma, UI design | Designing Zappa’s dashboard around questions developers ask about traffic sources, campaigns, and landing pages. Its acquisition view places visitors and sessions side by side so readers can compare reach with visit frequency. |
| Backend and APIs | Node.js, NestJS, Express.js, FastAPI, REST API design and integration | Building reporting APIs for internal dashboards at Nirnaya, connecting React clients to Express services at TriggrsWeb, and collecting browser events through FastAPI in Zappa. NestJS is a listed skill; the roles below establish where other frameworks were used. |
| Databases | PostgreSQL, MongoDB, Redis | PostgreSQL supplies operational reports at Nirnaya and stores analytics events in Zappa. MongoDB supported client applications at TriggrsWeb. Redis is part of my broader toolkit. |
| Applied AI | Retrieval-augmented generation (RAG), semantic search, vector databases, Milvus, persistent agent memory, context engineering, Model Context Protocol (MCP) | TrueMemory stores project records in PostgreSQL, retrieves relevant memories using Milvus, and exposes memory operations through REST APIs and MCP integrations. Explain how an agent can recover an earlier decision when a new request uses different wording. |
| Cloud and deployment | AWS Lambda, Amazon S3, Microsoft Internet Information Services (IIS), Docker, Git, CI/CD, Vercel | Used Lambda and S3 for serverless processing and file storage at TriggrsWeb. Deploy and maintain operational applications on IIS at Nirnaya. |
| Developer tools and integrations | npm packages, browser tracking scripts, GitHub integrations | Zappa offers a Next.js tracking component and an installation flow that opens a pull request developers can inspect before merging. |
| Web performance and commerce | Frontend optimization, WordPress, WooCommerce, SEO | Reduced page load times by 35% through frontend optimization at Khuladibba. Worked with design and marketing on store usability and search visibility. |

**Broader toolkit for relevant openings:** Radix UI, Base UI, Motion, Expo, TanStack Table, MobX-State-Tree, Chart.js, D3.js, Bun, nginx, PostHog, OpenPanel, Paper, Photoshop, Cursor, Claude, Gemini, and ChatGPT. Prefer skills supported by a specific example. A tool’s presence here does not establish production use on a named project.

## Professional experience

**Software Engineer | Nirnaya (Ministry of Defence) | New Delhi | Oct 2025 – Present**

- Build operational software for ASDC, a department within the Ministry of Defence. Nirnaya is the employer entry. Refer to ASDC as a department.
- Build dashboards for operational teams to track work in progress and review reports.
- Develop Node.js APIs that retrieve workflow status and reporting data from PostgreSQL. Deploy and maintain applications on IIS.

**MERN Stack Developer | TriggrsWeb Solutions | Indore | Apr 2025 – Sep 2025**

- Led API integrations across client projects using React, Node.js, and Express.js.
- Developed reusable React components for features shared across applications.
- Integrated AWS Lambda and Amazon S3 into applications using MongoDB. September 2025 is my confirmed end date.

**Full Stack Web Developer | Khuladibba Enterprises | Jhansi (Remote) | Oct 2024 – Mar 2025**

- Built and launched WordPress and WooCommerce storefronts.
- Cut page load times by 35% through frontend optimization. This is the performance figure I supplied for this role.
- Worked with design and marketing teams to improve usability and SEO.

**Education:** B.Tech in Information Technology, UIT RGPV, Bhopal, 2020–2024.

## Independent projects

### Zappa — Web Analytics for Developers | Active Development

Product: https://zappa.in/  
Repository: https://github.com/AmanSagar0607/zappa

- **Product and interface:** Designed and built a Next.js dashboard showing developers which campaigns, referral sources, and landing pages bring visitors to their sites.
- **Data and controls:** Built a FastAPI collector for browser events stored in PostgreSQL. Added DNS TXT verification to establish domain ownership before accepting events and automated the removal of expired records according to site retention settings.
- **Developer experience:** Published an npm package with a Next.js tracking component and built a GitHub integration that proposes installation changes in a reviewable pull request.

### TrueMemory — AI Agent Memory and Context Engineering | Beta

Repository: https://github.com/amansagarlabs/TrueMemory

- **Problem:** An agent resuming work in a new session needs earlier project decisions and user preferences. Built an open-source Python and FastAPI memory service to retain that context.
- **Retrieval:** Stored project data in PostgreSQL and used Milvus vector search to find relevant memories and assemble context for the current task.
- **Integration:** Exposed storage and retrieval through REST APIs and MCP integrations so developers can connect their agents and applications.

## How to tailor my story

| Target role | Lead with | Example to develop |
| --- | --- | --- |
| Software Engineer | Production applications, API design, data storage, deployment | Follow reporting data from PostgreSQL through a Node.js API to a dashboard used by operational teams. |
| Product Engineer | Taking an idea through UI design, implementation, and release | Explain the question Zappa’s acquisition dashboard answers, how the interface presents it, and how users install tracking. |
| Applied AI Engineer | Agent memory, retrieval architecture, integration | Follow a project decision through storage, semantic retrieval, and reuse in a later agent session. Attribute this work to TrueMemory. |
| Forward Deployed Engineer | Client integrations, operational workflows, production rollout | Use TriggrsWeb integrations and Nirnaya deployment work. Ask me for a real example before claiming customer discovery, on-site rollout leadership, or adoption outcomes. |

## Resume and voice preferences

- Keep the general resume to one A4 page in a black-and-white, single-column layout with selectable text, standard headings, and contact details in the document body.
- Keep Zappa first and TrueMemory second in the general resume. Use three substantive bullets per project. Put project names under Projects and technology names under Skills.
- Use concrete verbs and write for a reader who has never seen the product. For each bullet, identify what I built and who used it, what it enabled, or which technical decision mattered.
- Keep formal job titles and employment dates accurate. Use Software Engineer as my professional headline. Exclude Angular from the resume. Keep Next.js and shadcn/ui under frontend, and NestJS under backend.
- Bold headings, role names, and selected evidence such as the 35% result. Preserve natural word spacing.
- For public-facing writing, my preferred voice is direct and practical: “Building software, shipping products.” Use first person for interviews and portfolio copy. Use concise action-led bullets for resumes.
- Use only supported claims. Ask me before adding user counts, revenue, latency, uptime, retrieval accuracy, additional performance figures, certifications, team size, model training, or unverified security responsibilities. If a job calls for something outside these examples, identify the gap separately.

## Reusable prompt

> Use Aman Sagar’s attached skills guide as the factual source. For the job description below, select the most relevant experience and projects, write a short summary, and produce a one-page resume. Preserve employers, dates, project status, and the ASDC department relationship. Map the five most important job requirements to concrete examples from the guide in a separate note. Flag missing evidence there. Job description: [paste here].
