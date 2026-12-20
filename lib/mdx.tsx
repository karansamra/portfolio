import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { mdxComponents } from "@/components/shared/MdxComponents";

/**
 * Compiles MDX to React elements on the server at build time. Headings receive stable `id`s
 * (rehype-slug) so anchors and the table of contents work without client-side JavaScript.
 * Content is authored in this repository and therefore trusted.
 */
export async function renderMdx(source: string) {
  const { content } = await compileMDX({
    source,
    options: {
      parseFrontmatter: false,
      // Allow `width={960}` style expression props (needed by <Figure>). Content is trusted;
      // `blockDangerousJS` stays on so eval/Function/globals remain blocked.
      blockJS: false,
      mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] },
    },
    components: mdxComponents,
  });
  return content;
}
