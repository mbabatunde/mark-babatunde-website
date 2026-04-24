import fs from "fs"
import path from "path"
import matter from "gray-matter"

const postsDirectory = path.join(process.cwd(), "content/posts")

export interface MarkdownPost {
  slug: string
  title: string
  excerpt?: string
  date: string
  content: string
}

export function getMarkdownPosts(): MarkdownPost[] {
  // Ensure directory exists
  if (!fs.existsSync(postsDirectory)) {
    return []
  }

  const fileNames = fs.readdirSync(postsDirectory)
  const posts = fileNames
    .filter((fileName) => fileName.endsWith(".md") || fileName.endsWith(".mdx"))
    .map((fileName) => {
      const slug = fileName.replace(/\.mdx?$/, "")
      const fullPath = path.join(postsDirectory, fileName)
      const fileContents = fs.readFileSync(fullPath, "utf8")
      const { data, content } = matter(fileContents)

      return {
        slug,
        title: data.title || slug,
        excerpt: data.excerpt || data.description || "",
        date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
        content,
      }
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return posts
}

export function getMarkdownPostBySlug(slug: string): MarkdownPost | null {
  const posts = getMarkdownPosts()
  return posts.find((post) => post.slug === slug) || null
}
