import Stripe from "stripe";

// A Stripe avisa aqui quando o pagamento é confirmado.
// Repassamos para o n8n, que manda o WhatsApp (cliente + vendedor) e salva o pedido.
export async function POST(request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const segredo = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !segredo) return new Response("não configurado", { status: 503 });

  const stripe = new Stripe(key);
  const corpo = await request.text();
  let evento;
  try {
    evento = stripe.webhooks.constructEvent(corpo, request.headers.get("stripe-signature"), segredo);
  } catch {
    return new Response("assinatura inválida", { status: 400 });
  }

  // Pix confirma depois: usar o evento de pagamento confirmado (cartão e Pix).
  const pago =
    evento.type === "checkout.session.async_payment_succeeded" ||
    (evento.type === "checkout.session.completed" && evento.data.object.payment_status === "paid");

  if (pago && process.env.N8N_WEBHOOK_URL) {
    const s = evento.data.object;
    await fetch(process.env.N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pedido: s.id,
        produto: s.metadata?.sku,
        total: s.amount_total / 100,
        nome: s.customer_details?.name,
        telefone: s.customer_details?.phone,
        email: s.customer_details?.email,
        endereco: s.collected_information?.shipping_details?.address ?? s.customer_details?.address,
      }),
    });
  }

  return new Response("ok");
}
