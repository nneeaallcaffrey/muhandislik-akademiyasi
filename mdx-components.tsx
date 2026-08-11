import type { MDXComponents } from "mdx/types";

// MDX fayllardagi elementlarni o'z komponentlarimizga bog'lash joyi.
// Hozircha standart holicha qoladi; simulyatsiya komponentlari
// 4-qadamda shu yerga qo'shiladi.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
  };
}
