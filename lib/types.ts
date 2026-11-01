export interface Post {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string | null
  published: boolean
  created_at: string
  updated_at: string
}

export interface Photo {
  id: string
  url: string
  caption: string | null
  taken_at: string | null
  created_at: string
}

export interface Book {
  id: string
  title: string
  author: string
  cover_url: string | null
  status: 'reading' | 'completed' | 'want-to-read' | 'dropped'
  rating: number | null
  year: number
  notes: string | null
  started_at: string | null
  finished_at: string | null
  created_at: string
}

export interface Album {
  id: string
  title: string
  artist: string
  cover_url: string | null
  apple_music_url: string | null
  listened_at: string
  notes: string | null
  rating: number | null
  created_at: string
}

export interface StravaToken {
  id: string
  user_id: string
  access_token: string
  refresh_token: string
  expires_at: number
  athlete_id: number | null
  created_at: string
  updated_at: string
}

export interface StravaActivity {
  id: number
  name: string
  type: string
  sport_type: string
  distance: number
  moving_time: number
  elapsed_time: number
  total_elevation_gain: number
  start_date: string
  start_date_local: string
  average_speed: number
  max_speed: number
  average_heartrate?: number
  max_heartrate?: number
  map?: {
    id: string
    summary_polyline: string
  }
}
