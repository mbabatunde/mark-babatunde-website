import { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2, AlertCircle, Database, Globe, Server, Zap } from "lucide-react"
import { createPublicClient } from "@/lib/supabase/public"
import { SiteFooter } from "@/components/site-footer"
import { StatusTimestamp } from "@/components/status-timestamp"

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
    const supabase = createPublicClient()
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
    const supabase = createPublicClient()
    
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
      <Badge variant="secondary" className="gap-1.5 bg-success/10 text-success hover:bg-success/20">
        <span className="size-2 rounded-full bg-success motion-safe:animate-pulse" />
        Operational
      </Badge>
    )
  }
  if (status === "degraded") {
    return (
      <Badge variant="secondary" className="gap-1.5 bg-warning/10 text-warning hover:bg-warning/20">
        <span className="size-2 rounded-full bg-warning" />
        Degraded
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className="gap-1.5 bg-destructive/10 text-destructive-foreground hover:bg-destructive/20">
      <span className="size-2 rounded-full bg-destructive" />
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
      icon: <Globe className="size-5 text-muted-foreground" aria-hidden="true" />,
    },
    {
      name: "Database",
      status: dbHealth.status,
      latency: dbHealth.latency,
      icon: <Database className="size-5 text-muted-foreground" aria-hidden="true" />,
    },
    {
      name: "API",
      status: dbHealth.status === "down" ? "down" : "operational",
      icon: <Server className="size-5 text-muted-foreground" aria-hidden="true" />,
    },
    {
      name: "CDN / Assets",
      status: "operational",
      icon: <Zap className="size-5 text-muted-foreground" aria-hidden="true" />,
    },
  ]
  
  const overallStatus = services.every(s => s.status === "operational")
    ? "operational"
    : services.some(s => s.status === "down")
    ? "down"
    : "degraded"

  return (
    <>
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-8 sm:px-8">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          {overallStatus === "operational" ? (
            <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
          ) : overallStatus === "degraded" ? (
            <AlertCircle className="size-8 text-warning" aria-hidden="true" />
          ) : (
            <AlertCircle className="size-8 text-destructive-foreground" aria-hidden="true" />
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {overallStatus === "operational"
              ? "All Systems Operational"
              : overallStatus === "degraded"
              ? "Partial System Outage"
              : "Major System Outage"}
          </h1>
        </div>
        <StatusTimestamp />
      </header>

      <section className="mb-8">
        <h2 className="section-title mb-4">Services</h2>
        <div className="space-y-3">
          {services.map((service) => (
            <ServiceCard key={service.name} service={service} />
          ))}
        </div>
      </section>

      <Separator className="my-8" />

      <section className="mb-8">
        <h2 className="section-title mb-4">Content Statistics</h2>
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
        <h2 className="section-title mb-4">System Information</h2>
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
    <div className="mx-auto max-w-2xl">
      <SiteFooter />
    </div>
    </>
  )
}
