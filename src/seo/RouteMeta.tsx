import { useEffect } from 'react'
import { applyRouteMeta, type RouteMeta } from '@/seo/routeMeta'

type Props = {
  meta: RouteMeta
}

export default function RouteMetaTag({ meta }: Props) {
  useEffect(() => {
    applyRouteMeta(meta)
  }, [meta])

  return null
}
