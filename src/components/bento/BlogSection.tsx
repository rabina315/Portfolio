import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock3 } from "lucide-react";
import { blogPosts } from "@/data/portfolioData";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const CATEGORY_DOT: Record<string, string> = {
  Programming: "bg-[#36f9b3]",
  Career: "bg-[#36f9b3]",
  Backend: "bg-[#36f9b3]",
  DevOps: "bg-[#36f9b3]",
  Product: "bg-[#36f9b3]",
};

const COVER_TINTS = [
  "from-[#04130c] via-[#0a0a0d] to-[#050507]",
  "from-[#0a0a0d] via-[#04130c] to-[#050507]",
  "from-[#04130c] via-[#050507] to-[#0a0a0d]",
  "from-[#0a0a0d] via-[#04130c] to-[#050507]",
];

export function BlogSection() {
  const featuredPost = blogPosts.find((post) => post.featured) ?? blogPosts[0];
  const remainingPosts = blogPosts.filter((post) => post.id !== featuredPost?.id);

  return (
    <section id="blog" className="space-y-10">
      <header className="border-b border-zinc-800/80 pb-8 pt-8 sm:pt-12">
        <p className="mb-3 font-mono text-sm font-bold uppercase tracking-[0.2em] text-[#36f9b3]">
          writing
        </p>
        <h1 className="mb-3 text-4xl font-black tracking-tight text-zinc-50 sm:text-5xl">
          all posts
        </h1>
        <p className="max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg">
          Practical notes on software engineering, cloud deployment, SaaS, and making the most of a computer science degree.
        </p>
      </header>

      {featuredPost && (
        <section aria-labelledby="featured-post-heading" className="space-y-4">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
            featured
          </p>
          <SpotlightCard><Link
            href={`/blog/${featuredPost.slug}`}
            className="glass group grid overflow-hidden rounded-3xl transition-all duration-300 hover:border-[#36f9b3]/40 hover:shadow-[0_20px_60px_rgba(0,0,0,0.35)] lg:grid-cols-2"
          >
            <div className="relative flex min-h-64 items-end overflow-hidden bg-gradient-to-br from-[#04130c] via-[#0a0a0d] to-[#050507] p-7 sm:p-9">
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-black/10 via-transparent to-black/30" />
              <div aria-hidden="true" className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,rgba(54,249,179,0.28)_1px,transparent_1px),linear-gradient(to_bottom,rgba(54,249,179,0.28)_1px,transparent_1px)] bg-[size:28px_28px]" />
              <span className="relative z-10 inline-flex items-center rounded-full border border-white/25 bg-black/20 px-3 py-1.5 font-mono text-xs font-semibold text-white backdrop-blur-sm">
                {featuredPost.category}
              </span>
              <span className="absolute bottom-8 right-8 h-1.5 w-16 rounded-full bg-gradient-to-r from-white/70 to-transparent" />
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-9 lg:p-10">
              <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5" />
                  {featuredPost.readTime}
                </span>
                <span aria-hidden="true">·</span>
                <time>{featuredPost.date}</time>
              </div>
              <h2 id="featured-post-heading" className="mb-4 text-2xl font-bold leading-snug tracking-tight text-zinc-50 transition-colors group-hover:text-[#36f9b3] sm:text-3xl">
                {featuredPost.title}
              </h2>
              <p className="mb-6 line-clamp-3 leading-7 text-zinc-400">
                {featuredPost.excerpt}
              </p>
              <div className="mb-6 flex flex-wrap gap-2">
                {featuredPost.tags.map((tag) => (
                  <span key={tag} className="rounded-lg border border-zinc-800 bg-[#050507] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                    {tag}
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-[#36f9b3]">
                Read post <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link></SpotlightCard>
        </section>
      )}

      <section aria-labelledby="all-articles-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 id="all-articles-heading" className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
            all articles
          </h2>
          <span className="font-mono text-xs text-zinc-500">{remainingPosts.length} more posts</span>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {remainingPosts.map((post, index) => (
            <SpotlightCard key={post.id}><Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="glass group flex min-h-72 flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:border-[#36f9b3]/40"
            >
              <div className={`relative flex h-36 items-end overflow-hidden bg-gradient-to-br ${COVER_TINTS[index % COVER_TINTS.length]} p-5`}>
                <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(54,249,179,0.12),transparent_68%)]" />
                <div aria-hidden="true" className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#27272a_1px,transparent_1px),linear-gradient(to_bottom,#27272a_1px,transparent_1px)] bg-[size:24px_24px]" />
                <span className="glass-tight relative z-10 inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs text-zinc-200">
                  <span className={`h-1.5 w-1.5 rounded-full ${CATEGORY_DOT[post.category] ?? "bg-[#36f9b3]"}`} />
                  {post.category}
                </span>
                <ArrowUpRight className="absolute right-5 top-5 h-4 w-4 text-zinc-500 transition-colors group-hover:text-[#36f9b3]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-center gap-2 font-mono text-xs text-zinc-500">
                  <span>{post.readTime}</span><span>·</span><time>{post.date}</time>
                </div>
                <h3 className="mb-3 text-lg font-bold leading-snug text-zinc-100 transition-colors group-hover:text-[#36f9b3]">
                  {post.title}
                </h3>
                <p className="mb-5 line-clamp-2 flex-1 text-sm leading-6 text-zinc-400">
                  {post.excerpt}
                </p>
                <div className="flex flex-wrap gap-2 border-t border-zinc-800/70 pt-4">
                  {post.tags.map((tag) => (
                    <span key={tag} className="glass-tight rounded-md px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link></SpotlightCard>
          ))}
        </div>
      </section>
    </section>
  );
}
