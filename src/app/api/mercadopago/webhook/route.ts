import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { mercadopago } from '@/lib/mercadopago'
import { Payment } from 'mercadopago'
import crypto from 'crypto'

export async function POST(req: NextRequest) {
  try {
    const body = await req.text()
    const signature = req.headers.get('x-signature')
    const requestId = req.headers.get('x-request-id')

    // Verify signature
    if (process.env.MERCADOPAGO_WEBHOOK_SECRET && signature) {
      const [tsPart, v1Part] = signature.split(',')
      const ts = tsPart?.split('=')[1]
      const v1 = v1Part?.split('=')[1]
      const manifest = `id:${new URLSearchParams(body).get('data.id') ?? ''};request-id:${requestId};ts:${ts};`
      const hmac = crypto
        .createHmac('sha256', process.env.MERCADOPAGO_WEBHOOK_SECRET)
        .update(manifest)
        .digest('hex')

      if (hmac !== v1) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
      }
    }

    const payload = JSON.parse(body)

    if (payload.type !== 'payment') {
      return NextResponse.json({ ok: true })
    }

    const paymentId = payload.data?.id
    if (!paymentId) {
      return NextResponse.json({ ok: true })
    }

    const paymentClient = new Payment(mercadopago)
    const mpPayment = await paymentClient.get({ id: paymentId })

    const orderId = mpPayment.external_reference
    const mpStatus = mpPayment.status

    if (!orderId) {
      return NextResponse.json({ ok: true })
    }

    const supabase = await createAdminClient() as any

    const paymentStatus =
      mpStatus === 'approved'
        ? 'approved'
        : mpStatus === 'rejected'
        ? 'rejected'
        : mpStatus === 'cancelled'
        ? 'cancelled'
        : 'pending'

    await supabase
      .from('payments')
      .update({
        mp_payment_id: String(paymentId),
        status: paymentStatus,
        payment_method: mpPayment.payment_method_id ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId)

    if (mpStatus === 'approved') {
      await supabase
        .from('orders')
        .update({ status: 'confirmed', updated_at: new Date().toISOString() })
        .eq('id', orderId)
    } else if (mpStatus === 'rejected' || mpStatus === 'cancelled') {
      await supabase
        .from('orders')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', orderId)
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
