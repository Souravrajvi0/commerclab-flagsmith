import { Suspense } from 'react'

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<CardSkeleton />}>{children}</Suspense>
}

function CardSkeleton() {
  return <div className="mx-auto h-64 max-w-2xl animate-pulse rounded-2xl bg-white/5" />
}