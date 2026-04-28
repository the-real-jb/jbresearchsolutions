import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Calendar, Tag, ArrowRight } from 'lucide-react';
import { blogPosts, formatPostDate } from '@/content/blogPosts';

const BlogPage = () => {
  return (
    <>
      <Helmet>
        <title>Blog | JB Research Solutions</title>
        <meta
          name="description"
          content="Practical articles on AI in the SDLC, AI agent development, k6 load testing, and automation strategy from the JB Research Solutions team."
        />
        <link rel="canonical" href="https://jbresearchsolutions.com/blog" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://jbresearchsolutions.com/blog" />
        <meta property="og:title" content="Blog | JB Research Solutions" />
        <meta
          property="og:description"
          content="Practical articles on AI in the SDLC, AI agent development, k6 load testing, and automation strategy."
        />
      </Helmet>

      <section className="relative pt-32 pb-20">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-blue-900/10 to-slate-900" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16 max-w-3xl mx-auto"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              From the{' '}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                JB Research
              </span>{' '}
              Blog
            </h1>
            <p className="text-xl text-gray-400">
              Practical notes on AI in the SDLC, agent development, load testing, and the stuff
              we've learned the hard way in production.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {blogPosts.map((post, index) => (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ y: -4 }}
                className="group bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all"
              >
                <Link to={`/blog/${post.slug}`} className="block p-6 h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-4 text-sm">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-blue-300">
                      <Tag className="w-3 h-3" />
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-gray-500">
                      <Calendar className="w-3 h-3" />
                      {formatPostDate(post.date)}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-gray-400 leading-relaxed mb-6 flex-grow">{post.excerpt}</p>

                  <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-slate-700/50">
                    <span>{post.readingTime}</span>
                    <span className="inline-flex items-center gap-1 text-blue-400 group-hover:gap-2 transition-all">
                      Read post <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default BlogPage;
