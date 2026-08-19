This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Sun'iy intellekt murabbiysi

Dars sahifalarida murabbiy paneli ochiladi. U joriy darsning MDX matniga
tayanib javob beradi; javoblar Markdown + KaTeX ko'rinishida render qilinadi.

Ishga tushirish uchun `.env.example` faylidan nusxa oling va kalitni to'ldiring:

```bash
cp .env.example .env.local
# ANTHROPIC_API_KEY=sk-ant-...
```

Kalit faqat serverda o'qiladi (`app/api/tutor/route.ts`). Kalitsiz sayt
odatdagidek ishlaydi, panel esa "sozlanmagan" xabarini ko'rsatadi.

Tegishli fayllar:

| Fayl | Vazifasi |
| --- | --- |
| `lib/tutor/prompt.ts` | Murabbiyning qoidalari va dars konteksti |
| `lib/tutor/lesson-context.ts` | Dars MDX matnini serverda o'qish |
| `lib/tutor/protocol.ts` | Panel ↔ API kelishuvi va chegaralar |
| `app/api/tutor/route.ts` | Anthropic Messages API'ga oqimli ko'prik |
| `components/tutor/TutorPanel.tsx` | Suhbat paneli |

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
