import { HomeClient } from '@/components/home-client'
import { HomeFeatured } from './home-featured'
import { HomeGroupOneSurfaces } from '@/components/enterprise/home-group-one'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <HomeClient />
      <HomeFeatured />
      <HomeGroupOneSurfaces />
    </>
  )
}
