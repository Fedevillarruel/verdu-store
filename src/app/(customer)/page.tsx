'use client'

import { useState, useCallback, Suspense } from 'react'
import { useLocationStore } from '@/lib/stores/location.store'
import { LocationGate } from '@/components/home/location-gate'
import { HomeContent } from './home-content'

export default function HomePage() {
  const { location } = useLocationStore()
  const [locationGranted, setLocationGranted] = useState(!!location)

  const handleLocationGranted = useCallback(() => {
    setLocationGranted(true)
  }, [])

  if (!locationGranted) {
    return <LocationGate onLocationGranted={handleLocationGranted} />
  }

  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  )
}
