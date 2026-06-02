import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { UserLocation } from '@/types'

interface LocationState {
  location: UserLocation | null
  permissionDenied: boolean
  isLoading: boolean
  setLocation: (location: UserLocation) => void
  setPermissionDenied: (denied: boolean) => void
  setIsLoading: (loading: boolean) => void
  clearLocation: () => void
  requestLocation: () => Promise<void>
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      location: null,
      permissionDenied: false,
      isLoading: false,

      setLocation: (location) => set({ location, permissionDenied: false }),
      setPermissionDenied: (permissionDenied) => set({ permissionDenied }),
      setIsLoading: (isLoading) => set({ isLoading }),
      clearLocation: () => set({ location: null }),

      requestLocation: async () => {
        if (typeof window === 'undefined') return

        set({ isLoading: true })

        try {
          const position = await new Promise<GeolocationPosition>(
            (resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000,
              })
            }
          )

          set({
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            },
            permissionDenied: false,
            isLoading: false,
          })
        } catch {
          set({ permissionDenied: true, isLoading: false })
        }
      },
    }),
    {
      name: 'verdu-location',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ location: state.location }),
    }
  )
)
