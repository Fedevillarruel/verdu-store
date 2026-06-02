import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
})

export const registerSchema = z.object({
  full_name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: 'Las contraseñas no coinciden',
  path: ['confirm_password'],
})

export const storeSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  description: z.string().max(500).optional(),
  address: z.string().min(5, 'Ingresá una dirección válida'),
  city: z.string().min(2),
  state: z.string().min(2),
  zip_code: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  delivery_radius_km: z.number().min(0.5).max(50),
  estimated_delivery_minutes: z.number().min(10).max(120),
  minimum_order: z.number().min(0),
  delivery_fee: z.number().min(0),
  free_delivery_threshold: z.number().min(0).optional().nullable(),
})

export const productSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  image_url: z.string().url('Se requiere una imagen válida'),
  price: z.number().positive('El precio debe ser mayor a 0'),
  unit: z.string().min(1),
  category_id: z.string().uuid().optional().nullable(),
  stock: z.number().int().min(0).optional().nullable(),
  is_available: z.boolean(),
  is_featured: z.boolean(),
})

export const checkoutSchema = z.object({
  delivery_type: z.enum(['delivery', 'pickup']),
  delivery_address: z.string().optional(),
  notes: z.string().max(500).optional(),
}).refine((data) => {
  if (data.delivery_type === 'delivery' && !data.delivery_address) {
    return false
  }
  return true
}, {
  message: 'La dirección de entrega es requerida',
  path: ['delivery_address'],
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type StoreFormData = z.infer<typeof storeSchema>
export type ProductFormData = z.infer<typeof productSchema>
export type CheckoutFormData = z.infer<typeof checkoutSchema>
