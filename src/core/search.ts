// Filtering the loaded posts for the search box.
import type { Post } from './model';

function fold(s: string): string {
  return s.normalize('NFKC').toLocaleLowerCase();
}

/**
 * True when every word of `query` appears in the post: its text, author name
 * or handle, who reposted it, or the post it quotes. Case-insensitive; an
 * empty query matches everything. A leading @ matches handles.
 */
export function matches(post: Post, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold(
    [
      post.text,
      post.author.name,
      `@${post.author.handle}`,
      post.repostedBy?.name ?? '',
      post.repostedBy ? `@${post.repostedBy.handle}` : '',
      post.quoted?.text ?? '',
      post.quoted?.author.name ?? '',
      post.quoted ? `@${post.quoted.author.handle}` : '',
    ].join('\n'),
  );
  return words.every((w) => hay.includes(w));
}
