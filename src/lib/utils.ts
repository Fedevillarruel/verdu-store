import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Re-export utility functions from the utils/index module
export {
  formatCurrency,
  formatDistance,
  formatDeliveryTime,
  slugify,
  calculateDistance,
  isStoreOpen,
  getOrderStatusLabel,
  getOrderStatusColor,
} from '@/lib/utils/index'
