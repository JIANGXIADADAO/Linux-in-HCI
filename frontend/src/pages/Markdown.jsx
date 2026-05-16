import { marked } from "marked";

marked.setOptions({ breaks: true, gfm: true });

export default function Markdown({ content }) {
  const html = marked(content || "");
  return (
    <div
      className="markdown-body"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
