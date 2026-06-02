import { NextRequest, NextResponse } from 'next/server'
import { createPreference } from '@/lib/mercadopago'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient() as any
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { orderId, storeId, storeName, items, payer, totalAmount } = body

    if (!orderId || !items?.length || !payer?.email) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    // Verify the order belongs to the user
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, customer_id, total')
      .eq('id', orderId)
      .eq('customer_id', user.id)
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const preference = await createPreference({
      orderId,
      storeId,
      storeName,
      items,
      payer,
      totalAmount,
    })

    // Save preference ID
    await supabase.from('payments').insert({
      order_id: orderId,
      mp_preference_id: preference.id,
      status: 'pending',
      amount: order.total,
      currency: 'ARS',
    })

    return NextResponse.json({
      id: preference.id,
      init_point: preference.init_point,
    })
  } catch (error) {
    console.error('MP preference error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
