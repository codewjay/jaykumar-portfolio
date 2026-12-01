import { revalidatePath } from 'next/cache'

/**
 * Refreshes every page on the site after content changes in /admin,
 * so edits go live in seconds without a redeploy.
 * Wrapped in try/catch because hooks also run outside Next (CLI, seeding).
 */
export function revalidateSite() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // not running inside a Next.js request — nothing to revalidate
  }
}

export const revalidateHooks = {
  afterChange: [
    ({ doc }: { doc: unknown }) => {
      revalidateSite()
      return doc
    },
  ],
  afterDelete: [
    ({ doc }: { doc: unknown }) => {
      revalidateSite()
      return doc
    },
  ],
}
