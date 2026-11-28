import { HomeClient } from '@/components/home-client'
import { HomeFeatured } from './home-featured'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  return (
    <>
      <HomeClient />
      <HomeFeatured />
    </>
  )
}
