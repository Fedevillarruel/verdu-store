import { Product, Store, Order, OrderItem, StoreHours, ProductCategory } from './database'

export interface CartItem {
  product: Product
  quantity: number
}

export interface Cart {
  storeId: string
  storeName: string
  items: CartItem[]
}

export interface UserLocation {
  lat: number
  lng: number
  address?: string
  city?: string
}

export interface NearbyStore extends Store {
  distance_km: number
  is_open: boolean
}

export interface StoreWithDetails extends Store {
  store_hours: StoreHours[]
  products: Product[]
  categories: ProductCategory[]
}

export interface CheckoutData {
  deliveryType: 'delivery' | 'pickup'
  deliveryAddress?: string
  deliveryLat?: number
  deliveryLng?: number
  notes?: string
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[]
  store: Pick<Store, 'id' | 'name' | 'slug' | 'logo_url' | 'address' | 'phone'>
}

export interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  activeOrders: number
  averageRating: number
  totalProducts: number
}
