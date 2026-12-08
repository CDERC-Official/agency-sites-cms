import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

import type { Team } from '../../../payload-types'

export const revalidateTeam: CollectionAfterChangeHook<Team> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = `/team/${doc.slug}`

      payload.logger.info(`Revalidating team member at path: ${path}`)

      revalidatePath(path)
      revalidatePath('/team')
    }

    if (previousDoc._status === 'published' && doc._status !== 'published') {
      const oldPath = `/team/${previousDoc.slug}`

      payload.logger.info(`Revalidating old team member at path: ${oldPath}`)

      revalidatePath(oldPath)
      revalidatePath('/team')
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Team> = ({
  doc,
  req: { context },
}) => {
  if (!context.disableRevalidate) {
    const path = `/team/${doc?.slug}`

    revalidatePath(path)
    revalidatePath('/team')
  }

  return doc
}
