const CLOUDFLARE_VIDEO_ID = /(?<![0-9a-f])([0-9a-f]{32})(?![0-9a-f])/i

/** Wyciąga 32-znakowe ID filmu z wklejonego ID albo linku z Cloudflare Stream (tak samo robi backend). */
export function extractCloudflareVideoId(input: string): string | null {
  const match = CLOUDFLARE_VIDEO_ID.exec(input.trim())
  return match ? match[1].toLowerCase() : null
}
