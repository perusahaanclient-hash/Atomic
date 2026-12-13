/* Model manusia 3D untuk ruang coba Lini Busana.
   Badan, wajah, rambut, dan busana dibentuk dari "cincin" penampang: [tinggi, lebar, depan, belakang, x, z].
   Tinggi tubuh sekitar 3,4 satuan (7,5 kali tinggi kepala, seperti proporsi orang dewasa). */
(() => {
  let serat; // tekstur butiran kain, dibuat sekali

  window.buatKarakter = function (THREE, { model, kulit, longgar, pakai }) {
    const grup = new THREE.Group();
    const wanita = model === "p";
    const PI = Math.PI;
    const titik = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const g = (d, s) => Math.exp(-(d * d) / (2 * s * s));
    const batas = v => Math.max(0, Math.min(1, v));

    if (!serat) {
      const kanvas = document.createElement("canvas");
      kanvas.width = kanvas.height = 128;
      const k = kanvas.getContext("2d"), data = k.createImageData(128, 128);
      for (let i = 0; i < data.data.length; i += 4) {
        data.data[i] = data.data[i + 1] = data.data[i + 2] = 110 + Math.random() * 90;
        data.data[i + 3] = 255;
      }
      k.putImageData(data, 0, 0);
      serat = new THREE.CanvasTexture(kanvas);
      serat.wrapS = serat.wrapT = THREE.RepeatWrapping;
      serat.repeat.set(14, 9);
    }

    const bahan = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...extra });
    const kain = (color, extra) => bahan(color, { roughness: .92, side: THREE.DoubleSide, bumpMap: serat, bumpScale: .6, ...extra });

    function pasang(geo, mat) {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      grup.add(m);
      return m;
    }

    /* ----- Alat bentuk ----- */
    // Nilai cincin pada ketinggian tertentu. Cincin selalu urut dari bawah ke atas.
    function di(cincin, y) {
      let i = 1;
      while (i < cincin.length - 1 && y > cincin[i][0]) i++;
      const a = cincin[i - 1], b = cincin[i], t = batas((y - a[0]) / (b[0] - a[0]));
      return [y, ...[1, 2, 3, 4, 5].map(k => (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * t)];
    }
    // Haluskan cincin (Catmull-Rom) supaya lekuk badan tidak patah-patah.
    function halus(cincin, bagi = 6) {
      const hasil = [];
      for (let i = 0; i < cincin.length - 1; i++) {
        const p = [cincin[Math.max(0, i - 1)], cincin[i], cincin[i + 1], cincin[Math.min(cincin.length - 1, i + 2)]];
        for (let s = 0; s < bagi; s++) {
          const t = s / bagi;
          hasil.push([0, 1, 2, 3, 4, 5].map(k => {
            const [a, b, c, d] = p.map(q => q[k] || 0);
            const v = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
            return k >= 1 && k <= 3 ? Math.max(0, v) : v;
          }));
        }
      }
      hasil.push([0, 1, 2, 3, 4, 5].map(k => cincin[cincin.length - 1][k] || 0));
      return hasil;
    }
    // Permukaan dari tumpukan cincin. Sudut 0 = depan.
    function bentuk(cincin, mat, { seg = 72, dari = 0, panjang = PI * 2, kotak = 1, ubah, warna, bagi = 6 } = {}) {
      const rapat = halus(cincin, bagi), pos = [], uv = [], col = [], idx = [];
      const lentur = v => Math.sign(v) * Math.pow(Math.abs(v), kotak);
      for (const [y, rx, f, b, cx, cz] of rapat) {
        for (let j = 0; j <= seg; j++) {
          const a = dari + panjang * j / seg, s = Math.sin(a), c = Math.cos(a);
          const m = ubah ? ubah(a, y) : 1;
          const p = [cx + lentur(s) * rx * m, y, cz + lentur(c) * (c > 0 ? f : b) * m];
          const w = warna ? warna(p, a) : null; // warna boleh menggeser titik p (pahatan wajah)
          pos.push(...p);
          uv.push(j / seg, y);
          if (w) col.push(w.r, w.g, w.b);
        }
      }
      for (let i = 0; i < rapat.length - 1; i++) {
        for (let j = 0; j < seg; j++) {
          const a = i * (seg + 1) + j, c = a + seg + 1;
          idx.push(a, a + 1, c, a + 1, c + 1, c);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      if (col.length) geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      // Satukan arah cahaya di garis sambungan supaya tidak ada garis di bagian depan.
      if (panjang >= PI * 2 - .001) {
        const n = geo.attributes.normal;
        for (let i = 0; i < rapat.length; i++) {
          const a = i * (seg + 1), b = a + seg;
          const v = titik(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
          n.setXYZ(a, v.x, v.y, v.z);
          n.setXYZ(b, v.x, v.y, v.z);
        }
      }
      return pasang(geo, mat);
    }
    const garis = (daftar, r, mat) =>
      pasang(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(daftar), 40, r, 8), mat);
    function bola(r, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
      const m = pasang(new THREE.SphereGeometry(r, 24, 16), mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      return m;
    }
    const tebalkan = (cincin, t) => cincin.map(([y, rx, f, b, cx = 0, cz = 0]) => [y, rx + t, f + t, b + t, cx, cz]);
    const irisan = (cincin, bawah, atas) =>
      [di(cincin, bawah), ...cincin.filter(c => c[0] > bawah + .02 && c[0] < atas - .02), di(cincin, atas)];

    /* ----- Ukuran badan ----- */
    const BADAN = wanita
      ? [[1.58, .09, .06, .07], [1.62, .268, .134, .17], [1.75, .285, .146, .198], [1.9, .262, .14, .165], [2.08, .205, .122, .122],
        [2.24, .222, .14, .128], [2.37, .248, .192, .14], [2.48, .262, .155, .142], [2.57, .308, .12, .128], [2.64, .25, .092, .11],
        [2.69, .135, .08, .092], [2.74, .07, .065, .075]]
      : [[1.58, .09, .06, .07], [1.62, .29, .14, .172], [1.75, .298, .152, .184], [1.9, .26, .14, .148], [2.08, .248, .138, .138],
        [2.24, .28, .158, .152], [2.37, .315, .18, .168], [2.48, .345, .172, .17], [2.57, .365, .14, .158], [2.65, .3, .112, .135],
        [2.71, .175, .098, .112], [2.77, .095, .085, .095]];
    const gemuk = wanita ? 1 : 1.2;
    const bahuX = wanita ? .305 : .39;
    const LENGAN = s => [[1.6, .118, .033], [1.78, .1, .047], [1.95, .082, .06], [2.06, .07, .054], [2.3, .048, .067],
      [2.45, .022, .07], [2.54, -.002, .072], [2.61, -.03, .052], [2.645, -.06, .012]]
      .map(([y, x, r]) => [y, r * gemuk, r * gemuk, r * gemuk, s * (bahuX + x), y < 1.7 ? .015 : 0]);
    const kakiX = wanita ? 1 : 1.07;
    const KAKI = s => [[.1, .05, .055, .055, .128], [.2, .044, .048, .048, .128], [.45, .065, .062, .07, .13], [.7, .088, .074, .112, .132],
      [.86, .078, .08, .08, .13], [.98, .083, .092, .08, .13], [1.12, .093, .094, .094, .132], [1.4, .122, .116, .128, .137],
      [1.65, .128, .118, .154, .14], [1.76, .085, .075, .11, .13]]
      .map(([y, rx, f, b, x]) => [y, rx * kakiX, f * kakiX, b * kakiX, s * x * kakiX]);
    const KEPALA = [[2.892, .012, .1, 0, 0, .02], [2.905, .062, .128, .025, 0, .012], [2.935, .098, .146, .06, 0, .006],
      [2.985, .132, .156, .11], [3.05, .155, .16, .162], [3.11, .161, .158, .182], [3.18, .163, .163, .19],
      [3.25, .152, .152, .184], [3.31, .121, .118, .153], [3.348, .075, .07, .098], [3.366, 0, 0, 0]];
    if (!wanita) for (const c of KEPALA.slice(1, 5)) c[1] *= 1.09; // rahang pria lebih tegas

    /* ----- Kulit ----- */
    const kulitMat = bahan(kulit, { roughness: .58 });
    bentuk(BADAN, kulitMat, { kotak: .9 });
    for (const s of [-1, 1]) {
      bentuk(LENGAN(s), kulitMat, { seg: 36 });
      bentuk(KAKI(s), kulitMat, { seg: 40 });
    }
    const leher = wanita ? 1 : 1.24;
    bentuk([[2.62, .1, .09, .095, 0, -.012], [2.72, .07, .07, .072, 0, -.012], [2.86, .065, .066, .07, 0, -.01], [2.99, .074, .07, .08, 0, -.02]]
      .map(([y, rx, f, b, x, z]) => [y, rx * leher, f * leher, b * leher, x, z]), kulitMat, { seg: 40 });

    /* ----- Tangan dengan jari ----- */
    for (const s of [-1, 1]) {
      const x = s * (bahuX + .122), u = wanita ? 1 : 1.18;
      bentuk([[1.47, .012, .03, .03], [1.5, .022, .048, .044], [1.56, .024, .042, .04], [1.62, .03, .033, .033]]
        .map(([y, rx, f, b]) => [y, rx * u, f * u, b * u, x, .015]), kulitMat, { seg: 24 });
      [-.033, -.011, .012, .034].forEach((z, i) => {
        const panjang = [.07, .092, .1, .082][i];
        const jari = pasang(new THREE.CapsuleGeometry(.0115 * u, panjang, 4, 10), kulitMat);
        jari.position.set(x - s * .004, 1.485 - panjang / 2, .015 + z * u);
        jari.rotation.z = -s * .08;
      });
      const jempol = pasang(new THREE.CapsuleGeometry(.014 * u, .065, 4, 10), kulitMat);
      jempol.position.set(x - s * .012, 1.515, .015 + .056 * u);
      jempol.rotation.x = -.5;
    }

    /* ----- Kepala: hidung, rongga mata, dan bibir dipahat langsung di permukaan ----- */
    const hidung = [[3.012, 0], [3.03, .03], [3.048, .043], [3.085, .022], [3.13, .007], [3.16, 0]];
    const pahat = (x, y) => {
      const ax = Math.abs(x);
      let z = -.02 * g(ax - .058, .023) * g(y - 3.113, .019)
        + .006 * g(x, .03) * g(y - 2.978, .013) - .006 * g(x, .032) * g(y - 2.976 - 1.6 * x * x, .0028)
        + .008 * g(x, .032) * g(y - 2.924, .017)
        + .005 * g(ax - .055, .035) * g(y - 3.143, .011)
        + .006 * g(ax - .095, .03) * g(y - 3.062, .025);
      if (y > 3.012 && y < 3.16) {
        const i = hidung.findIndex(h => h[0] >= y), [y0, a] = hidung[i - 1], [y1, b] = hidung[i];
        z += (a + (b - a) * (y - y0) / (y1 - y0)) * g(x, y < 3.06 ? .019 : .013);
      }
      return z;
    };
    const depan = (x, y) => {
      const [, rx, f, , , cz] = di(KEPALA, y);
      return cz + f * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) + pahat(x, y);
    };
    const warnaKulit = new THREE.Color(kulit);
    const bibir = warnaKulit.clone().lerp(new THREE.Color(wanita ? "#b23a4c" : "#9c4f4a"), wanita ? .68 : .38);
    const rona = new THREE.Color("#d9636b"), teduh = new THREE.Color("#3b1f1a"), cukur = new THREE.Color("#4f4a48");
    bentuk(KEPALA, bahan("#ffffff", { vertexColors: true, roughness: .55 }), {
      seg: 144, bagi: 14,
      warna: (p, a) => {
        const [x, y] = p, muka = Math.cos(a) > 0, c = warnaKulit.clone();
        if (!muka) return c;
        const ax = Math.abs(x);
        p[2] += pahat(x, y) * Math.min(1, Math.cos(a) * 1.6);
        const dalamBibir = (x / .05) ** 2 + ((y - 2.977 - 1.6 * x * x) / (y > 2.977 ? .0135 : .017)) ** 2;
        c.lerp(bibir, batas((1.25 - dalamBibir) * 2.2));
        c.lerp(teduh, .75 * g(y - 2.977 - 1.6 * x * x, .0022) * batas((.047 - ax) * 90));
        c.lerp(teduh, .7 * g(ax - .016, .006) * g(y - 3.027, .0045));
        c.lerp(teduh, .12 * g(ax - .058, .026) * g(y - 3.124, .012));
        c.lerp(rona, (wanita ? .2 : .08) * g(ax - .092, .028) * g(y - 3.045, .022));
        if (!wanita && y < 3.02) c.lerp(cukur, .14 * batas((3.02 - y) * 25) * (1 - batas((1.25 - dalamBibir) * 2)));
        return c;
      }
    });

    const rambutWarna = "#2b1a12";
    const putih = bahan("#efe9e4", { roughness: .25 }), iris = bahan("#4a2a17", { roughness: .15 }),
      pupil = bahan("#0d0806", { roughness: .1 }), bulu = bahan(rambutWarna, { roughness: .8 });
    for (const s of [-1, 1]) {
      const x = s * .058, y = 3.112, z = depan(x, y) - .002;
      bola(.022, putih, x, y, z, 1.18, .6, .42);
      bola(.0108, iris, x, y, z + .0075, 1, 1, .38);
      bola(.005, pupil, x, y, z + .0108, 1, 1, .38);
      bola(.0024, bahan("#ffffff", { emissive: "#ffffff" }), x - .004, y + .004, z + .0125);
      const kelopak = (dy, lengkung) => [-1, -.5, 0, .5, 1].map(t => {
        const px = x + t * .028, py = y + dy + lengkung * (1 - t * t);
        return titik(px, py, depan(px, py) + .004 + .006 * (1 - t * t));
      });
      garis(kelopak(.001, .0125), wanita ? .0036 : .0027, bulu);
      garis(kelopak(-.002, -.0095), .0022, kulitMat.clone());
      garis(kelopak(.008, .016), .0034, kulitMat.clone());
      garis([.022, .046, .072, .096].map((ax, i) => {
        const py = [3.14, 3.15, 3.154, 3.143][i] - (wanita ? 0 : .004);
        return titik(s * ax, py, depan(s * ax, py) + .001);
      }), wanita ? .0046 : .0064, bulu.clone());
      // Telinga
      const telinga = di(KEPALA, 3.085)[1];
      bola(.042, kulitMat.clone(), s * telinga, 3.085, -.012, .34, 1.2, .72);
      bola(.022, bahan(warnaKulit.clone().lerp(teduh, .22)), s * (telinga + .011), 3.083, -.008, .25, 1.2, .72);
    }

    /* ----- Rambut ----- */
    const helai = new THREE.Color(rambutWarna);
    const rambutMat = bahan("#ffffff", { vertexColors: true, roughness: .48, side: THREE.DoubleSide });
    const corak = (p, a) => helai.clone().multiplyScalar(1 + .45 * Math.sin(a * 58 + p[1] * 9) * Math.sin(a * 23 - p[1] * 31) + .15);
    // Garis rambut: tinggi terendah rambut untuk tiap sudut (0 = dahi, PI = tengkuk).
    const GARIS = wanita
      ? [[0, 3.272], [.55, 3.25], [1.05, 3.17], [1.55, 3.03], [2.2, 2.96], [PI, 2.95]]
      : [[0, 3.268], [.65, 3.262], [1.1, 3.19], [1.35, 3.11], [1.75, 3.15], [2.3, 3.02], [PI, 2.99]];
    {
      const seg = 144, baris = 26, pos = [], col = [], uv = [], idx = [];
      for (let i = 0; i <= baris; i++) {
        for (let j = 0; j <= seg; j++) {
          const a = -PI + PI * 2 * j / seg, t = Math.abs(a), k = GARIS.findIndex((q, n) => n && q[0] >= t);
          const [a0, h0] = GARIS[k - 1], [a1, h1] = GARIS[k];
          let bawah = h0 + (h1 - h0) * (t - a0) / (a1 - a0);
          if (wanita && a > 0 && t < 1.2) bawah -= .03 * Math.sin(t / 1.2 * PI); // poni menyamping
          const y = bawah + (3.392 - bawah) * i / baris, muncul = batas((y - bawah) / .05);
          const [, rx, f, b, , cz] = di(KEPALA, Math.min(y, 3.362));
          const tutup = y > 3.362 ? Math.max(0, 1 - (y - 3.362) / .03) : 1;
          const atas = (wanita ? .012 : .03) * g(y - 3.32, .045);
          const besar = 1.004 + .07 * muncul, ekstra = (.012 + atas) * muncul;
          const s = Math.sin(a), c = Math.cos(a);
          const p = [s * (Math.max(rx, .055 * tutup) * besar + ekstra) * tutup, y,
            cz + c * (Math.max(c > 0 ? f : b, .06 * tutup) * besar + ekstra) * tutup];
          if (c > 0) p[2] += pahat(p[0], y) * muncul * .3;
          const w = corak(p, a);
          pos.push(...p);
          col.push(w.r, w.g, w.b);
          uv.push(j / seg, i / baris);
        }
      }
      for (let i = 0; i < baris; i++) for (let j = 0; j < seg; j++) {
        const a = i * (seg + 1) + j, c = a + seg + 1;
        idx.push(a, a + 1, c, a + 1, c + 1, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      pasang(geo, rambutMat);
    }
    if (wanita) {
      bentuk([[2.34, .115, .03, .19, 0, -.035], [2.46, .18, .06, .21, 0, -.025], [2.62, .212, .08, .215, 0, -.012],
        [2.78, .186, .08, .2], [2.92, .18, .09, .208], [3.06, .186, .1, .215], [3.18, .176, .1, .2]], rambutMat.clone(), {
        seg: 120, dari: 1.42, panjang: PI * 2 - 2.84, warna: corak,
        ubah: (a, y) => 1 + .035 * Math.sin(a * 19 + y * 7) * batas((3.1 - y) * 3)
      });
    }

    /* ----- Bawahan ----- */
    const P = pakai;
    const lipat = (pusat, lebar, jumlah, kuat) => (a, y) => 1 + kuat * Math.sin(y * jumlah + a * 3) * g(y - pusat, lebar);
    const bawahRok = (hem, atas, lebarHem, lebarTengah, tebal) => [[hem, lebarHem, lebarHem * .82, lebarHem * .86],
      [(hem + 1.75) / 2, lebarTengah, lebarTengah * .76, lebarTengah * .84],
      ...tebalkan(irisan(BADAN, 1.75, atas), tebal)];
    if (P.bawahan) {
      const { id, hex } = P.bawahan, t = .012 + longgar;
      const mat = kain(hex, id === "jeans" ? { bumpScale: 1.6, roughness: .85 } : {});
      if (id === "rok") {
        bentuk(bawahRok(1.02, 2.07, .4 + longgar, .355 + longgar, .018 + longgar), mat,
          { seg: 224, ubah: (a, y) => 1 + .055 * Math.sin(a * 30) * batas((1.95 - y) * 1.3) });
        bentuk(tebalkan(irisan(BADAN, 2.02, 2.08), .026 + longgar), mat.clone(), { kotak: .9 });
      } else {
        bentuk([[1.54, .09, .08, .1], [1.58, .16, .115, .14], ...tebalkan(irisan(BADAN, 1.62, 2.02), t)], mat, { kotak: .9 });
        const ujung = id === "pendek" ? 1.16 : .16;
        for (const s of [-1, 1]) {
          const minimal = id === "chino" ? .076 : id === "pendek" ? .112 : .056;
          const celana = tebalkan(irisan(KAKI(s), ujung, 1.8), t)
            .map(([y, rx, f, b, cx, cz]) => y < 1.3 ? [y, Math.max(rx, minimal), Math.max(f, minimal), Math.max(b, minimal), cx, cz] : [y, rx, f, b, cx, cz]);
          bentuk(celana, mat.clone(), { seg: 48, ubah: id === "pendek" ? undefined : lipat(.3, .09, 80, .05) });
          const [, rx, f, b, cx] = celana[0];
          bentuk([[ujung, rx + .004, f + .004, b + .004, cx], [ujung + .035, rx + .005, f + .005, b + .005, cx]], mat.clone(), { seg: 48, bagi: 1 });
        }
        bentuk(tebalkan(irisan(BADAN, 1.975, 2.02), t + .004), id === "jeans" ? mat.clone() : kain("#2b2b2e"), { kotak: .9 });
        const [, , f] = di(BADAN, 1.86);
        garis([titik(.028, 1.97, di(BADAN, 1.97)[2] + t), titik(.028, 1.86, f + t + .001), titik(.004, 1.76, di(BADAN, 1.76)[2] + t)],
          .003, bahan(new THREE.Color(hex).multiplyScalar(.6)));
      }
    }

    /* ----- Lengan baju ----- */
    function lenganBaju(mat, tebal, ujung, manset) {
      for (const s of [-1, 1]) {
        const lengan = tebalkan(irisan(LENGAN(s), ujung, 2.66), tebal);
        bentuk(lengan, mat.clone(), { seg: 40, ubah: ujung < 1.8 ? lipat(2.05, .1, 75, .06) : undefined });
        const [, r, , , cx, cz] = lengan[0];
        bentuk([[ujung, r + manset, r + manset, r + manset, cx, cz], [ujung + .04, r + manset, r + manset, r + manset, cx, cz]],
          mat.clone(), { seg: 40, bagi: 1 });
      }
    }
    const lingkar = (y, tebal, r, mat) => {
      const [, rx, f, b] = di(BADAN, y);
      const daftar = Array.from({ length: 48 }, (_, i) => {
        const a = i / 48 * PI * 2, s = Math.sin(a), c = Math.cos(a);
        return titik(Math.sign(s) * Math.abs(s) ** .9 * (rx + tebal), y, Math.sign(c) * Math.abs(c) ** .9 * ((c > 0 ? f : b) + tebal));
      });
      pasang(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(daftar, true), 96, r, 8, true), mat);
    };
    const muka = (y, tebal) => di(BADAN, y)[2] + tebal;
    const leherBaju = wanita ? 2.695 : 2.725;

    /* ----- Atasan ----- */
    if (P.atasan) {
      const { id, hex } = P.atasan, mat = kain(hex);
      const t = { kaos: .031, kemeja: .032, hoodie: .048 }[id] + longgar;
      const hem = { kaos: 1.88, kemeja: 1.84, hoodie: 1.8 }[id];
      bentuk(tebalkan(irisan(BADAN, hem, leherBaju), t), mat, { kotak: .9, ubah: lipat(2.06, .1, 62, .022) });
      lingkar(hem + .008, t, .007, mat.clone());
      if (id === "kaos") {
        lenganBaju(mat, .02 + longgar, 2.27, .003);
        lingkar(leherBaju, t, .012, mat.clone());
      }
      if (id === "kemeja") {
        lenganBaju(mat, .024 + longgar, 1.66, .004);
        bentuk(tebalkan(irisan(BADAN, hem, leherBaju - .03), t + .006), mat.clone(), { seg: 6, dari: -.1, panjang: .2, kotak: .9 });
        const kancing = bahan("#e8e6e0", { roughness: .3 });
        for (const y of [1.92, 2.05, 2.18, 2.31, 2.44, 2.56]) bola(.012, kancing, 0, y, muka(y, t + .012), 1, 1, .5);
        const sisi = mat.clone();
        for (const s of [-1, 1]) {
          const geo = new THREE.BufferGeometry();
          const z = muka(leherBaju - .08, t + .024);
          const p = [[0, leherBaju - .005, muka(leherBaju, t + .016)], [s * .105, leherBaju + .022, .055], [s * .09, leherBaju - .095, z]];
          geo.setAttribute("position", new THREE.Float32BufferAttribute(p.flat(), 3));
          geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2));
          geo.computeVertexNormals();
          pasang(geo, sisi);
          garis([...p, p[0]].map(v => titik(...v)), .004, sisi.clone());
        }
      }
      if (id === "hoodie") {
        lenganBaju(mat, .036 + longgar, 1.66, .006);
        const tudung = di(BADAN, 2.6)[3] + t;
        bola(.17, mat.clone(), 0, 2.61, -tudung + .02, 1.2, .85, .6);
        lingkar(leherBaju - .01, t + .008, .028, mat.clone());
        bentuk(tebalkan(irisan(BADAN, 1.88, 2.09), t + .01), mat.clone(), { seg: 24, dari: -.72, panjang: 1.44, kotak: .9 });
        const tali = bahan("#f1eee8");
        for (const s of [-1, 1]) garis([2.67, 2.54, 2.4, 2.27].map((y, i) => titik(s * (.045 + i * .007), y, muka(y, t + .014))), .007, tali.clone());
      }
    }

    /* ----- Dress ----- */
    if (P.dress) {
      const { id, hex } = P.dress, gaun = id === "gaun", t = .014 + longgar;
      const mat = kain(hex, gaun ? { roughness: .45, bumpScale: .2 } : {});
      const hem = gaun ? .13 : 1.0, atas = gaun ? 2.5 : leherBaju;
      bentuk(bawahRok(hem, atas, (gaun ? .56 : .42) + longgar, (gaun ? .34 : .355) + longgar, t), mat, {
        seg: 144, kotak: .92,
        ubah: (a, y) => 1 + (gaun ? .06 : .045) * Math.sin(a * 16 + Math.sin(a * 5)) * batas((1.8 - y) * (gaun ? .8 : 1.5))
      });
      lingkar(2.085, t + .004, .016, gaun ? bahan("#d4af5a", { metalness: .65, roughness: .3 }) : mat.clone());
      if (gaun) {
        lingkar(atas, t, .008, mat.clone());
        for (const s of [-1, 1]) garis([titik(s * .14, atas, muka(atas, t)), titik(s * .17, 2.66, .07), titik(s * .16, 2.66, -.08),
          titik(s * .13, atas, -di(BADAN, atas)[3] - t)], .012, mat.clone());
      } else {
        lenganBaju(mat, .018 + longgar, 2.3, .003);
        lingkar(leherBaju, t, .01, mat.clone());
      }
    }

    /* ----- Jaket: terbuka di depan supaya atasannya tetap kelihatan ----- */
    if (P.jaket) {
      const mat = kain(P.jaket.hex, { roughness: .8 }), t = .064 + longgar, buka = .34, hem = 1.84;
      const badanJaket = tebalkan(irisan(BADAN, hem, leherBaju), t);
      bentuk(badanJaket, mat, { seg: 80, dari: buka, panjang: PI * 2 - buka * 2, kotak: .9, ubah: lipat(2.04, .12, 55, .018) });
      lenganBaju(mat, .048 + longgar, 1.66, .006);
      const resleting = bahan("#d9d5cc", { metalness: .4, roughness: .4 });
      for (const s of [-1, 1]) {
        const tepi = halus(badanJaket, 3).map(([y, rx, f]) =>
          titik(s * Math.sin(buka) ** .9 * rx, y, Math.cos(buka) ** .9 * f));
        garis(tepi, .013, mat.clone());
        garis(tepi.map(v => titik(v.x - s * .014, v.y, v.z + .004)), .004, resleting.clone());
        const [, rx, f] = di(BADAN, 2.6);
        garis([titik(s * .1, leherBaju + .02, .02), titik(s * (rx * .55), 2.61, f + t + .012), titik(s * (rx * .36), 2.49, muka(2.49, t + .014))],
          .022, mat.clone());
      }
      lingkar(hem + .012, t, .016, mat.clone());
    }

    /* ----- Sepatu ----- */
    if (P.sepatu) {
      const formal = P.sepatu.id === "formal";
      const mat = bahan(P.sepatu.hex, { roughness: formal ? .2 : .8 });
      const sol = bahan(formal ? "#17110d" : "#eeebe3");
      for (const s of [-1, 1]) {
        const x = s * .128 * kakiX;
        const atas = formal
          ? [[.012, .05, .15, .06], [.03, .072, .225, .082], [.065, .07, .21, .084], [.095, .061, .13, .078], [.135, .056, .068, .068]]
          : [[.02, .05, .15, .06], [.04, .08, .205, .088], [.085, .078, .195, .09], [.125, .068, .13, .084], [.185, .059, .064, .07]];
        bentuk(atas.map(([y, rx, f, b]) => [y, rx, f, b, x, .012]), mat.clone(), { seg: 48, kotak: .85 });
        const tinggi = formal ? .03 : .045;
        const alas = [[0, 0, 0, 0], [.002, 1, 1, 1], [tinggi, 1, 1, 1], [tinggi + .002, 0, 0, 0]]
          .map(([y, k]) => [y, k * (formal ? .074 : .085), k * (formal ? .228 : .212), k * (formal ? .085 : .093), x, .012]);
        bentuk(alas, sol.clone(), { seg: 48, kotak: .85, bagi: 1 });
        if (!formal) for (const [z, y] of [[.09, .152], [.12, .136], [.15, .12]])
          garis([titik(x - .038, y - .012, z), titik(x, y + .006, z + .004), titik(x + .038, y - .012, z)], .006, bahan("#f7f5f0"));
      }
    }

    if (!wanita) grup.scale.set(1.02, 1.035, 1.02);
    return grup;
  };
})();
