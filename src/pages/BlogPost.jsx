import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Facebook, Twitter, Linkedin, MessageCircle } from "lucide-react";

const WP_API = "https://pankhnave.in/wp-json/wp/v2";

const BlogPost = () => {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetch(`${WP_API}/posts/${postId}?_embed`)
      .then((res) => res.json())
      .then((data) => {
        setPost(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching post:", err);
        setIsLoading(false);
      });
  }, [postId]);

  // Ensure WordPress inline styles (colors, backgrounds) are preserved after render
  useEffect(() => {
    if (post) {
      // Wait for DOM to be fully rendered
      const applyWordPressStyles = () => {
        const wpContent = document.querySelector('.wp-content');
        if (!wpContent) return;

        // Find all elements with inline styles
        const styledElements = wpContent.querySelectorAll('[style]');
        
        styledElements.forEach((el) => {
          const styleAttr = el.getAttribute('style');
          if (!styleAttr) return;

          // Parse the style attribute properly
          // Handle cases like: "color: red; background-color: yellow;"
          const stylePairs = styleAttr.split(';').filter(s => s.trim());
          
          stylePairs.forEach(pair => {
            const colonIndex = pair.indexOf(':');
            if (colonIndex === -1) return;
            
            const property = pair.substring(0, colonIndex).trim();
            const value = pair.substring(colonIndex + 1).trim();
            
            if (!property || !value) return;
            
            // Apply the style directly - inline styles have highest specificity
            // Convert CSS property names to camelCase for direct assignment
            const camelProperty = property.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
            
            // Direct assignment ensures the style is applied
            if (camelProperty === 'color' || camelProperty === 'backgroundColor' || camelProperty === 'background') {
              // Force apply by directly setting and then re-setting to ensure it sticks
              el.style[camelProperty] = value;
              // Use a small delay to ensure browser applies it
              requestAnimationFrame(() => {
                el.style[camelProperty] = value;
              });
            } else {
              el.style[camelProperty] = value;
            }
          });
        });

        // Handle WordPress color classes - extract CSS custom properties
        const colorClassElements = wpContent.querySelectorAll('[class*="has-"]');
        colorClassElements.forEach((el) => {
          const computedStyle = window.getComputedStyle(el);
          
          // If the element has a color class, try to get the actual color value
          if (el.classList.contains('has-text-color') || (el.className.includes('has-') && el.className.includes('color'))) {
            // Try to get color from CSS custom property or computed style
            const colorVar = computedStyle.getPropertyValue('--wp--preset--color--various') ||
                           computedStyle.getPropertyValue('--wp--custom--color') ||
                           computedStyle.color;
            
            // Only apply if it's not the default black
            if (colorVar && colorVar.trim() && 
                colorVar !== 'rgb(0, 0, 0)' && 
                colorVar !== '#000000' && 
                colorVar !== 'rgba(0, 0, 0, 0)') {
              el.style.color = colorVar;
            }
          }
          
          if (el.classList.contains('has-background') || (el.className.includes('has-') && el.className.includes('background'))) {
            const bgVar = computedStyle.getPropertyValue('--wp--preset--color--various') ||
                         computedStyle.getPropertyValue('--wp--custom--color') ||
                         computedStyle.backgroundColor;
            
            // Only apply if it's not transparent
            if (bgVar && bgVar.trim() && 
                bgVar !== 'rgba(0, 0, 0, 0)' && 
                bgVar !== 'transparent' &&
                bgVar !== 'rgb(0, 0, 0)') {
              el.style.backgroundColor = bgVar;
            }
          }
        });
      };

      // Try multiple times to ensure styles are applied
      setTimeout(applyWordPressStyles, 100);
      setTimeout(applyWordPressStyles, 300);
      setTimeout(applyWordPressStyles, 500);
      
      // Use MutationObserver to catch any DOM changes and re-apply styles
      const observer = new MutationObserver((mutations) => {
        let shouldReapply = false;
        mutations.forEach((mutation) => {
          if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
            shouldReapply = true;
          }
          if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
            shouldReapply = true;
          }
        });
        if (shouldReapply) {
          setTimeout(applyWordPressStyles, 50);
        }
      });
      
      const wpContent = document.querySelector('.wp-content');
      if (wpContent) {
        observer.observe(wpContent, {
          attributes: true,
          attributeFilter: ['style'],
          childList: true,
          subtree: true
        });
      }
      
      // Cleanup observer on unmount
      return () => {
        observer.disconnect();
      };
    }
  }, [post]);

  if (isLoading) return <p className="p-10 text-center">Loading post...</p>;
  if (!post) return <p className="p-10 text-center">Post not found.</p>;

  const currentUrl = window.location.href;

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <Helmet>
        <title>{post.title.rendered} - UPSC Civil Services Preparation</title>
        <meta
          name="description"
          content={post.excerpt.rendered.replace(/<[^>]+>/g, "")}
        />
        {/* Load WordPress block editor styles to support color classes */}
        <link
          rel="stylesheet"
          href="https://pankhnave.in/wp-includes/css/dist/block-library/style.min.css"
          type="text/css"
        />
      </Helmet>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Title */}
        <h1
          className="wp-title text-4xl md:text-5xl font-bold text-gray-900 leading-snug mb-6"
          dangerouslySetInnerHTML={{ __html: post.title.rendered }}
        />

        {/* Share Section under title */}
        <div className="flex flex-col items-center md:items-start mb-10">
          <p className="text-gray-600 text-sm font-medium mb-3">
            Share this article
          </p>
          <div className="flex space-x-3">
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 hover:bg-blue-600 hover:text-white transition"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(post.title.rendered)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 hover:bg-sky-500 hover:text-white transition"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(post.title.rendered + " " + currentUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 hover:bg-green-600 hover:text-white transition"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 hover:bg-blue-700 hover:text-white transition"
            >
              <Linkedin className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Post Content */}
        <div
          className="wp-content max-w-none"
          dangerouslySetInnerHTML={{ __html: post.content.rendered }}
        />
      </div>
    </div>
  );
};

export default BlogPost;
