export type ProjectCategory = "ai" | "systems" | "fullstack";

export interface Profile {
  name: string;
  handle: string;
  roleTitle: string;
  bio: string;
  location: string;
  degree: string;
  university: string;
  graduationPeriod: string;
  status: string;
  email: string;
  github: string;
  linkedin: string;
  linkedinHandle: string;
  leetcode: string;
  website: string;
  blogspot: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface SkillGroups {
  enginesAndLanguages: readonly string[];
  frameworksAndUI: readonly string[];
  aiCloudAndSystems: readonly string[];
}

export interface Project {
  title: string;
  summary: string;
  tags: readonly string[];
  category: ProjectCategory;
  githubUrl: string;
  liveUrl?: string;
  architectureNote: string;
}

export interface TimelineEvent {
  year: string;
  title: string;
  organization: string;
  description: string;
}

export interface SocialLink {
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly url: string;
  readonly color: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  gradient: string;
  readTime: string;
  date: string;
  tags: readonly string[];
  featured: boolean;
  externalUrl?: string;
}

export interface PortfolioData {
  profile: Profile;
  stats: readonly Stat[];
  skills: SkillGroups;
  projects: readonly Project[];
  timeline: readonly TimelineEvent[];
  socials: readonly SocialLink[];
}

export const portfolioData: PortfolioData = {
  profile: {
    name: "Rabina Dahal",
    handle: "@rabina315",
    roleTitle: "software engineer · building reliable systems & intelligent apps",
    bio: "I’m Rabina Dahal, a 2026 Computer Science & Engineering graduate from JNTUA. I design and build resilient fullstack applications with the MERN stack and Next.js, engineer practical AI automations using Gemini and n8n, and ground every system in strong DSA and SOLID Low-Level Design principles.",
    location: "India",
    degree: "B.Tech Computer Science & Engineering",
    university: "Jawaharlal Nehru Technological University, Anantapur (JNTUA)",
    graduationPeriod: "2022 – 2026",
    status: "open to swe, fullstack & ai roles • 2026 grad",
    email: "rabinadahal64@gmail.com",
    github: "https://github.com/rabina315",
    linkedin: "https://www.linkedin.com/in/rabina-dahal-b9a8b1267/",
    linkedinHandle: "in/rabina-dahal",
    leetcode: "https://leetcode.com/u/rabina315",
    website: "https://rabina-portfolio.vercel.app",
    blogspot: "https://rabinadahal.blogspot.com",
  },
  stats: [
    { value: "500+", label: "dsa problems solved" },
    { value: "10+", label: "fullstack & ai builds" },
    { value: "∞", label: "cups of chiya" },
  ],
  skills: {
    enginesAndLanguages: ["TypeScript", "JavaScript", "Python", "C++", "SQL"],
    frameworksAndUI: [
      "Next.js",
      "React",
      "React Native",
      "Node.js",
      "Express",
      "Tailwind CSS",
    ],
    aiCloudAndSystems: [
      "Gemini API",
      "n8n Agents",
      "Webhooks",
      "MongoDB",
      "PostgreSQL",
      "Redis",
      "Docker",
    ],
  },
  projects: [
    {
      title: "PulseAudit — Web Vitality & A11y Engine",
      summary:
        "Autonomous client-side and network diagnostic suite evaluating Core Web Vitals (LCP, CLS, INP), WCAG 2.2 accessibility, and cookie hygiene with instant 1-click code remediation.",
      tags: ["DevTools", "Core Web Vitals", "WCAG 2.2", "TypeScript", "LLD"],
      category: "fullstack",
      githubUrl: "https://github.com/rabina315/pulseaudit-vitality-engine",
      liveUrl: "/tools/auditor",
      architectureNote:
        "Engineered with strict LLD decoupling: an in-memory N-ary AST parser and Strategy pattern orchestrate WCAG luminance formulas, CLS layout hazard detectors, and HTTP security header evaluators.",
    },
    {
      title: "ChiyaRAG Knowledge Desk",
      summary:
        "A document Q&A app for engineering notes. It combines keyword and vector search, then uses Gemini to answer questions with citations to the source material.",
      tags: ["Gemini API", "RAG", "Next.js", "PostgreSQL", "Redis"],
      category: "ai",
      githubUrl: "https://github.com/rabina315/chiyarag-knowledge-desk",
      architectureNote:
        "Documents are split into searchable chunks and indexed for keyword and vector retrieval. ChiyaRAG combines the results, asks Gemini to answer from those sources, and includes citations. Redis caches frequent queries; Next.js powers the interface.",
    },
    {
      title: "Tokoro Distributed Rate Limiter",
      summary:
        "A Redis-backed rate limiter for APIs and webhooks running across multiple instances. It tracks per-key token buckets and handles bursts without relying on one server memory.",
      tags: ["Systems", "Redis", "Node.js", "Docker", "TypeScript"],
      category: "systems",
      githubUrl: "https://github.com/rabina315/tokoro-rate-limiter",
      architectureNote:
        "Redis keeps shared token counts so every application instance follows the same limits. Atomic updates prevent two requests from spending the same token. The portfolio terminal uses a simpler in-memory version of the token-bucket idea.",
    },
    {
      title: "SolidDesk Job & Agent Orchestrator",
      summary:
        "A fullstack job and agent orchestrator built with MERN, React Native notifications, and n8n workflows. Command and Strategy patterns keep task handling easy to extend.",
      tags: ["LLD", "SOLID", "TypeScript", "MERN", "n8n Agents"],
      category: "fullstack",
      githubUrl: "https://github.com/rabina315/soliddesk-orchestrator",
      architectureNote:
        "A command dispatcher routes each job to its handler, while interchangeable strategies control behavior such as retries. Add handlers without changing the dispatcher; webhooks connect the app to n8n workflows.",
    },
  ],
  timeline: [
    {
      year: "2022",
      title: "B.Tech Computer Science & Engineering",
      organization:
        "Jawaharlal Nehru Technological University, Anantapur (JNTUA)",
      description:
        "Began a four-year Computer Science and Engineering degree at JNTUA, building foundations in programming, algorithms, operating systems, and software development.",
    },
    {
      year: "2023",
      title: "Building DSA and Low-Level Design habits",
      organization: "Independent study and JNTUA coursework",
      description:
        "Made problem-solving a regular practice, working through trees, graphs, dynamic programming, and SOLID design principles.",
    },
    {
      year: "2024",
      title: "MERN, React Native & AI automation",
      organization: "Personal projects and coursework",
      description:
        "Built MERN and React Native applications and began connecting Gemini, n8n, and webhooks to automate practical workflows.",
    },
    {
      year: "2025",
      title: "Fullstack & AI systems builds",
      organization: "Independent projects",
      description:
        "Developed ChiyaRAG for cited document answers, Tokoro for shared API rate limits, and SolidDesk for extensible job and agent workflows.",
    },
    {
      year: "2026",
      title: "Graduation · open to SWE / Fullstack / AI roles",
      organization:
        "Jawaharlal Nehru Technological University, Anantapur (JNTUA), 2022 – 2026",
      description:
        "Completing a B.Tech in Computer Science and Engineering and looking for software engineering roles focused on fullstack development, AI workflows, and reliable systems.",
    },
  ],
  socials: [
    {
      code: "GH",
      title: "github",
      subtitle: "@rabina315",
      url: "https://github.com/rabina315",
      color: "#10b981",
    },
    {
      code: "LI",
      title: "linkedin",
      subtitle: "in/rabina-dahal",
      url: "https://www.linkedin.com/in/rabina-dahal-b9a8b1267/",
      color: "#3b82f6",
    },
    {
      code: "WE",
      title: "website",
      subtitle: "rabina-portfolio.vercel.app",
      url: "https://rabina-portfolio.vercel.app",
      color: "#ec4899",
    },
    {
      code: "BL",
      title: "blogspot",
      subtitle: "rabinadahal.blogspot.com",
      url: "https://rabinadahal.blogspot.com",
      color: "#f97316",
    },
  ],
};

const pythonRoadmapContent = `Every programmer remembers their first language. For a growing number of developers, that language is Python. It reads clearly, runs on every major platform, and has mature libraries for web development, automation, data, and AI. The trap is spending weeks watching syntax lessons without ever building something real. This roadmap keeps the focus on doing.

## Why Python in 2025?

Python is a practical first language because its syntax leaves less noise between an idea and a working program. It is used for scripting and automation, backend services, data analysis, and machine learning. The same fundamentals you learn in a small script can carry into production code, as long as you also learn testing, environments, and deployment.

- Readable syntax makes it easier to explain what your code is doing.
- A large standard library and package ecosystem cover common tasks.
- FastAPI and Django support production web applications.
- Python is widely used in data engineering, machine learning, and AI.

> TIP: Do not wait until you feel ready to start coding. Build something small, notice what breaks, fix it, and repeat.

## Setting Up Your Environment the Right Way

Install Python 3 and verify the interpreter from a terminal. On Windows, use the Python launcher named py; on macOS or Linux, use python3. For multiple projects, a version manager such as pyenv helps you switch runtimes deliberately.

~~~bash
# Check the installed interpreter
python3 --version

# Create and activate an isolated environment
python3 -m venv .venv
source .venv/bin/activate       # macOS / Linux
.venv\\Scripts\\Activate.ps1  # Windows PowerShell

# Install a dependency and record it
python -m pip install requests
python -m pip freeze > requirements.txt
~~~

Virtual environments isolate dependencies so one project can upgrade a package without breaking another. Add the .venv folder, .env files, and generated caches to .gitignore. Keep secrets in environment variables and never commit them to Git.

## Python Fundamentals You Must Know Cold

Start with values and control flow: strings, integers, floats, booleans, comparisons, conditionals, and loops. Learn how functions receive arguments and return values. Prefer small functions with one job, and use exceptions to handle expected failure cases clearly.

~~~python
def format_greeting(name: str, visits: int = 0) -> str:
    if not name.strip():
        raise ValueError("name cannot be empty")
    return f"Hi, {name.strip()} — visit {visits + 1}"

print(format_greeting("Rabina"))
~~~

### Choose the right data structure

- A list keeps an ordered, changeable sequence.
- A tuple groups values that should stay fixed.
- A dictionary maps keys to values and is useful for structured records.
- A set keeps unique values and makes membership checks convenient.

Use comprehensions for simple transformations, then switch to a named loop or helper function if the expression gets hard to read. Learn to reason about the cost of repeated searches and nested loops as your data grows.

### Work with files and errors

Use context managers so files close reliably, validate input at the boundary, and raise errors that explain what went wrong. Avoid catching every exception and silently continuing; unexpected failures should remain visible during development.

~~~python
from pathlib import Path

notes = Path("notes.txt")
notes.write_text("build, test, learn\\n", encoding="utf-8")
text = notes.read_text(encoding="utf-8")
print(text.strip())
~~~

## Object-Oriented Python and Clean Code

Classes help when several operations share meaningful state. They are not a requirement for every program. Begin with functions and data, then introduce a class when it gives a domain concept a clear interface.

~~~python
from dataclasses import dataclass

@dataclass
class StudySession:
    topic: str
    minutes: int

    def summary(self) -> str:
        return f"{self.topic}: {self.minutes} minutes"
~~~

Give modules one clear responsibility, name variables for what they represent, and separate business rules from input/output. Add type hints to important boundaries and tests for behavior that must stay correct. A formatter and linter can catch inconsistent style before it becomes distracting.

## Build APIs with FastAPI or Django

An API receives an HTTP request and returns a response, often encoded as JSON. Learn routes, methods, status codes, validation, and authentication before adding framework-specific complexity.

FastAPI is a lightweight choice for typed APIs with automatic interactive documentation. Django provides a broader toolkit with routing, middleware, an ORM, authentication, and an admin interface. Choose based on the product you are building, not a popularity checklist.

~~~python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Task(BaseModel):
    title: str

@app.post("/tasks")
def create_task(task: Task) -> dict[str, str]:
    return {"title": task.title, "status": "created"}
~~~

Validate input at the API boundary, return useful error responses, and keep database access behind a clear module or service. Store configuration in environment variables, then write a request test before adding more endpoints.

## Ship Your First Real Project

Pick a problem you understand, such as a study tracker, a small API, or a tool that organizes files. Keep the first version narrow enough to finish and useful enough that another person can try it.

1. Write down the one task the first version should solve.
2. Build it in small pieces and commit each working milestone.
3. Add a README with setup steps, examples, and known limitations.
4. Push the repository and deploy it to a platform that supports your stack.
5. Ask someone to use it, fix the confusing parts, and ship an improvement.

Learning Python is not about memorizing every library. It is about getting comfortable reading documentation, breaking a problem down, and finishing small working projects. Start with the interpreter, keep your feedback loop short, and let each shipped project lead you to the next concept.`;

export const blogPosts: readonly BlogPost[] = [
  {
    id: "python-beginners-roadmap",
    slug: "python-programming-beginners-guide",
    title: "Python in 2025: The Complete Beginner's Roadmap to Writing Real Code",
    excerpt:
      "A practical path from installing Python to shipping a small project. Learn the core tools and concepts, then put them to work in an application you can share.",
    content: pythonRoadmapContent,
    category: "Programming",
    gradient: "from-emerald-900 via-[#123c30] to-[#09231d]",
    readTime: "12 min read",
    date: "May 1, 2025",
    tags: ["Python", "Programming", "Roadmap"],
    featured: true,
  },
  {
    id: "tech-degree-playbook",
    slug: "make-the-most-of-your-tech-degree",
    title: "How to Make the Most of Your Tech Degree: A Year-by-Year Playbook",
    excerpt:
      "A degree gives you the foundations; the work you do alongside it makes them useful. This year-by-year guide covers what to learn, build, and look for throughout college.",
    content: `## Year 1: Build foundations\n\nLearn to program fluently in one language and understand the basics of Git, the command line, and the web. Explore different areas of computing, join a community, and make small projects that turn class concepts into something you can show.\n\n## Year 2: Make DSA a habit\n\nStudy data structures and algorithms consistently instead of cramming before interviews. Work through arrays, trees, graphs, recursion, and dynamic programming. Explain your approach out loud and revisit problems until you can reproduce the reasoning.\n\n## Year 3: Build real systems\n\nChoose a direction and make a complete project. Learn how a frontend, backend, database, and deployment fit together. Try an AI workflow or mobile client if it solves a real need. Read other people's code and contribute a small fix to an open source project.\n\n## Year 4: Show your work and get experience\n\nPolish two or three projects with clear READMEs, demos, and explanations of your design choices. Apply for internships early, practice interviews, and ask engineers for specific feedback. Keep learning while you build; a shipped project teaches lessons tutorials cannot.\n\nAcross all four years, protect time for fundamentals and relationships. A degree gives you access to resources and peers, but the skills come from what you practice and create with them.`,
    category: "Career",
    gradient: "from-green-950 via-[#15251e] to-[#0c1611]",
    readTime: "11 min read",
    date: "May 5, 2025",
    tags: ["Career", "College", "Bachelors"],
    featured: false,
  },
  {
    id: "django-under-the-hood",
    slug: "inside-django-under-the-hood",
    title: "Inside Django: How the Framework Actually Works Under the Hood",
    excerpt:
      "Follow a request from the web server to a Django view, then see how middleware and lazy QuerySets shape what happens next. Includes practical ways to spot N+1 queries.",
    content: `## Follow a request through Django\n\nA production request typically arrives through a web server gateway using WSGI or ASGI. Django builds a request object, passes it through the configured middleware, resolves the URL to a view, and eventually turns the view's response into an HTTP response.\n\nASGI supports asynchronous request handling and long-lived connections, while WSGI is the synchronous interface many established applications use. In either case, the deployment server speaks the gateway protocol and Django runs the application logic.\n\n## Middleware is an onion\n\nEach middleware can inspect or change a request before handing it inward, then inspect the response on the way back out. This makes middleware a natural place for cross-cutting behavior such as sessions, authentication, security headers, and request logging.\n\nOrder matters: middleware wraps later middleware and the view. Keep each layer focused, and remember that short-circuiting a request means inner layers never run.\n\n## QuerySets are lazy\n\nDjango's ORM builds a QuerySet description first. It usually waits to execute SQL until the results are needed, such as when iterating, converting to a list, or asking for a count. This lets you compose filters without sending a query for every intermediate step.\n\nThat convenience can hide extra work. Accessing a related object for every row may trigger an N+1 query pattern. Use \`select_related\` for single-valued relations and \`prefetch_related\` for collections, then inspect the generated SQL and query counts.\n\n## Optimize from evidence\n\nProfile the endpoint, check indexes and query plans, and fetch only the fields the response needs. Caching and database tuning help when measurements point to them. Understanding the request lifecycle and ORM behavior gives you a clear place to start.`,
    category: "Backend",
    gradient: "from-emerald-800 via-green-700 to-[#123a2d]",
    readTime: "13 min read",
    date: "May 10, 2025",
    tags: ["Django", "Python", "Web Framework"],
    featured: false,
  },
  {
    id: "deploy-aws-gcp",
    slug: "deploy-app-aws-gcp-practical-guide",
    title: "Deploy Your App to AWS and GCP: A Practical Guide for Developers",
    excerpt:
      "Compare EC2 and Cloud Run, then work through containers, secrets, CI/CD, and HTTPS. The aim is a deployment you can repeat, understand, and maintain.",
    content: `## Choose a deployment shape\n\nOn AWS, an EC2 virtual machine gives you control over the operating system and process, while asking you to manage patching, scaling, and availability. A Docker image makes the runtime repeatable and can run on a managed container service as your needs grow.\n\nOn Google Cloud, Cloud Run runs a container for you and can scale instances based on incoming traffic. It is a straightforward option for stateless web services and avoids maintaining a server for an early product.\n\n## Put a reverse proxy in front\n\nFor a VM deployment, a reverse proxy such as Nginx accepts public HTTP traffic and forwards it to the application process on a private port. Configure the app to bind locally, use a process manager or service unit, and keep logs available for debugging.\n\n## Automate delivery\n\nA CI/CD pipeline should install dependencies, run checks, build the application, and deploy a known artifact. Store credentials as platform secrets, grant the deployment identity only the permissions it needs, and never commit keys or production environment files.\n\n## Add HTTPS and verify\n\nPoint a domain to the service, configure TLS certificates through a trusted certificate manager or reverse proxy, and redirect plain HTTP to HTTPS. Check health endpoints, application logs, and a complete user flow after deployment. Start with the simplest platform that fits, then scale the architecture when real traffic or reliability needs require it.`,
    category: "DevOps",
    gradient: "from-teal-950 via-[#102a24] to-[#101a17]",
    readTime: "14 min read",
    date: "May 14, 2025",
    tags: ["AWS", "GCP", "Cloud"],
    featured: false,
  },
  {
    id: "saas-paying-users",
    slug: "zero-to-paying-users-saas-product",
    title: "From Zero to Paying Users: How to Build and Distribute a SaaS Product",
    excerpt:
      "Building the product is only one part. This guide covers how to test demand, reach early users, choose a pricing model, and learn from the people who pay.",
    content: `## Validate a real pain point\n\nStart by talking to people who experience the problem. Learn what they do today, what it costs them, and how often it happens. Look for repeated pain and existing workarounds before committing to a solution.\n\nA landing page, prototype, or manual service can test interest before a large build. Ask for a concrete next step such as a pilot or paid early access; compliments alone are weak evidence.\n\n## Build the smallest useful product\n\nChoose one user and one job to do well. Make onboarding clear, solve the core task end to end, and instrument the important steps. Ship early to a small group and use support conversations to find friction.\n\nAvoid building every feature requested in the first week. Separate the underlying need from the suggested solution, and prioritize improvements that help users reach value and return.\n\n## Find a distribution channel\n\nReach likely users where they already learn and share: a focused community, useful search content, partnerships, or direct outreach. Choose one channel, publish or participate consistently, and track qualified visits and activation instead of vanity metrics.\n\n## Earn and keep customers\n\nMake pricing understandable and connect it to the value delivered. Provide a reliable way to start, pay, and get help. Watch activation, retention, and churn; speak with users who leave and fix recurring causes.\n\nThe path to the first 100 paying customers is a learning loop: validate, build, distribute, and improve. A small product that reliably solves a painful problem has a stronger foundation than a broad product waiting for an audience.`,
    category: "Product",
    gradient: "from-emerald-950 via-[#1c2a20] to-[#163327]",
    readTime: "13 min read",
    date: "May 18, 2025",
    tags: ["SaaS", "Product", "Startup"],
    featured: false,
  },
];
