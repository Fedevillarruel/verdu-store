'use client'

import { useEffect, useState } from 'react'
import { MapPin, Loader2, CheckCircle, ArrowRight, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLocationStore } from '@/lib/stores/location.store'
import { motion, AnimatePresence } from 'framer-motion'

interface LocationGateProps {
  onLocationGranted: () => void
}

export function LocationGate({ onLocationGranted }: LocationGateProps) {
  const { location, permissionDenied, isLoading, requestLocation, setLocation } =
    useLocationStore()
  const [step, setStep] = useState<'welcome' | 'requesting' | 'done'>('welcome')

  useEffect(() => {
    if (location) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStep('done')
      onLocationGranted()
    }
  }, [location, onLocationGranted])

  const handleRequestLocation = async () => {
    setStep('requesting')
    await requestLocation()
    if (!permissionDenied) {
      setTimeout(() => {
        setStep('done')
        onLocationGranted()
      }, 800)
    } else {
      setStep('welcome')
    }
  }

  const handleManualContinue = () => {
    setLocation({ lat: -34.6037, lng: -58.3816, address: 'Buenos Aires, Argentina' })
    onLocationGranted()
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-background px-4">
      <AnimatePresence mode="wait">
        {step !== 'done' && (
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-sm text-center space-y-8"
          >
            {/* Icon */}
            <div className="relative mx-auto w-24 h-24">
              <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
              <div className="relative w-24 h-24 rounded-full bg-primary/15 flex items-center justify-center">
                {step === 'requesting' ? (
                  <Loader2 className="w-10 h-10 text-primary animate-spin" />
                ) : (
                  <MapPin className="w-10 h-10 text-primary" />
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl font-bold tracking-tight">
                {step === 'requesting'
                  ? 'Detectando tu ubicación…'
                  : '¿Dónde estás?'}
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                {step === 'requesting'
                  ? 'Buscando las mejores verdulerías cerca tuyo.'
                  : 'Para mostrarte las verdulerías más cercanas necesitamos tu ubicación.'}
              </p>
            </div>

            {step === 'welcome' && (
              <div className="space-y-3">
                <Button
                  onClick={handleRequestLocation}
                  disabled={isLoading}
                  className="w-full h-12 rounded-full gap-2 text-base"
                >
                  <MapPin className="w-4 h-4" />
                  Usar mi ubicación
                </Button>

                {permissionDenied && (
                  <div className="flex items-start gap-2 p-3 bg-destructive/10 rounded-xl text-left">
                    <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                    <p className="text-xs text-destructive">
                      No se pudo acceder a tu ubicación. Podés activarla en la
                      configuración de tu navegador.
                    </p>
                  </div>
                )}

                <Button
                  variant="ghost"
                  onClick={handleManualContinue}
                  className="w-full h-10 text-sm gap-1 text-muted-foreground"
                >
                  Continuar sin ubicación
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
