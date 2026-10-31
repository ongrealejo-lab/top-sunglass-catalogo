export const metadata = { title: "Pagamento cancelado — TOP Sunglass" };

export default function Cancelado() {
  return (
    <main style={{ maxWidth: 480, margin: "20vh auto", padding: 24, textAlign: "center", fontFamily: "Manrope, sans-serif" }}>
      <h1>Pagamento não concluído</h1>
      <p>Nada foi cobrado. Você pode tentar de novo ou pedir pelo WhatsApp.</p>
      <p><a href="/">Voltar ao catálogo</a></p>
    </main>
  );
}
