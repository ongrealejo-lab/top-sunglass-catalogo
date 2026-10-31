export const metadata = { title: "Pedido recebido — TOP Sunglass" };

export default function Obrigado() {
  return (
    <main style={{ maxWidth: 480, margin: "20vh auto", padding: 24, textAlign: "center", fontFamily: "Manrope, sans-serif" }}>
      <h1>Pagamento recebido</h1>
      <p>Obrigado pela compra! Você vai receber a confirmação do pedido pelo WhatsApp.</p>
      <p><a href="/">Voltar ao catálogo</a></p>
    </main>
  );
}
