# Word Explorer

Word Explorer is a React + Vite application that displays word suggestions as the user types. The app requests prefix suggestions from the [Datamuse API](https://api.datamuse.com/) and presents them in an autocomplete-style dropdown.

## Screenshot

![Word Explorer autocomplete interface](docs/word-explorer.png)

## Features

- Prefix-based word suggestions
- 300 ms request debounce
- Cancellation of outdated Datamuse requests
- Loading, empty, and error states
- Mouse selection
- Keyboard navigation with the up/down arrow keys
- Enter to select and Escape to close

## Run locally

```powershell
cd C:\Users\HP\Desktop\Blog_website\My-blog-website
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Trie data structure

A trie (pronounced "try") is a tree used to store strings. Each edge represents a character, and following edges from the root forms a prefix or word. In this app's earlier local-word implementation, a trie supported prefix autocomplete:

```text
            root
             |
             a
             |
             p
          /     \
         p       r
         |       |
         l       o
         |       |
         e       v
                   \
                    e
```

For example, inserting `apple`, `application`, and `approve` would share their common character nodes. A node can include an end-of-word marker such as `isWord` so the trie can distinguish prefixes from complete words. `app` can therefore be a prefix while `app` itself may or may not be a stored word.

### Insertion

Starting at the root, insert each character of a word:

1. If the current character edge exists, follow it.
2. Otherwise, create a child node.
3. Move to that child.
4. Mark the final node as the end of a word.

The conceptual JavaScript implementation used by the earlier local version was:

```javascript
function buildTrie(words) {
  const root = {}

  words.forEach((word) => {
    let node = root

    for (const letter of word) {
      node[letter] ??= {}
      node = node[letter]
    }

    node.isWord = true
  })

  return root
}
```

### Prefix search

To find words beginning with `app`, follow `a`, `p`, and `p` from the root. If any character is missing, no stored word has that prefix. If the prefix exists, traverse the subtree and collect nodes marked `isWord`.

Conceptually:

```text
app
  -> apple
  -> application
  -> appetite
```

After reaching the prefix node, depth-first traversal visits each remaining child and reconstructs every complete word.

### Complexity

For a word of length `L`:

- Insert: `O(L)`
- Prefix lookup: `O(L)`
- List all words below a prefix: proportional to the matching subtree and the characters emitted, typically described as `O(N)` for traversal/collection, where `N` is the amount of matching trie data output

A trie can avoid repeatedly comparing whole strings because words with common prefixes share nodes. Its trade-off is higher memory use: every character needs nodes or map entries, especially for sparse alphabets or very large vocabularies.

## Current implementation: Datamuse instead of a local trie

The current app no longer builds a trie or uses the predefined word array. [src/App.jsx](src/App.jsx) sends the typed prefix to Datamuse:

```javascript
fetch(
  `https://api.datamuse.com/sug?s=${encodeURIComponent(prefix)}&max=10`,
)
```

The response contains suggestion objects such as `{ "word": "happy", "score": 1000 }`; the app extracts their `word` values.

The effect is debounced for 300 ms, and an `AbortController` cancels an outdated request when the query changes or the component cleanup runs. This keeps network traffic and stale responses under control.

The Trie section documents the earlier approach and the shared data structure concept; it is not currently running in the app. The app uses remote API suggestions rather than a trie populated from predefined words.
