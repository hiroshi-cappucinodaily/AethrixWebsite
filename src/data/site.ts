// All company content lives here. Keep it to facts the company can stand behind:
// no client names, results or testimonials unless they are real and approved.

export const company = {
  name: "AethrixGroup",
  legalName: "AethrixGroup, LLC",
  founded: "2026",
  email: "contact@aethrixgroup.com",
  headline: "Custom software and AI systems, designed and built end to end",
  intro:
    "AethrixGroup is a small software company. We plan the architecture, write the code and see it through to launch, for teams in fintech, healthcare, e-commerce and enterprise IT.",
  description:
    "AethrixGroup, LLC designs and builds custom web and mobile software, AI applications and enterprise integrations for fintech, healthcare, e-commerce and enterprise teams.",
} as const;

export const nav = [
  { href: "/#services", label: "Services" },
  { href: "/#process", label: "How we work" },
  { href: "/#industries", label: "Industries" },
  { href: "/#company", label: "Company" },
] as const;

export const services = [
  {
    title: "AI applications and automation",
    text: "We build large language models into the tools your team already uses, with checks around them so people can trust the output.",
    items: ["LLM integration", "Search and answers over your documents", "Workflow automation", "Human review steps"],
    stack: "Python, LLM APIs, PostgreSQL",
  },
  {
    title: "Web and mobile products",
    text: "Complete applications, from the first screen to the database behind it. One team handles the interface and the services it depends on.",
    items: ["Customer-facing web apps", "Mobile apps", "Internal tools and dashboards", "Interfaces for existing systems"],
    stack: "React, React Native, Angular, TypeScript",
  },
  {
    title: "Backend systems and integration",
    text: "Reliable services that carry the load, and the connections that let separate systems share data without manual work.",
    items: ["Microservices and APIs", "System integration", "Database design", "SQL and performance tuning"],
    stack: "Java, Go, Python, PostgreSQL, Oracle",
  },
  {
    title: "Solution architecture",
    text: "A clear technical plan before you commit a budget: what to build, what to buy, how the parts fit and where the risks are.",
    items: ["System design", "Technology selection", "Architecture reviews", "Modernization planning"],
    stack: "Design documents, diagrams, working prototypes",
  },
] as const;

/** Example problems, not client work. The page says so. */
export const examples = [
  {
    ask: "Our staff spend hours looking things up in PDFs and old emails.",
    answer: "An assistant that answers from your own documents and links every answer to its source.",
  },
  {
    ask: "Orders live in one system, stock in another, and someone retypes the difference.",
    answer: "An integration service that keeps both in step and flags the records that don't match.",
  },
  {
    ask: "Our core application works, but every change takes months.",
    answer: "A staged plan that moves one part at a time to new services while the old system keeps running.",
  },
] as const;

export const process = [
  { title: "Understand", text: "We learn how the work is done today, who does it and what a good result looks like.", output: "You get a written scope" },
  { title: "Design", text: "We choose the architecture and explain the trade-offs in plain language before any code is written.", output: "You get a technical plan" },
  { title: "Build", text: "We deliver in small working pieces, so you can try the software early and change direction cheaply.", output: "You get working software to review" },
  { title: "Improve", text: "We launch, watch how the system behaves in real use and fix what needs fixing.", output: "You get a system that can keep growing" },
] as const;

export const industries = [
  { name: "Fintech", text: "Accurate records, traceable transactions and services that stay available when volume climbs." },
  { name: "Healthcare", text: "Careful handling of sensitive data, and software that fits the way clinical and office teams work." },
  { name: "E-commerce", text: "Fast storefronts, dependable checkout, and orders and stock that agree with each other." },
  { name: "Enterprise IT", text: "New services that work alongside long-lived systems, databases and established processes." },
] as const;

export const topics = ["AI applications", "Web or mobile product", "Backend or integration", "Architecture advice", "Something else"] as const;
