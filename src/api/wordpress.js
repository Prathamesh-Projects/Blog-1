// src/api/wordpress.js
export const fetchPosts = async () => {
  try {
    const response = await fetch("https://pankhnave.in/wp-json/wp/v2/posts");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching posts:", error);
    return [];
  }
};
