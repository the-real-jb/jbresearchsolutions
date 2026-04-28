import React, { useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Calendar, Tag, ArrowLeft, ArrowRight } from 'lucide-react';
import { getPostBySlug, formatPostDate } from '@/content/blogPosts';

const renderBlock = (block, index) => {
  switch (block.type) {
    case 'h2':
      return (
        <h2 key={index} className="text-2xl md:text-3xl font-bold text-white mt-12 mb-4">
          {block.text}
        </h2>
      );
    case 'h3':
      return (
        <h3 key={index} className="text-xl font-semibold text-white mt-8 mb-3">
          {block.text}
        </h3>
      );
    case 'p':
      return (
        <p key={index} className="text-lg text-gray-300 leading-relaxed mb-5">
          {block.text}
        </p>
      );
    case 'ul':
      return (
        <ul key={index} className="list-disc list-outside pl-6 space-y-2 mb-6 text-lg text-gray-300 leading-relaxed marker:text-blue-400">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol key={index} className="list-decimal list-outside pl-6 space-y-2 mb-6 text-lg text-gray-300 leading-relaxed marker:text-blue-400 marker:font-semibold">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      );
    case 'cta':
      return (
        <div
          key={index}
          className="mt-12 p-8 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/30"
        >
          <p className="text-lg text-gray-200 leading-relaxed mb-6">{block.text}</p>
          <Link
            to={block.href}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold transition-all group"
          >
            {block.label}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      );
    default:
      return null;
  }
};

const BlogPostPage = () => {
  const { slug } = useParams();
  const post = getPostBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  const canonical = `https://jbresearchsolutions.com/blog/${post.slug}`;

  return (
    <>
      <Helmet>
        <title>{`${post.title} | JB Research Solutions`}</title>
        <meta name="description" content={post.excerpt} />
        <link rel="canonical" href={canonical} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonical} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="article:published_time" content={post.date} />
        <meta property="article:section" content={post.category} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.excerpt} />
      </Helmet>

      <article className="relative pt-32 pb-20">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-blue-900/10 to-slate-900" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-blue-400 transition-colors mb-8 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to all posts
            </Link>

            <motion.header
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-12"
            >
              <div className="flex flex-wrap items-center gap-3 mb-5 text-sm">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-blue-300">
                  <Tag className="w-3 h-3" />
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1.5 text-gray-500">
                  <Calendar className="w-3 h-3" />
                  {formatPostDate(post.date)}
                </span>
                <span className="text-gray-500">·</span>
                <span className="text-gray-500">{post.readingTime}</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
                {post.title}
              </h1>
            </motion.header>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="prose-custom"
            >
              {post.body.map(renderBlock)}
            </motion.div>
          </div>
        </div>
      </article>
    </>
  );
};

export default BlogPostPage;
