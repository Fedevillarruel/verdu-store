export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          phone: string | null
          role: 'customer' | 'store_owner' | 'admin'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          role?: 'customer' | 'store_owner' | 'admin'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          role?: 'customer' | 'store_owner' | 'admin'
          updated_at?: string
        }
      }
      stores: {
        Row: {
          id: string
          owner_id: string
          name: string
          slug: string
          description: string | null
          logo_url: string | null
          cover_url: string | null
          address: string
          city: string
          state: string
          zip_code: string | null
          phone: string | null
          email: string | null
          website: string | null
          lat: number
          lng: number
          delivery_radius_km: number
          estimated_delivery_minutes: number
          minimum_order: number
          delivery_fee: number
          free_delivery_threshold: number | null
          is_active: boolean
          is_approved: boolean
          rating: number
          total_orders: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          name: string
          slug: string
          description?: string | null
          logo_url?: string | null
          cover_url?: string | null
          address: string
          city: string
          state: string
          zip_code?: string | null
          phone?: string | null
          email?: string | null
          website?: string | null
          lat: number
          lng: number
          delivery_radius_km?: number
          estimated_delivery_minutes?: number
          minimum_order?: number
          delivery_fee?: number
          free_delivery_threshold?: number | null
          is_active?: boolean
          is_approved?: boolean
          rating?: number
          total_orders?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          slug?: string
          description?: string | null
          logo_url?: string | null
          cover_url?: string | null
          address?: string
          city?: string
          state?: string
          zip_code?: string | null
          phone?: string | null
          email?: string | null
          website?: string | null
          lat?: number
          lng?: number
          delivery_radius_km?: number
          estimated_delivery_minutes?: number
          minimum_order?: number
          delivery_fee?: number
          free_delivery_threshold?: number | null
          is_active?: boolean
          is_approved?: boolean
          updated_at?: string
        }
      }
      store_hours: {
        Row: {
          id: string
          store_id: string
          day_of_week: number
          opens_at: string
          closes_at: string
          is_closed: boolean
        }
        Insert: {
          id?: string
          store_id: string
          day_of_week: number
          opens_at: string
          closes_at: string
          is_closed?: boolean
        }
        Update: {
          opens_at?: string
          closes_at?: string
          is_closed?: boolean
        }
      }
      product_categories: {
        Row: {
          id: string
          store_id: string
          name: string
          slug: string
          display_order: number
          is_active: boolean
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          slug: string
          display_order?: number
          is_active?: boolean
        }
        Update: {
          name?: string
          slug?: string
          display_order?: number
          is_active?: boolean
        }
      }
      products: {
        Row: {
          id: string
          store_id: string
          category_id: string | null
          name: string
          description: string | null
          image_url: string
          price: number
          unit: string
          stock: number | null
          is_available: boolean
          is_featured: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          category_id?: string | null
          name: string
          description?: string | null
          image_url: string
          price: number
          unit?: string
          stock?: number | null
          is_available?: boolean
          is_featured?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          name?: string
          description?: string | null
          image_url?: string
          price?: number
          unit?: string
          stock?: number | null
          is_available?: boolean
          is_featured?: boolean
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          customer_id: string
          store_id: string
          status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled'
          delivery_type: 'delivery' | 'pickup'
          delivery_address: string | null
          delivery_lat: number | null
          delivery_lng: number | null
          subtotal: number
          delivery_fee: number
          total: number
          notes: string | null
          estimated_delivery_at: string | null
          delivered_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          store_id: string
          status?: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled'
          delivery_type: 'delivery' | 'pickup'
          delivery_address?: string | null
          delivery_lat?: number | null
          delivery_lng?: number | null
          subtotal: number
          delivery_fee?: number
          total: number
          notes?: string | null
          estimated_delivery_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled'
          delivery_address?: string | null
          estimated_delivery_at?: string | null
          delivered_at?: string | null
          notes?: string | null
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          product_name: string
          product_image_url: string
          unit: string
          quantity: number
          unit_price: number
          total_price: number
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          product_name: string
          product_image_url: string
          unit: string
          quantity: number
          unit_price: number
          total_price: number
        }
        Update: never
      }
      payments: {
        Row: {
          id: string
          order_id: string
          mp_payment_id: string | null
          mp_preference_id: string | null
          status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'refunded'
          payment_method: string | null
          amount: number
          currency: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          status?: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'refunded'
          payment_method?: string | null
          amount: number
          currency?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          mp_payment_id?: string | null
          status?: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'refunded'
          payment_method?: string | null
          updated_at?: string
        }
      }
      favorites: {
        Row: {
          id: string
          user_id: string
          store_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          store_id: string
          created_at?: string
        }
        Update: never
      }
      reviews: {
        Row: {
          id: string
          order_id: string
          customer_id: string
          store_id: string
          rating: number
          comment: string | null
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          customer_id: string
          store_id: string
          rating: number
          comment?: string | null
          created_at?: string
        }
        Update: never
      }
      delivery_zones: {
        Row: {
          id: string
          store_id: string
          name: string
          radius_km: number
          delivery_fee: number
          estimated_minutes: number
          is_active: boolean
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          radius_km: number
          delivery_fee?: number
          estimated_minutes?: number
          is_active?: boolean
        }
        Update: {
          name?: string
          radius_km?: number
          delivery_fee?: number
          estimated_minutes?: number
          is_active?: boolean
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_nearby_stores: {
        Args: {
          user_lat: number
          user_lng: number
          radius_km: number
        }
        Returns: Array<{
          id: string
          name: string
          slug: string
          logo_url: string | null
          cover_url: string | null
          description: string | null
          address: string
          city: string
          lat: number
          lng: number
          distance_km: number
          rating: number
          total_orders: number
          delivery_fee: number
          estimated_delivery_minutes: number
          minimum_order: number
          is_active: boolean
          is_approved: boolean
        }>
      }
    }
    Enums: {
      user_role: 'customer' | 'store_owner' | 'admin'
      order_status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled'
      payment_status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'refunded'
      delivery_type: 'delivery' | 'pickup'
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']

export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update']

// Convenience types
export type Profile = Tables<'profiles'>
export type Store = Tables<'stores'>
export type StoreHours = Tables<'store_hours'>
export type ProductCategory = Tables<'product_categories'>
export type Product = Tables<'products'>
export type Order = Tables<'orders'>
export type OrderItem = Tables<'order_items'>
export type Payment = Tables<'payments'>
export type Favorite = Tables<'favorites'>
export type Review = Tables<'reviews'>
export type DeliveryZone = Tables<'delivery_zones'>

export type OrderStatus = Database['public']['Enums']['order_status']
export type PaymentStatus = Database['public']['Enums']['payment_status']
export type UserRole = Database['public']['Enums']['user_role']
