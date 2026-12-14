"use client";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

export default function StudioText({ text }: { text: string }) {
  return (
    <div className="studio-text">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={{
          a: ({ children }) => <span className="studio-link">{children}</span>,
          img: ({ alt }) => <span className="studio-inline-image">{alt || "Görsel"}</span>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
