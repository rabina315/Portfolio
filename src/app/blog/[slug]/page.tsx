import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { BlogArticleContent } from "@/components/bento/BlogArticleContent";
import { Footer } from "@/components/bento/Footer";
import { Navbar } from "@/components/bento/Navbar";
import { blogPosts } from "@/data/portfolioData";

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((article) => article.slug === slug);
  if (!post) return { title: "Article not found | Rabina Dahal" };
  return {
    title: `${post.title} | Rabina Dahal`,
    description: post.excerpt,
  };
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const postIndex = blogPosts.findIndex((article) => article.slug === slug);
  const post = blogPosts[postIndex];
  if (!post) notFound();

  const nextPost = blogPosts[(postIndex + 1) % blogPosts.length];
  const relatedPosts = blogPosts.filter((article) => article.id !== post.id).slice(0, 2);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_70%_45%_at_50%_-10%,rgba(54,249,179,0.1),transparent_70%),#050507]">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
        <Navbar />

        <main className="space-y-12 pt-8">
          <article>
            <header className="glass relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#04130c] via-[#0a0a0d] to-[#050507] px-6 py-10 sm:px-10 sm:py-14 lg:px-16">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#36f9b3_1px,transparent_1px),linear-gradient(to_bottom,#36f9b3_1px,transparent_1px)] bg-[size:32px_32px]" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(54,249,179,0.18),transparent_60%)]" />
              <div className="relative z-10 mx-auto max-w-4xl">
                <Link
                  href="/blog"
                  className="mb-8 inline-flex items-center gap-2 font-mono text-sm text-zinc-300 transition-colors hover:text-[#36f9b3]"
                >
                  <ArrowLeft className="h-4 w-4" /> All Posts
                </Link>
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-[#36f9b3]/30 bg-[#36f9b3]/10 px-3 py-1 font-mono text-xs font-semibold text-[#d1fae5]">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-300">
                    <Clock3 className="h-3.5 w-3.5" /> {post.readTime}
                  </span>
                  <time className="font-mono text-xs text-zinc-300">{post.date}</time>
                </div>
                <h1 className="mb-6 text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                  {post.title}
                </h1>
                <p className="mb-7 max-w-3xl text-base leading-7 text-zinc-300 sm:text-lg sm:leading-8">
                  {post.excerpt}
                </p>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-zinc-200">
                      # {tag}
                    </span>
                  ))}
                </div>
              </div>
            </header>

            <div className="mx-auto max-w-3xl px-1 py-10 sm:py-14">
              <BlogArticleContent content={post.content} />
            </div>
          </article>

          <nav aria-label="Article navigation" className="mx-auto grid max-w-4xl grid-cols-1 gap-4 border-t border-zinc-800 pt-8 sm:grid-cols-2">
            <Link
              href={`/blog/${nextPost.slug}`}
              className="glass group flex min-h-28 items-center justify-between gap-4 rounded-2xl p-5 transition-colors hover:border-[#36f9b3]/40"
            >
              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">Next post</div>
                <div className="font-semibold leading-snug text-zinc-200 transition-colors group-hover:text-[#36f9b3]">{nextPost.title}</div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-[#36f9b3]" />
            </Link>
            <Link
              href="/blog"
              className="glass flex min-h-28 items-center justify-center rounded-2xl p-5 font-mono text-sm text-zinc-300 transition-colors hover:border-[#36f9b3]/40 hover:text-[#36f9b3]"
            >
              Browse all posts
            </Link>
          </nav>

          <section aria-labelledby="related-posts-heading" className="mx-auto max-w-4xl space-y-4">
            <h2 id="related-posts-heading" className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
              related posts
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {relatedPosts.map((related, index) => (
                <Link
                  key={related.id}
                  href={`/blog/${related.slug}`}
                  className="glass group flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-[#36f9b3]/40"
                >
                  <span className="h-14 w-14 shrink-0 rounded-xl bg-gradient-to-br from-emerald-800 via-[#123c30] to-[#09231d]" />
                  <span>
                    <span className="block text-sm font-semibold leading-snug text-zinc-200 transition-colors group-hover:text-[#36f9b3]">
                      {related.title}
                    </span>
                    <span className="mt-1 block font-mono text-xs text-zinc-500">{related.readTime}</span>
                  </span>
                  {index === 0 && <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-zinc-600" />}
                </Link>
              ))}
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
