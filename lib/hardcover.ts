/**
 * HardCover.app API Utility
 * 
 * HardCover uses a GraphQL API. To use it:
 * 1. Create an account at hardcover.app
 * 2. Get your API token from settings
 * 3. Set HARDCOVER_API_TOKEN environment variable
 * 
 * API Docs: https://docs.hardcover.app/
 */

const HARDCOVER_API_URL = "https://api.hardcover.app/v1/graphql"

export interface HardcoverBook {
  title: string
  author: string
  coverUrl: string | null
  description?: string
  isbn?: string
}

export async function searchBooks(query: string): Promise<HardcoverBook[]> {
  const token = process.env.HARDCOVER_API_TOKEN
  
  if (!token) {
    console.warn("HARDCOVER_API_TOKEN not set - using manual book entry")
    return []
  }

  try {
    const response = await fetch(HARDCOVER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        query: `
          query SearchBooks($query: String!) {
            books(where: { title: { _ilike: $query } }, limit: 10) {
              id
              title
              description
              image {
                url
              }
              contributions {
                author {
                  name
                }
              }
            }
          }
        `,
        variables: { query: `%${query}%` },
      }),
    })

    if (!response.ok) {
      console.error(`HardCover API error: ${response.status} ${response.statusText}`)
      return []
    }

    const data = await response.json()

    if (data.errors) {
      console.error("HardCover API error:", data.errors)
      return []
    }

    return (data.data?.books || []).map((book: any) => ({
      title: book.title,
      author: book.contributions?.[0]?.author?.name || "Unknown Author",
      coverUrl: book.image?.url || null,
      description: book.description,
    }))
  } catch (error) {
    console.error("Failed to fetch from HardCover:", error)
    return []
  }
}

/**
 * Manual book entry helper
 * Use this when you don't have API access
 */
export function createBookEntry(
  title: string,
  author: string,
  coverUrl: string
): HardcoverBook {
  return { title, author, coverUrl }
}
