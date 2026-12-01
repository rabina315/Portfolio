import type { ReactNode } from "react";

function inlineCode(text: string): ReactNode[] {
  return text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code key={index} className="glass-tight rounded-md px-1.5 py-0.5 font-mono text-[0.9em] text-[#6bf2c7]">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

export function BlogArticleContent({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (line.length === 0) {
      index += 1;
      continue;
    }

    if (line.startsWith("```") || line.startsWith("~~~")) {
      const fence = line.slice(0, 3);
      const language = line.slice(3).trim() || "code";
      index += 1;
      const codeLines: string[] = [];
      while (index < lines.length && !lines[index].trim().startsWith(fence)) {
        codeLines.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push(
        <div key={blocks.length} className="glass overflow-hidden rounded-2xl">
          <div className="glass-tight border-b border-zinc-800 px-4 py-2 font-mono text-[11px] text-zinc-500">
            {language}
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-xs leading-6 text-[#d1fae5] sm:text-sm">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>,
      );
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={blocks.length} className="pt-4 text-xl font-bold tracking-tight text-zinc-100">
          {line.slice(4)}
        </h3>,
      );
      index += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push(
        <h2 key={blocks.length} className="pt-8 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
          {line.slice(3)}
        </h2>,
      );
      index += 1;
      continue;
    }

    if (line.startsWith("> TIP: ") || line.startsWith("> NOTE: ")) {
      const isTip = line.startsWith("> TIP: ");
      blocks.push(
        <aside key={blocks.length} className="rounded-2xl border-l-4 border-[#36f9b3] bg-[#36f9b3]/10 p-5 text-emerald-100">
          <p className="mb-1 font-mono text-xs font-bold uppercase tracking-wider">
            {isTip ? "Tip" : "Note"}
          </p>
          <p className="leading-7">{inlineCode(line.slice(7))}</p>
        </aside>,
      );
      index += 1;
      continue;
    }

    if (line.startsWith("- ") || /^\d+\. /.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items: string[] = [];
      while (index < lines.length) {
        const listLine = lines[index].trim();
        const matches = ordered ? /^\d+\. / : /^- /;
        if (!matches.test(listLine)) break;
        items.push(listLine.replace(matches, ""));
        index += 1;
      }
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(
        <ListTag key={blocks.length} className={`space-y-2 pl-6 leading-7 text-zinc-300 ${ordered ? "list-decimal" : "list-disc marker:text-[#36f9b3]"}`}>
          {items.map((item, itemIndex) => <li key={itemIndex}>{inlineCode(item)}</li>)}
        </ListTag>,
      );
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (index < lines.length) {
      const next = lines[index].trim();
      if (
        next.length === 0 || next.startsWith("#") || next.startsWith("```") || next.startsWith("~~~") ||
        next.startsWith("> TIP: ") || next.startsWith("> NOTE: ") ||
        next.startsWith("- ") || /^\d+\. /.test(next)
      ) break;
      paragraph.push(next);
      index += 1;
    }
    blocks.push(
      <p key={blocks.length} className="text-base leading-8 text-zinc-300">
        {inlineCode(paragraph.join(" "))}
      </p>,
    );
  }

  return <div className="space-y-6">{blocks}</div>;
}
