import { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2, AlertCircle, Clock, Database, Globe, Server, Zap } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Navigation } from "@/components/navigation"

export const metadata: Metadata = {
  title: "Status",
  description: "System status and health metrics for Mark Babatunde's website",
}

export const revalidate = 60 // Revalidate every 60 seconds

interface ServiceStatus {
  name: string
  status: "operational" | "degraded" | "down"
  latency?: number
  icon: React.ReactNode
}

async function checkSupabaseHealth(): Promise<{ status: "operational" | "degraded" | "down"; latency: number }> {
  const start = Date.now()
  try {
    const supabase = await createClient()
    const { error } = await supabase.from("posts").select("id").limit(1)
    const latency = Date.now() - start
    
    if (error) {
      return { status: "degraded", latency }
    }
    
    return { status: latency > 1000 ? "degraded" : "operational", latency }
  } catch {
    return { status: "down", latency: Date.now() - start }
  }
}

async function getContentStats() {
  try {
    const supabase = await createClient()
    
    const [postsResult, photosResult, booksResult, albumsResult] = await Promise.all([
      supabase.from("posts").select("id", { count: "exact", head: true }),
      supabase.from("photos").select("id", { count: "exact", head: true }),
      supabase.from("books").select("id", { count: "exact", head: true }),
      supabase.from("albums").select("id", { count: "exact", head: true }),
    ])
    
    return {
      posts: postsResult.count ?? 0,
      photos: photosResult.count ?? 0,
      books: booksResult.count ?? 0,
      albums: albumsResult.count ?? 0,
    }
  } catch {
    return { posts: 0, photos: 0, books: 0, albums: 0 }
  }
}

function StatusBadge({ status }: { status: "operational" | "degraded" | "down" }) {
  if (status === "operational") {
    return (
      <Badge variant="secondary" className="gap-1.5 bg-green-500/10 text-green-600 hover:bg-green-500/20">
        <span className="size-2 rounded-full bg-green-500 animate-pulse" />
        Operational
      </Badge>
    )
  }
  if (status === "degraded") {
    return (
      <Badge variant="secondary" className="gap-1.5 bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20">
        <span className="size-2 rounded-full bg-yellow-500" />
        Degraded
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className="gap-1.5 bg-red-500/10 text-red-600 hover:bg-red-500/20">
      <span className="size-2 rounded-full bg-red-500" />
      Down
    </Badge>
  )
}

function ServiceCard({ service }: { service: ServiceStatus }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border/50 bg-card p-4">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
          {service.icon}
        </div>
        <div>
          <p className="font-medium text-foreground">{service.name}</p>
          {service.latency !== undefined && (
            <p className="text-xs text-muted-foreground">{service.latency}ms response time</p>
          )}
        </div>
      </div>
      <StatusBadge status={service.status} />
    </div>
  )
}

export default async function StatusPage() {
  const [dbHealth, contentStats] = await Promise.all([
    checkSupabaseHealth(),
    getContentStats(),
  ])
  
  const services: ServiceStatus[] = [
    {
      name: "Website",
      status: "operational",
      icon: <Globe className="size-5 text-muted-foreground" />,
    },
    {
      name: "Database",
      status: dbHealth.status,
      latency: dbHealth.latency,
      icon: <Database className="size-5 text-muted-foreground" />,
    },
    {
      name: "API",
      status: dbHealth.status === "down" ? "down" : "operational",
      icon: <Server className="size-5 text-muted-foreground" />,
    },
    {
      name: "CDN / Assets",
      status: "operational",
      icon: <Zap className="size-5 text-muted-foreground" />,
    },
  ]
  
  const overallStatus = services.every(s => s.status === "operational")
    ? "operational"
    : services.some(s => s.status === "down")
    ? "down"
    : "degraded"
  
  const lastUpdated = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })

  return (
    <>
      <Navigation />
      <main className="mx-auto max-w-2xl px-4 pb-24 pt-8">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          {overallStatus === "operational" ? (
            <CheckCircle2 className="size-8 text-green-500" />
          ) : overallStatus === "degraded" ? (
            <AlertCircle className="size-8 text-yellow-500" />
          ) : (
            <AlertCircle className="size-8 text-red-500" />
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {overallStatus === "operational"
              ? "All Systems Operational"
              : overallStatus === "degraded"
              ? "Partial System Outage"
              : "Major System Outage"}
          </h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="size-4" />
          <span>Last updated: {lastUpdated}</span>
        </div>
      </header>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-medium text-foreground">Services</h2>
        <div className="space-y-3">
          {services.map((service) => (
            <ServiceCard key={service.name} service={service} />
          ))}
        </div>
      </section>

      <Separator className="my-8" />

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-medium text-foreground">Content Statistics</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Blog Posts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-foreground">{contentStats.posts}</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Photos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-foreground">{contentStats.photos}</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Books</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-foreground">{contentStats.books}</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Albums</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-foreground">{contentStats.albums}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <Separator className="my-8" />

      <section>
        <h2 className="mb-4 text-lg font-medium text-foreground">System Information</h2>
        <Card className="border-border/50">
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Platform</span>
                <span className="font-medium text-foreground">Vercel</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Framework</span>
                <span className="font-medium text-foreground">Next.js 15</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Database</span>
                <span className="font-medium text-foreground">Supabase (PostgreSQL)</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Storage</span>
                <span className="font-medium text-foreground">Vercel Blob</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Region</span>
                <span className="font-medium text-foreground">Edge (Global)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
    </>
  )
}
