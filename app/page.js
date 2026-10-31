"use client";

import { useEffect } from "react";
import { catalogStyle, catalogHtml } from "./catalog-content";

export default function Home() {
  // ── HERO BANNER ROTATIVO ──────────────────────────────
  useEffect(() => {
    const banner = document.getElementById("heroBanner");
    if (!banner) return;

    const slides = Array.from(banner.querySelectorAll(".hero-banner-slide"));
    const dots   = Array.from(banner.querySelectorAll(".hero-banner-dot"));
    const prev   = document.getElementById("bannerPrev");
    const next   = document.getElementById("bannerNext");
    let current  = 0;
    let timer;

    const overlay = banner.querySelector(".hero-banner-overlay");

    function goTo(idx) {
      slides[current].classList.remove("is-active");
      dots[current].classList.remove("is-active");
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add("is-active");
      dots[current].classList.add("is-active");
      if (overlay) {
        overlay.style.opacity = slides[current].hasAttribute("data-no-overlay") ? "0" : "1";
        overlay.style.pointerEvents = slides[current].hasAttribute("data-no-overlay") ? "none" : "";
      }
    }

    // set initial state
    if (overlay && slides[0]?.hasAttribute("data-no-overlay")) {
      overlay.style.opacity = "0";
      overlay.style.pointerEvents = "none";
    }

    function startAuto() {
      timer = setInterval(() => goTo(current + 1), 4000);
    }

    function resetAuto() {
      clearInterval(timer);
      startAuto();
    }

    prev?.addEventListener("click", () => { goTo(current - 1); resetAuto(); });
    next?.addEventListener("click", () => { goTo(current + 1); resetAuto(); });
    dots.forEach((dot, i) => dot.addEventListener("click", () => { goTo(i); resetAuto(); }));

    // swipe support
    let touchStartX = 0;
    banner.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    banner.addEventListener("touchend", (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) { goTo(current + (diff > 0 ? 1 : -1)); resetAuto(); }
    });

    startAuto();
    return () => clearInterval(timer);
  }, []);

  // ── LIGHTBOX ──────────────────────────────────────────
  useEffect(() => {
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const closeBtn = document.getElementById("lightboxClose");
    if (!lightbox || !lightboxImg || !lightboxCaption || !closeBtn) return;

    let lastTrigger = null;

    function openLightbox(trigger) {
      const img = trigger.querySelector("img");
      if (!img) return;
      lastTrigger = trigger;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = trigger.getAttribute("data-name") || "";
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      lightboxImg.src = "";
      if (lastTrigger) lastTrigger.focus();
    }

    function onKeydown(e) {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
        closeLightbox();
      }
    }

    function onLightboxClick(e) {
      if (e.target === lightbox) closeLightbox();
    }

    const triggers = Array.from(document.querySelectorAll(".zoom-trigger"));
    triggers.forEach((btn) => btn.addEventListener("click", () => openLightbox(btn)));
    closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", onLightboxClick);
    document.addEventListener("keydown", onKeydown);

    return () => {
      triggers.forEach((btn) => btn.removeEventListener("click", () => openLightbox(btn)));
      closeBtn.removeEventListener("click", closeLightbox);
      lightbox.removeEventListener("click", onLightboxClick);
      document.removeEventListener("keydown", onKeydown);
    };
  }, []);

  // ── CHECKOUT (EXEMPLO) ────────────────────────────────
  useEffect(() => {
    async function onClick(e) {
      const btn = e.target.closest("[data-checkout]");
      if (!btn) return;
      btn.disabled = true;
      const texto = btn.textContent;
      btn.textContent = "Abrindo pagamento...";
      try {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sku: btn.dataset.checkout }),
        });
        const data = await res.json();
        if (!res.ok || !data.url) throw new Error(data.erro || "erro");
        window.location.href = data.url;
      } catch (err) {
        alert("Não foi possível abrir o pagamento agora. Peça pelo WhatsApp, por favor.");
        btn.disabled = false;
        btn.textContent = texto;
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: catalogStyle }} />
      <div dangerouslySetInnerHTML={{ __html: catalogHtml }} />
    </>
  );
}
