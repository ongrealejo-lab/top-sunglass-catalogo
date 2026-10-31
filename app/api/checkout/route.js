import Stripe from "stripe";

// Preços ficam SÓ no servidor (o cliente nunca manda valor). Valores em centavos.
const PRODUTOS = {
  bambu: { nome: "TOP Bambu", centavos: 2990 },
  bauhaus: { nome: "TOP Bauhaus", centavos: 6990 },
};

export async function POST(request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return Response.json({ erro: "Pagamento online ainda não configurado." }, { status: 503 });
  }

  const { sku } = await request.json().catch(() => ({}));
  const produto = PRODUTOS[sku];
  if (!produto) return Response.json({ erro: "Produto inválido." }, { status: 400 });

  const stripe = new Stripe(key);
  const origem = new URL(request.url).origin;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card", "pix"],
    payment_method_options: { card: { installments: { enabled: true } } },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "brl",
          unit_amount: produto.centavos,
          product_data: { name: produto.nome },
        },
      },
    ],
    phone_number_collection: { enabled: true },
    shipping_address_collection: { allowed_countries: ["BR"] },
    metadata: { sku },
    success_url: `${origem}/obrigado`,
    cancel_url: `${origem}/cancelado`,
  });

  return Response.json({ url: session.url });
}
