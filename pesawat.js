/* Pesawat kertas: mengikuti arah scroll, lalu terbang bebas saat scroll berhenti. */
(() => {
  // Hanya di layar laptop/desktop, dan tidak muncul bila pengguna mematikan animasi.
  const layarLebar = matchMedia("(min-width: 801px)");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const pesawat = document.createElement("div");
  pesawat.id = "pesawat";
  pesawat.setAttribute("aria-hidden", "true");
  pesawat.style.cssText = "position:fixed;left:0;top:0;width:64px;height:48px;z-index:9;pointer-events:none;" +
    "filter:drop-shadow(0 8px 6px rgba(23,24,28,.18));will-change:transform";
  pesawat.innerHTML = '<svg viewBox="0 0 64 48" width="64" height="48" stroke="#5b43d6" stroke-width="1.5" stroke-linejoin="round">' +
    '<path d="M62 24 3 4l15 20z" fill="#fff"/><path d="M62 24H18L6 43z" fill="#ddd8f8"/>' +
    '<path d="m18 24 3 13 9-13z" fill="#b4a9ee"/></svg>';
  document.body.append(pesawat);

  let x = innerWidth * .8, y = innerHeight * .3, arah = Math.PI;
  let scrollLama = scrollY, arahScroll = 1, waktuScroll = -1000, sebelum = 0;
  let tujuan = titikAcak();

  function titikAcak() {
    return { x: 60 + Math.random() * (innerWidth - 120), y: 110 + Math.random() * (innerHeight - 170) };
  }

  // Putar halus lewat sudut terpendek.
  function belok(target, maks) {
    const beda = Math.atan2(Math.sin(target - arah), Math.cos(target - arah));
    arah += Math.max(-maks, Math.min(maks, beda));
  }

  addEventListener("scroll", () => {
    if (scrollY === scrollLama) return;
    arahScroll = scrollY > scrollLama ? 1 : -1;
    scrollLama = scrollY;
    waktuScroll = performance.now();
  }, { passive: true });

  function terbang(kini) {
    const dt = Math.min((kini - sebelum) / 1000, .05);
    sebelum = kini;
    pesawat.hidden = !layarLebar.matches;

    if (kini - waktuScroll < 250) {
      // Sedang scroll: meluncur ke bawah atau ke atas sambil berkelok.
      const tx = innerWidth * (.5 + .38 * Math.sin(scrollY / 320));
      const ty = innerHeight * (arahScroll > 0 ? .8 : .22);
      const k = 1 - Math.exp(-4 * dt);
      const dx = (tx - x) * k;
      x += dx;
      y += (ty - y) * k;
      // Hidung mengarah ke bawah/atas, sedikit miring mengikuti kelokan.
      belok(Math.atan2(arahScroll, .6 * Math.cos(scrollY / 320)), 9 * dt);
      tujuan = titikAcak();
    } else {
      // Berhenti scroll: terbang bebas di area layar yang terlihat.
      if (Math.hypot(tujuan.x - x, tujuan.y - y) < 90) tujuan = titikAcak();
      belok(Math.atan2(tujuan.y - y, tujuan.x - x), 2 * dt);
      x += Math.cos(arah) * 150 * dt;
      y += Math.sin(arah) * 150 * dt;
    }

    x = Math.max(32, Math.min(innerWidth - 32, x));
    y = Math.max(32, Math.min(innerHeight - 32, y));
    const balik = Math.cos(arah) < 0 ? -1 : 1; // agar tidak terlihat terbalik saat ke kiri
    pesawat.style.transform = `translate(${x - 32}px, ${y - 24}px) rotate(${arah}rad) scaleY(${balik})`;
    requestAnimationFrame(terbang);
  }
  requestAnimationFrame(kini => { sebelum = kini; terbang(kini); });
})();
