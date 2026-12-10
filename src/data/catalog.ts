export type Platform = 'Windows' | 'Android phone' | 'Android tablet'

export interface Release {
  /** A human-readable version identifier, such as a semantic version. */
  version: string
  /** ISO date (YYYY-MM-DD) when this release was published. */
  releasedAt: string
  /** A direct, trusted download URL. Leave empty until a verified binary is available. */
  downloadUrl?: string
  /** Optional release notes shown alongside this version. */
  notes?: string
  /** Optional file size shown in the release details. */
  fileSize?: string
}

export interface Product {
  id: string
  name: string
  description: string
  platforms: Platform[]
  /** Optional path to a locally hosted app icon in the public directory. */
  iconPath?: string
  /** Optional verified public rating metadata; omit when no rating is available. */
  rating?: {
    value: number
    count?: number
  }
  /** Newest versions should appear first. */
  releases: Release[]
}

// Keep this list empty until real products and verified release links are supplied.
export const products: Product[] = []

export const platforms: Platform[] = [
  'Windows',
  'Android phone',
  'Android tablet',
]
