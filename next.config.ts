import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import createNextIntlPlugin from "next-intl/plugin";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "js", "jsx", "md", "mdx"],

  // Murabbiy dars matnini serverda fayldan o'qiydi. MDX fayllari faqat
  // sahifalarga import qilingani uchun ular /api/tutor izidan tushib qoladi —
  // shuning uchun ularni aniq qo'shib qo'yamiz.
  outputFileTracingIncludes: {
    "/api/tutor": ["./content/**/*.mdx"],
  },
};

const withMDX = createMDX({
  options: {
    // remark-gfm — jadval, chiziq, ro'yxatlar
    // remark-math — $...$ va $$...$$ ni matematika deb taniydi
    remarkPlugins: [remarkGfm, remarkMath],

    // output: "html" — MathML nusxasi chiqarilmaydi.
    // Aks holda har formula ikki marta ko'rinadi.
    rehypePlugins: [[rehypeKatex, { output: "html", strict: false }]],
  },
});

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

export default withNextIntl(withMDX(nextConfig));
