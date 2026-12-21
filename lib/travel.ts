export interface Place {
  name: string
  /** The short label drawn on the globe. */
  short: string
  lat: number
  lng: number
  /** Draw the label to the lower left, for a stop close to another. */
  labelLeft?: boolean
}

/** The plane flies these in order, then back to the first, and starts again. */
export const PLACES: Place[] = [
  { name: "New York City", short: "NYC", lat: 40.7128, lng: -74.006 },
  { name: "Atlanta", short: "ATL", lat: 33.749, lng: -84.388, labelLeft: true },
  { name: "Charlotte", short: "CLT", lat: 35.2271, lng: -80.8431 },
  { name: "Los Angeles", short: "LA", lat: 34.0522, lng: -118.2437 },
  { name: "Amsterdam", short: "AMS", lat: 52.3676, lng: 4.9041 },
  { name: "Greece", short: "Athens", lat: 37.9838, lng: 23.7275 },
]
