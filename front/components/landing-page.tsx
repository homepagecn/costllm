import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const BRAND_NAME = "costllm.dev";
const BRAND_TAGLINE =
  "The High-Performance, Low-Cost LLM Gateway for Developers.";

const navItems = [
  { label: "Models", href: "#models" },
  { label: "Playground", href: "#playground" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Use Cases", href: "#use-cases" },
  { label: "Enterprise", href: "#enterprise" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#resources" },
];

const heroStats = [
  { value: "Low Cost", label: "Optimized routing for spend efficiency" },
  { value: "High Throughput", label: "Built for sustained production traffic" },
  { value: "Developer First", label: "Clean integration and operational clarity" },
];

const capabilityCards = [
  {
    eyebrow: "Unified access",
    title: "One integration surface across major model providers.",
    copy:
      "Integrate once and route requests across leading LLM providers without rewriting application logic for every upstream API.",
  },
  {
    eyebrow: "Routing intelligence",
    title: "Choose the best execution path for latency, cost, and availability.",
    copy:
      "Apply consistent routing rules across providers, model families, and fallback paths while maintaining predictable behavior in production.",
  },
  {
    eyebrow: "Observability",
    title: "Expose performance and spend signals in product-grade language.",
    copy:
      "Monitor request flow, route quality, and unit economics without reducing the product story to a backend control panel.",
  },
  {
    eyebrow: "Governance",
    title: "Present policy, trust, and enterprise controls clearly.",
    copy:
      "Bring provider policy, access control, and operational safeguards into a coherent interface that is understandable to both developers and operators.",
  },
];

const featuredModels = [
  {
    vendor: "Anthropic",
    model: "Claude",
    tokens: "Advanced reasoning",
    trend: "Long-context workflows",
    tone:
      "bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.22),transparent_62%),linear-gradient(135deg,#4a3bf1,#24175d)]",
  },
  {
    vendor: "Google",
    model: "Gemini",
    tokens: "Multimodal tasks",
    trend: "Fast interactive flows",
    tone:
      "bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.2),transparent_62%),linear-gradient(135deg,#327dff,#16356d)]",
  },
  {
    vendor: "OpenAI",
    model: "GPT",
    tokens: "General-purpose agents",
    trend: "Broad ecosystem support",
    tone:
      "bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_62%),linear-gradient(135deg,#11b5ad,#075c57)]",
  },
];

const featuredApps = [
  {
    name: "Code Generation",
    summary: "Route interactive coding workloads to models that balance quality, speed, and operating cost.",
  },
  {
    name: "Agent Automation",
    summary: "Support long-running and tool-using agent flows with resilient routing and clear operational boundaries.",
  },
  {
    name: "Research & Analysis",
    summary: "Serve structured research, summarization, and retrieval-heavy tasks through one consistent interface.",
  },
];

const onboardingSteps = [
  {
    index: "1",
    title: "Create your workspace",
    copy:
      "Start with a clean developer entry point, then expand into team and organization structure when the deployment requires it.",
  },
  {
    index: "2",
    title: "Configure access and billing",
    copy:
      "Keep billing, quotas, and provider access straightforward so teams can move from evaluation to production without operational friction.",
  },
  {
    index: "3",
    title: "Ship against one API",
    copy:
      "Provide a direct path from onboarding to integration with a stable API surface and clear documentation.",
  },
];

const rankingRows = [
  {
    name: "Latency-aware routing",
    value: "Production ready",
    note: "Direct traffic toward the fastest viable execution path",
  },
  {
    name: "Cost control",
    value: "Budget aligned",
    note: "Use routing policy to balance price and model quality",
  },
  {
    name: "Operational resilience",
    value: "Failover capable",
    note: "Maintain service continuity when an upstream path degrades",
  },
];

const announcementCards = [
  {
    date: "March 12, 2026",
    title: "Adaptive routing policies refined for production workloads",
    copy:
      "Position routing improvements as user-facing platform gains: faster responses, better route selection, and more efficient operating cost.",
  },
  {
    date: "February 23, 2026",
    title: "Expanded model catalog and clearer performance positioning",
    copy:
      "Use release communication to explain how model choices map to practical workloads instead of relying on opaque vendor jargon.",
  },
  {
    date: "February 20, 2026",
    title: "Reliability improvements across multi-provider traffic paths",
    copy:
      "Treat reliability as part of the product promise by making uptime and routing discipline visible, concise, and credible.",
  },
];

const footerColumns = [
  {
    title: "Product",
    links: ["Chat", "Rankings", "Apps", "Models", "Providers", "Pricing", "Enterprise"],
  },
  {
    title: "Company",
    links: ["About", "Announcements", "Careers", "Privacy", "Terms", "Support"],
  },
  {
    title: "Developer",
    links: ["Documentation", "API Reference", "SDK", "Status"],
  },
  {
    title: "Connect",
    links: ["Discord", "GitHub", "LinkedIn", "X", "YouTube"],
  },
];

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-primary via-info to-accent shadow-[0_16px_36px_rgba(15,23,42,0.22)]">
        <span className="font-mono text-sm font-semibold tracking-[0.24em] text-white">
          CL
        </span>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.32em] text-base-content/45">
          {BRAND_NAME}
        </p>
        <p className="text-sm font-semibold text-base-content">LLM Gateway</p>
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

function PulseDot() {
  return (
    <span className="relative flex h-3 w-3">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
      <span className="relative inline-flex h-3 w-3 rounded-full bg-success" />
    </span>
  );
}

function Header() {
  return (
    <header className="section-shell relative z-10 py-6">
      <div className="panel-surface navbar rounded-[28px] px-5 py-4">
        <div className="navbar-start gap-4">
          <BrandMark />
          <button
            type="button"
            className="btn btn-ghost hidden rounded-full border border-base-300/70 bg-base-100/60 px-4 text-sm text-base-content/65 md:flex"
          >
            <SearchIcon />
            Search
            <span className="rounded-full border border-base-300/70 px-2 py-0.5 font-mono text-xs">
              /
            </span>
          </button>
        </div>

        <div className="navbar-center hidden xl:flex">
          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="btn btn-ghost btn-sm rounded-full px-4 text-sm text-base-content/68 hover:text-base-content"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="navbar-end gap-3">
          <ThemeToggle />
          <Link href="#pricing" className="btn btn-primary rounded-full px-5">
            Get API key
            <ArrowUpRightIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}

function HeroSection() {
  return (
    <section className="section-shell pb-20 pt-6 md:pb-24 md:pt-10">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <div className="badge badge-lg gap-2 rounded-full border border-info/20 bg-base-100/80 px-4 py-4 text-sm font-medium text-info shadow-sm backdrop-blur">
          <PulseDot />
          {BRAND_NAME}
        </div>

        <h1 className="hero-title mt-10 max-w-5xl font-semibold">
          <span className="hero-title-line text-base-content">
            The High-Performance, Low-Cost
          </span>
          <span className="hero-title-line hero-highlight">
            LLM Gateway for Developers.
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-base-content/66 md:text-xl">
          {BRAND_TAGLINE} Route traffic across leading models through a unified API,
          reduce operating cost, and keep production behavior observable and predictable.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="#pricing" className="btn btn-primary btn-lg rounded-full px-7">
            Start building
          </Link>
          <Link href="#models" className="btn btn-outline btn-lg rounded-full px-7">
            View supported models
          </Link>
        </div>
      </div>

      <div className="mt-14 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel-surface relative overflow-hidden rounded-[36px] p-6 md:p-8">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

          <div className="grid gap-4 sm:grid-cols-3">
            {heroStats.map((item) => (
              <div key={item.value} className="metric-card">
                <p className="text-3xl font-semibold tracking-[-0.04em]">{item.value}</p>
                <p className="mt-2 text-sm text-base-content/60">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {capabilityCards.map((card) => (
              <article key={card.title} className="soft-panel rounded-[28px] p-5">
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-info">
                  {card.eyebrow}
                </p>
                <h2 className="mt-4 text-2xl font-semibold leading-tight">{card.title}</h2>
                <p className="mt-3 text-base leading-7 text-base-content/64">{card.copy}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="soft-panel rounded-[32px] p-6 md:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-base-content/45">
                  Request preview
                </p>
                <h2 className="mt-3 text-2xl font-semibold">One API surface for multi-model production</h2>
              </div>
              <span className="badge rounded-full border border-success/20 bg-success/10 px-4 py-3 text-success">
                Cost-optimized
              </span>
            </div>

            <div className="mt-6 mockup-code text-sm shadow-none">
              <pre data-prefix="$">
                <code>POST /v1/chat/completions</code>
              </pre>
              <pre data-prefix=">">
                <code>{'model: "best-fit"'}</code>
              </pre>
              <pre data-prefix=">">
                <code>{'routing: "availability-aware"'}</code>
              </pre>
              <pre data-prefix=">">
                <code>{'sdk: "OpenAI-compatible"'}</code>
              </pre>
            </div>

            <div className="mt-5 rounded-[24px] border border-base-300/70 bg-base-100/78 p-4">
              <p className="text-sm text-base-content/58">
                Present platform capability with discipline: enough technical clarity for
                developers, without drifting into low-signal operational copy.
              </p>
            </div>
          </div>

          <div id="playground" className="soft-panel rounded-[32px] p-6 md:p-7">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-base-content/45">
              Playground
            </p>
            <h2 className="mt-3 text-2xl font-semibold">Give developers a direct path from evaluation to integration.</h2>
            <p className="mt-4 text-base leading-7 text-base-content/64">
              Keep interactive testing, documentation, and key management within easy reach
              so the homepage supports both product discovery and immediate implementation.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ModelsSection() {
  return (
    <section id="models" className="section-shell py-14 md:py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Supported models</p>
          <h2 className="section-title">A gateway is only useful if model choice stays practical.</h2>
        </div>
        <p className="max-w-xl text-base leading-7 text-base-content/64">
          Focus on model families and workload fit. Developers should understand where to
          route requests without reading a wall of vendor-specific configuration.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="grid gap-5 md:grid-cols-3">
          {featuredModels.map((item) => (
            <article
              key={item.model}
              className={`${item.tone} relative overflow-hidden rounded-[32px] p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.22)]`}
            >
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),transparent_30%,rgba(0,0,0,0.18))]" />
              <div className="relative flex h-full flex-col justify-between gap-16">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-white/70">
                    {item.vendor}
                  </p>
                  <h3 className="mt-3 text-3xl font-semibold tracking-[-0.03em]">
                    {item.model}
                  </h3>
                  <p className="mt-4 text-sm text-white/72">{item.tokens}</p>
                  <p className="mt-1 text-sm text-white/72">{item.trend}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="badge rounded-full border-0 bg-white/16 px-4 py-3 text-white">
                    View model
                  </span>
                  <ArrowUpRightIcon />
                </div>
              </div>
            </article>
          ))}
        </div>

        <aside id="capabilities" className="soft-panel rounded-[32px] p-6 md:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-base-content/45">
                Capabilities
              </p>
              <h3 className="mt-3 text-2xl font-semibold">Platform operating principles</h3>
            </div>
            <span className="badge badge-outline rounded-full">Production focused</span>
          </div>

          <div className="mt-6 space-y-4">
            {rankingRows.map((item) => (
              <div
                key={item.name}
                className="rounded-[24px] border border-base-300/70 bg-base-100/78 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{item.name}</p>
                  <span className="text-sm font-semibold text-base-content/56">
                    {item.value}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-base-content/58">{item.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2 text-sm font-medium text-info">
            View platform docs
            <ChevronRightIcon />
          </div>
        </aside>
      </div>
    </section>
  );
}

function AppsSection() {
  return (
    <section id="use-cases" className="section-shell py-14 md:py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Use cases</p>
          <h2 className="section-title">Anchor the product around real developer workloads.</h2>
        </div>
        <p className="max-w-xl text-base leading-7 text-base-content/64">
          Professional copy reads better when it maps platform capability to concrete
          engineering use cases instead of borrowing social proof from unrelated products.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {featuredApps.map((app) => (
          <article key={app.name} className="soft-panel rounded-[30px] p-6 md:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="badge rounded-full border border-base-300/70 bg-base-100/75 px-4 py-3 text-base-content/60">
                Production workload
              </span>
              <ArrowUpRightIcon />
            </div>
            <h3 className="mt-8 text-2xl font-semibold">{app.name}</h3>
            <p className="mt-4 text-base leading-7 text-base-content/64">{app.summary}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function OnboardingSection() {
  return (
    <section className="section-shell py-14 md:py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Developer workflow</p>
          <h2 className="section-title">Move from account creation to shipping with minimal friction.</h2>
        </div>
        <p className="max-w-xl text-base leading-7 text-base-content/64">
          The fastest path to adoption is still the simplest one: clear setup, clear
          billing model, and a stable API key flow.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {onboardingSteps.map((step) => (
          <article key={step.index} className="soft-panel rounded-[30px] p-6 md:p-7">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-info/20 bg-info/10 font-mono text-sm font-semibold text-info">
              {step.index}
            </span>
            <h3 className="mt-6 text-2xl font-semibold">{step.title}</h3>
            <p className="mt-4 text-base leading-7 text-base-content/64">{step.copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section id="pricing" className="section-shell py-14 md:py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Pricing</p>
          <h2 className="section-title">Pricing should reinforce efficiency, not complexity.</h2>
        </div>
        <p className="max-w-xl text-base leading-7 text-base-content/64">
          Keep the offer legible. Developers care about cost control, predictable access,
          and a clear path from experimentation to production.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {[
          {
            name: "Starter",
            title: "Fast evaluation and initial integration",
            bullets: ["Simple onboarding", "Unified API key flow", "Immediate access to core models"],
          },
          {
            name: "Scale",
            title: "Operational efficiency for growing traffic",
            bullets: ["Smarter routing", "Better cost alignment", "Clearer production visibility"],
            featured: true,
          },
          {
            name: "Enterprise",
            title: "Control, governance, and deployment discipline",
            bullets: ["Access policy", "Operational safeguards", "Team-ready controls"],
          },
        ].map((plan) => (
          <article
            key={plan.name}
            className={`soft-panel rounded-[32px] p-6 md:p-7 ${
              plan.featured ? "ring-1 ring-primary/30" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-base-content/45">
                  {plan.name}
                </p>
                <h3 className="mt-3 text-2xl font-semibold">{plan.title}</h3>
              </div>
              {plan.featured ? (
                <span className="badge badge-primary rounded-full px-4 py-3">
                  Recommended
                </span>
              ) : null}
            </div>

            <div className="mt-6 space-y-3">
              {plan.bullets.map((bullet) => (
                <div
                  key={bullet}
                  className="flex items-center gap-3 rounded-2xl border border-base-300/70 bg-base-100/78 px-4 py-3 text-sm"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  {bullet}
                </div>
              ))}
            </div>

            <button type="button" className="btn btn-primary btn-block mt-7 rounded-full">
              Continue
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function AnnouncementsSection() {
  return (
    <section className="section-shell py-14 md:py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Recent announcements</p>
          <h2 className="section-title">Use release notes to reinforce technical credibility.</h2>
        </div>
        <p className="max-w-xl text-base leading-7 text-base-content/64">
          Product updates should sound disciplined and specific. They are part of the
          platform story, not filler content near the bottom of the page.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {announcementCards.map((item) => (
          <article key={item.title} className="soft-panel rounded-[30px] p-6 md:p-7">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-base-content/45">
              {item.date}
            </p>
            <h3 className="mt-4 text-2xl font-semibold">{item.title}</h3>
            <p className="mt-4 text-base leading-7 text-base-content/64">{item.copy}</p>
            <div className="mt-6 flex items-center gap-2 text-sm font-medium text-info">
              Read update
              <ChevronRightIcon />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function EnterpriseSection() {
  return (
    <section id="enterprise" className="section-shell pb-14 pt-10 md:pb-20">
      <div className="cta-panel rounded-[38px] p-8 md:p-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-white/65">
              Enterprise
            </p>
            <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-white md:text-5xl">
              costllm.dev is built for teams that need efficiency without sacrificing control.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/72">
              From low-cost routing to enterprise-grade policy surfaces, the product story
              stays centered on engineering outcomes: lower spend, better performance, and
              cleaner operations.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="#models"
              className="btn rounded-full border-0 bg-white text-slate-900 hover:bg-slate-100"
            >
              Review model support
            </Link>
            <Link
              href="#use-cases"
              className="btn rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/15"
            >
              Review use cases
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer id="resources" className="section-shell pb-16 pt-4">
      <div className="panel-surface rounded-[32px] px-6 py-8 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <BrandMark />
            <p className="mt-5 max-w-lg text-base leading-7 text-base-content/62">
              {BRAND_TAGLINE} A developer-facing product surface for unified model access,
              cost discipline, and production-grade routing.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-base-content/42">
                  {column.title}
                </p>
                <div className="mt-4 space-y-3 text-sm text-base-content/64">
                  {column.links.map((link) => (
                    <p key={link}>{link}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 border-t border-base-300/60 pt-5 text-sm text-base-content/48">
          © 2026 {BRAND_NAME}. {BRAND_TAGLINE}
        </div>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="page-shell">
      <div className="hero-grid" />
      <Header />
      <main className="relative z-10">
        <HeroSection />
        <ModelsSection />
        <AppsSection />
        <OnboardingSection />
        <PricingSection />
        <AnnouncementsSection />
        <EnterpriseSection />
      </main>
      <Footer />
    </div>
  );
}
