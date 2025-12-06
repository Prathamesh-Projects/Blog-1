// src/pages/CategoryPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { WP_API, FALLBACK_IMG } from "@/config/wp";
import { extractFirstImageSrc } from "@/lib/utils";

// helper to clean HTML
const stripHtml = (html) => (html ? html.replace(/<[^>]*>?/gm, "") : "");

export default function CategoryPage() {
  const { categoryName } = useParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔑 Map frontend slug to WP category ID
  const categoryMap = {
    "marathi-news": 9,
    "finance-&-economy": 7,
    education: 4,
    "ai-&-technology": 2,
    "poems-&-stories": 10,
    "history-&-culture": 8,
    "current-affairs": 3,
    "ethics-&-integrity": 5,
    "polity-governance": 2,
    "environment-ecology": 3,
  };

  const categoryId = categoryMap[categoryName];

  useEffect(() => {
    if (!categoryId) {
      setPosts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(`${WP_API}/posts?categories=${categoryId}&per_page=9&_embed`)
      .then((r) => r.json())
      .then((data) => {
        const mapped = (Array.isArray(data) ? data : []).map((p) => {
          const embeddedImage =
            p?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
          const bodyImage = extractFirstImageSrc(p?.content?.rendered);
          const image = bodyImage || embeddedImage || FALLBACK_IMG;

          return {
            id: p.id,
            title: stripHtml(p.title.rendered),
            rawTitle: p.title.rendered,
            excerpt: stripHtml(p.excerpt.rendered),
            categoryName: categoryName.replace(/-/g, " "),
            date: p.date,
            image,
          };
        });
        setPosts(mapped);
      })
      .catch((err) => console.error("WP fetch error:", err))
      .finally(() => setLoading(false));
  }, [categoryId]);

  return (
    <div className="pt-16 min-h-screen ">
      {/* Header Section */}
      <div className="bg-blue-600 text-white py-10 text-center">
        <h1 className="text-3xl md:text-4xl font-bold capitalize">
          {categoryName.replace(/-/g, " ")}
        </h1>
        <p className="mt-2 text-blue-100">
          Explore latest articles under {categoryName.replace(/-/g, " ")}
        </p>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Posts Section */}
        <div className="md:col-span-2 space-y-6">
          {loading && <p className="p-4">Loading posts...</p>}
          {!loading && posts.length === 0 && (
            <p className="p-4">No posts found in this category.</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {posts.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-shadow overflow-hidden group flex flex-col"
              >
                <Link to={`/post/${post.id}`} className="flex flex-col h-full">
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={post.image || FALLBACK_IMG}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      onError={(e) => {
                        if (e.currentTarget.src !== FALLBACK_IMG) {
                          e.currentTarget.src = FALLBACK_IMG;
                        }
                      }}
                    />
                    <span className="absolute top-4 left-4 inline-flex bg-white/80 text-gray-900 text-xs font-medium px-3 py-1 rounded-full shadow">
                      {post.categoryName}
                    </span>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {post.excerpt}
                    </p>
                    <span className="mt-auto text-xs text-gray-500">
                      {post.date
                        ? new Date(post.date).toLocaleDateString("en-IN")
                        : ""}
                    </span>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-bold mb-4">About {categoryName}</h3>
            <p className="text-gray-600 text-sm">
              Latest updates, insights and analysis about{" "}
              {categoryName.replace(/-/g, " ")}.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-bold mb-4">Other Categories</h3>
            <ul className="space-y-2 text-blue-600 font-medium">
              <li>
                <Link to="/category/finance-&-economy">Finance & Economy</Link>
              </li>
              <li>
                <Link to="/category/education">Education</Link>
              </li>
              <li>
                <Link to="/category/polity-governance">Polity & Governance</Link>
              </li>
              <li>
                <Link to="/category/environment-ecology">
                  Environment & Ecology
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
