# PENAPLAST — PENAPLAST ZAVODI

EPS penaplast ishlab chiqarish zavodining rasmiy veb-sayti.

**Tel:** [+998 99 513 22 22](tel:+998995132222)
**Telegram bot (buyurtmalar):** [@plastcity_bot](https://t.me/plastcity_bot)
**Menejer (jonli aloqa):** [@plastcityuz](https://t.me/plastcityuz)

---

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # ishlab chiqarish uchun (dist/)
npm run preview
```

## Texnologiyalar

- **React 19 + TypeScript + Vite** (3D kutubxonalar yo'q — yengil va tez)
- Sof CSS dizayn tizimi — dark/light mavzu, mobil-first
- Rasm: AVIF + WebP, 480/960 px variantlari (lazy-load, o'lchamlari belgilangan)

---

## Narxlar va zichliklar

`src/data/products.ts` — narxlarning **yagona manbasi**.

```ts
// 1 DONA blok (1000 × 2000 mm) narxi, zichlikka qarab
export const DENSITY_PRICES = {
  7: 32, 10: 40, 12: 50, 15: 67, 18: 79,
}

// Maydalangan penaplast: 1 KG narxi
export const CRUSHED_PRICE_PER_KG = 1
```

**Muhim qoidalar:**

- Bu narxlar **dona / kg** uchun. m³ ga ko'paytirilmaydi.
- Qora (grafit) penaplast narxi oq bilan bir xil.
- Zichliklar ro'yxati: `DENSITY_OPTIONS = [7, 10, 12, 15, 18, 24]`.
  `DENSITY_PRICES` da yo'q zichlik (hozircha **24**) uchun sayt
  **narx ko'rsatmaydi** — "narx so'rov bo'yicha" chiqadi va Telegramga ham
  shu yoziladi. Narx tasdiqlangach, `DENSITY_PRICES` ga qo'shing — hammasi
  (kartalar, forma, Telegram xabari) avtomatik yangilanadi.
- Qalinlik narxga ta'sir qilmaydi (faqat spetsifikatsiya).

## Buyurtma → Telegram bot

Buyurtmalar **@plastcity_bot** orqali qabul qilinadi.

**Muhim texnik cheklov:** Telegram bot havolasida `?text=` ISHLAMAYDI — bot uchun
kiritish maydoni o'rniga «Start» tugmasi ko'rsatiladi va matn yo'qoladi
(https://core.telegram.org/api/links). Shuning uchun sayt:

1. buyurtma matnini tayyorlaydi va **almashish buferiga nusxalaydi**;
2. matnni ekranda ko'rsatadi (qo'lda ko'chirish uchun ham);
3. `https://t.me/plastcity_bot` ni ochadi — foydalanuvchi «Start» bosib,
   matnni qo'yib yuboradi.

Clipboard API bo'lmasa/rad etsa — `document.execCommand('copy')` zaxira usuli
ishlaydi; u ham bo'lmasa matn avtomatik belgilanadi va tugma
«Matnni belgilang» deb ko'rsatadi (yolg'on «nusxalandi» yo'q).

Menejer bilan jonli suhbat: `CONTACT.telegramManager` — `@plastcityuz`.

Xabar shakli: `src/lib/telegram.ts` → `buildOrderMessage()`.
Bot username: `CONTACT.telegramUsername` (products.ts).

To'liq avtomatik yuborish (foydalanuvchi hech narsa bosmasligi) uchun server
tomonda Bot API integratsiyasi kerak — u holda sayt buyurtmani to'g'ridan-to'g'ri
botga yuboradi.

---

## Boshqa tahrirlanadigan joylar

| Nima | Fayl |
| --- | --- |
| Kontakt (telefon, Telegram, email) | `src/data/products.ts` → `CONTACT` |
| Qalinliklar ro'yxati, maks. 60 sm | `src/data/products.ts` → `THICKNESS_OPTIONS`, `MAX_THICKNESS_CM` |
| Mahsulot matnlari (uz/ru/en) | `src/i18n/translations.ts` |
| Ranglar, mavzu | `src/styles/index.css` |
| Suzuvchi qo'ng'iroq tugmasi | `src/components/CallFab.tsx` + `.css` |

Rasmlarni almashtirsangiz: `public/images/<nom>-480.webp|avif` va
`<nom>-960.webp|avif` variantlarini yarating (masalan ImageMagick bilan):

```bash
convert src.jpg -resize 480x -strip -quality 74 out-480.webp
convert src.jpg -resize 960x -strip -quality 74 out-960.webp
```
