/**
 * Node in a generic prefix tree.
 * Children are keyed by a single UTF-16 code unit (string of length 1).
 *
 * @typeParam T - Payload stored when a word terminates at this node.
 */
class TrieNode<T> {
  readonly children: Map<string, TrieNode<T>> = new Map();
  isEndOfWord = false;
}

/**
 * Generic prefix tree (Trie) for dictionary lookup and autocomplete.
 *
 * Interview notes
 * ---------------
 * Let `L` be the length of the query string (insert / prefix / completed word)
 * and `N` the number of stored words with total character count `S`.
 *
 * | Operation        | Time                         | Extra space      |
 * |------------------|------------------------------|------------------|
 * | `insert`         | O(L)                         | O(L) new nodes   |
 * | `searchPrefix`   | O(L + K)  K = chars in hits  | O(K) for output  |
 * | `autoComplete`   | O(L)                         | O(1)             |
 *
 * Space of the tree itself is O(S) in the worst case (no shared prefixes)
 * and much smaller when words share prefixes. Alphabet size is unbounded
 * because children live in a `Map`, not a fixed 26-slot array.
 *
 * `autoComplete` stays O(L) by following a *unique* continuation from the
 * prefix node (single-child path) until a terminal or a branch. If the
 * prefix is already a word, that word is returned. If the first step
 * branches, there is no unique completion and the method returns `null`.
 *
 * @typeParam T - Payload type associated with each inserted word.
 */
export class Trie<T = string> {
  private readonly root: TrieNode<T> = new TrieNode<T>();

  /**
   * Insert `word` into the trie.
   *
   * Time: O(L) where L = word.length.
   * Space: O(L) new nodes in the worst case (no shared prefix).
   */
  insert(word: string): void {
    if (word.length === 0) {
      return;
    }

    let node = this.root;
    for (const char of word) {
      let child = node.children.get(char);
      if (child === undefined) {
        child = new TrieNode<T>();
        node.children.set(char, child);
      }
      node = child;
    }
    node.isEndOfWord = true;
  }

  /**
   * Return every stored word that starts with `prefix`.
   *
   * Time: O(L + K) where L = prefix.length and K is the total number of
   * characters in the matching words (DFS over the prefix subtree).
   * Space: O(K) for the result list plus O(height) recursion.
   */
  searchPrefix(prefix: string): string[] {
    const start = this.walk(prefix);
    if (start === null) {
      return [];
    }

    const matches: string[] = [];
    this.collect(start, prefix, matches);
    return matches;
  }

  /**
   * Unique autocomplete for `prefix`, or `null` if none / ambiguous.
   *
   * Time: O(L) where L is the length of the completed word (prefix walk +
   * unique-path walk). No subtree scan.
   * Space: O(1) besides the returned string.
   */
  autoComplete(prefix: string): string | null {
    const start = this.walk(prefix);
    if (start === null) {
      return null;
    }

    if (start.isEndOfWord) {
      return prefix;
    }

    let node = start;
    let completion = prefix;

    while (node.children.size === 1 && !node.isEndOfWord) {
      const onlyEntry = node.children.entries().next();
      if (onlyEntry.done) {
        break;
      }
      const [char, child] = onlyEntry.value;
      completion += char;
      node = child;
    }

    return node.isEndOfWord ? completion : null;
  }

  private walk(prefix: string): TrieNode<T> | null {
    let node = this.root;
    for (const char of prefix) {
      const child = node.children.get(char);
      if (child === undefined) {
        return null;
      }
      node = child;
    }
    return node;
  }

  private collect(node: TrieNode<T>, path: string, out: string[]): void {
    if (node.isEndOfWord) {
      out.push(path);
    }
    for (const [char, child] of node.children) {
      this.collect(child, path + char, out);
    }
  }
}
