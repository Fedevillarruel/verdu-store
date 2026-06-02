import MercadoPago from 'mercadopago'

const client = new MercadoPago({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! })

export { client as mercadopago }

export interface CreatePreferenceParams {
  orderId: string
  storeId: string
  storeName: string
  items: Array<{
    id: string
    title: string
    quantity: number
    unit_price: number
    currency_id: string
  }>
  payer: {
    name: string
    email: string
  }
  totalAmount: number
}

export async function createPreference(params: CreatePreferenceParams) {
  const { Preference } = await import('mercadopago')
  const preference = new Preference(client)

  const result = await preference.create({
    body: {
      external_reference: params.orderId,
      items: params.items,
      payer: {
        name: params.payer.name,
        email: params.payer.email,
      },
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success`,
        failure: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/failure`,
        pending: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/pending`,
      },
      auto_return: 'approved',
      notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/mercadopago/webhook`,
      statement_descriptor: 'VERDU STORE',
      expires: true,
      expiration_date_to: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    },
  })

  return result
}
