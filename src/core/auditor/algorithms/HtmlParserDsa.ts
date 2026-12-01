export interface HtmlNode {
  readonly id: number;
  readonly tag: string;
  readonly attributes: Record<string, string>;
  readonly raw: string;
  readonly children: HtmlNode[];
  readonly parentId: number | null;
  readonly depth: number;
  readonly textContent?: string;
}

export class HtmlParserDsa {
  private static readonly VOID_TAGS = new Set([
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
  ]);

  /**
   * Tokenizes HTML and builds an N-ary Tree representing the DOM structure.
   * Completely decoupled from any browser or DOM API.
   */
  public static parse(html: string): { root: HtmlNode; allNodes: HtmlNode[] } {
    let nextId = 1;
    const allNodes: HtmlNode[] = [];

    const root: HtmlNode = {
      id: 0,
      tag: "#document",
      attributes: {},
      raw: "#document",
      children: [],
      parentId: null,
      depth: 0,
    };

    const stack: HtmlNode[] = [root];

    // Regex to capture tags: <(\/)?([a-zA-Z0-9:-]+)([^>]*?)(\/)?>
    const tagRegex = /<(?:\/([a-zA-Z0-9:-]+)|([a-zA-Z0-9:-]+)([^>]*?)(\/)?)>/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tagRegex.exec(html)) !== null) {
      const isClosing = Boolean(match[1]);
      const rawTag = (match[1] || match[2] || "").toLowerCase();
      const rawAttrs = match[3] || "";
      const isSelfClosing = Boolean(match[4]) || this.VOID_TAGS.has(rawTag);
      const textBetween = html.slice(lastIndex, match.index).trim();

      const currentParent = stack[stack.length - 1] ?? root;

      // Capture text content if meaningful
      if (textBetween && currentParent.tag !== "#document") {
        currentParent.children.push({
          id: nextId++,
          tag: "#text",
          attributes: {},
          raw: textBetween.slice(0, 80),
          children: [],
          parentId: currentParent.id,
          depth: currentParent.depth + 1,
          textContent: textBetween,
        });
      }

      lastIndex = tagRegex.lastIndex;

      if (isClosing) {
        // Pop stack until we find matching open tag or until 1 element left
        for (let i = stack.length - 1; i > 0; i--) {
          const item = stack[i];
          if (item && item.tag === rawTag) {
            stack.splice(i);
            break;
          }
        }
      } else {
        const attributes = this.parseAttributes(rawAttrs);
        const newNode: HtmlNode = {
          id: nextId++,
          tag: rawTag,
          attributes,
          raw: match[0].slice(0, 150),
          children: [],
          parentId: currentParent.id,
          depth: currentParent.depth + 1,
        };

        currentParent.children.push(newNode);
        allNodes.push(newNode);

        if (!isSelfClosing) {
          stack.push(newNode);
        }
      }
    }

    return { root, allNodes };
  }

  /**
   * Parses attribute string into key-value pairs.
   */
  public static parseAttributes(attrsRaw: string): Record<string, string> {
    const result: Record<string, string> = {};
    if (!attrsRaw) return result;

    const attrRegex = /([a-zA-Z0-9_:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^>\s]+)))?/g;
    let match: RegExpExecArray | null;

    while ((match = attrRegex.exec(attrsRaw)) !== null) {
      const key = (match[1] ?? "").toLowerCase();
      const value = match[2] ?? match[3] ?? match[4] ?? "";
      if (key) {
        result[key] = value;
      }
    }

    return result;
  }

  /**
   * Breadth-First Search (BFS) to find nodes matching criteria.
   */
  public static bfsFind(
    root: HtmlNode,
    predicate: (node: HtmlNode) => boolean
  ): HtmlNode[] {
    const matches: HtmlNode[] = [];
    const queue: HtmlNode[] = [root];

    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) continue;

      if (predicate(current)) {
        matches.push(current);
      }

      for (const child of current.children) {
        queue.push(child);
      }
    }

    return matches;
  }

  /**
   * Depth-First Search (DFS) traversal.
   */
  public static dfsTraverse(root: HtmlNode, visitor: (node: HtmlNode) => void): void {
    visitor(root);
    for (const child of root.children) {
      this.dfsTraverse(child, visitor);
    }
  }
}
