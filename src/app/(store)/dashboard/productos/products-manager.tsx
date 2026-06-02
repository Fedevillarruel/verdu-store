'use client'

import { useState } from 'react'
import { Product, ProductCategory } from '@/types/database'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { productSchema, ProductFormData } from '@/lib/validations'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Plus, Search, Pencil, Trash2, Loader2, Package } from 'lucide-react'
import Image from 'next/image'
import { formatCurrency } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface ProductsManagerProps {
  storeId: string
  storeName: string
  products: (Product & { product_categories: ProductCategory | null })[]
  categories: ProductCategory[]
}

export function ProductsManager({
  storeId,
  storeName,
  products: initialProducts,
  categories,
}: ProductsManagerProps) {
  const [products, setProducts] = useState(initialProducts)
  const [search, setSearch] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [imagePreview, setImagePreview] = useState<string>('')

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      is_available: true,
      is_featured: false,
      unit: 'kg',
    },
  })

  const openCreate = () => {
    setEditingProduct(null)
    setImagePreview('')
    reset({ is_available: true, is_featured: false, unit: 'kg', image_url: '' })
    setIsDialogOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditingProduct(product)
    setImagePreview(product.image_url)
    reset({
      name: product.name,
      description: product.description ?? '',
      image_url: product.image_url,
      price: product.price,
      unit: product.unit,
      category_id: product.category_id ?? undefined,
      stock: product.stock ?? undefined,
      is_available: product.is_available,
      is_featured: product.is_featured,
    })
    setIsDialogOpen(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('La imagen no puede superar 5MB')
      return
    }

    setIsUploading(true)
    try {
      const supabase = createClient() as any
      const ext = file.name.split('.').pop()
      const fileName = `${storeId}/${Date.now()}.${ext}`

      const { error } = await supabase.storage
        .from('products')
        .upload(fileName, file, { upsert: true })

      if (error) throw error

      const { data: publicUrl } = supabase.storage
        .from('products')
        .getPublicUrl(fileName)

      setValue('image_url', publicUrl.publicUrl)
      setImagePreview(publicUrl.publicUrl)
      toast.success('Imagen subida')
    } catch {
      toast.error('Error al subir la imagen')
    } finally {
      setIsUploading(false)
    }
  }

  const onSubmit = async (data: ProductFormData) => {
    const supabase = createClient() as any

    if (editingProduct) {
      const { error } = await supabase
        .from('products')
        .update({
          ...data,
          category_id: data.category_id ?? null,
          description: data.description ?? null,
          stock: data.stock ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingProduct.id)

      if (error) {
        toast.error('Error al actualizar el producto')
        return
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id ? { ...p, ...data } : p
        )
      )
      toast.success('Producto actualizado')
    } else {
      const { data: newProduct, error } = await supabase
        .from('products')
        .insert({
          ...data,
          store_id: storeId,
          category_id: data.category_id ?? null,
          description: data.description ?? null,
          stock: data.stock ?? null,
        })
        .select()
        .single()

      if (error) {
        toast.error('Error al crear el producto')
        return
      }

      setProducts((prev) => [newProduct as any, ...prev])
      toast.success('Producto creado')
    }

    setIsDialogOpen(false)
  }

  const handleDelete = async (productId: string) => {
    if (!confirm('¿Seguro que querés eliminar este producto?')) return

    const supabase = createClient() as any
    const { error } = await supabase.from('products').delete().eq('id', productId)

    if (error) {
      toast.error('Error al eliminar')
      return
    }

    setProducts((prev) => prev.filter((p) => p.id !== productId))
    toast.success('Producto eliminado')
  }

  const handleToggleAvailable = async (product: Product) => {
    const supabase = createClient() as any
    await supabase
      .from('products')
      .update({ is_available: !product.is_available })
      .eq('id', product.id)

    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, is_available: !p.is_available } : p
      )
    )
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Productos</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {products.length} productos en total
          </p>
        </div>
        <Button onClick={openCreate} className="rounded-full gap-2">
          <Plus className="w-4 h-4" />
          Nuevo producto
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar productos…"
          className="pl-9 rounded-xl"
        />
      </div>

      {/* Products grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="font-medium">No hay productos</p>
          <p className="text-muted-foreground text-sm mt-1">
            {search ? 'Sin resultados para tu búsqueda' : 'Creá tu primer producto'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <Card key={product.id} className="rounded-2xl border overflow-hidden">
              <div className="relative aspect-video bg-muted">
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 300px"
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    onClick={() => openEdit(product)}
                    className="w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-red-500/80 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <CardContent className="p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-sm line-clamp-1">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.unit}</p>
                  </div>
                  <span className="text-sm font-bold text-primary shrink-0">
                    {formatCurrency(product.price)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <Switch
                    checked={product.is_available}
                    onCheckedChange={() => handleToggleAvailable(product)}
                    className="scale-75"
                  />
                  <span className={cn('text-xs', product.is_available ? 'text-green-600' : 'text-muted-foreground')}>
                    {product.is_available ? 'Disponible' : 'No disponible'}
                  </span>
                  {product.is_featured && (
                    <Badge className="text-[10px] bg-primary/10 text-primary border-0 rounded-full">
                      Destacado
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="rounded-2xl max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Editar producto' : 'Nuevo producto'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            {/* Image upload */}
            <div className="space-y-2">
              <Label>Imagen *</Label>
              <div
                className={cn(
                  'relative h-40 rounded-xl border-2 border-dashed overflow-hidden',
                  imagePreview ? 'border-border' : 'border-border/50 bg-muted/50'
                )}
              >
                {imagePreview ? (
                  <Image src={imagePreview} alt="Preview" fill className="object-cover" sizes="400px" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground">
                    <Package className="w-8 h-8" />
                    <p className="text-sm">Subir imagen</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={isUploading}
                />
                {isUploading && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  </div>
                )}
              </div>
              {errors.image_url && (
                <p className="text-xs text-destructive">{errors.image_url.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label>Nombre *</Label>
                <Input {...register('name')} className="rounded-xl" />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label>Precio (ARS) *</Label>
                <Input
                  {...register('price', { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  min="0"
                  className="rounded-xl"
                />
                {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label>Unidad *</Label>
                <Controller
                  name="unit"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['kg', 'unidad', '500g', '250g', 'docena', 'bolsa', 'atado'].map((u) => (
                          <SelectItem key={u} value={u}>{u}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {categories.length > 0 && (
                <div className="col-span-2 space-y-1.5">
                  <Label>Categoría</Label>
                  <Controller
                    name="category_id"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value ?? ''} onValueChange={field.onChange}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Sin categoría" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Sin categoría</SelectItem>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              )}

              <div className="col-span-2 space-y-1.5">
                <Label>Descripción (opcional)</Label>
                <Textarea
                  {...register('description')}
                  rows={2}
                  className="rounded-xl resize-none"
                />
              </div>

              <div className="flex items-center justify-between col-span-2 py-2">
                <div>
                  <p className="text-sm font-medium">Disponible</p>
                  <p className="text-xs text-muted-foreground">Mostrar en la tienda</p>
                </div>
                <Controller
                  name="is_available"
                  control={control}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>

              <div className="flex items-center justify-between col-span-2 py-2 border-t">
                <div>
                  <p className="text-sm font-medium">Destacado</p>
                  <p className="text-xs text-muted-foreground">Aparece primero</p>
                </div>
                <Controller
                  name="is_featured"
                  control={control}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="w-full rounded-full h-11"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : editingProduct ? (
                'Guardar cambios'
              ) : (
                'Crear producto'
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
