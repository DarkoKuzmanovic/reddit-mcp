export type RedditUrlType = "post" | "subreddit" | "user" | "unknown";

export interface ParsedRedditUrl {
  jsonUrl: string;
  type: RedditUrlType;
  subreddit?: string;
  postId?: string;
}

/**
 * Normalize a Reddit URL and return its JSON API equivalent.
 *
 * Supported formats:
 *   - https://www.reddit.com/r/ClaudeAI/comments/abc123/some_title/
 *   - https://old.reddit.com/r/ClaudeAI/comments/abc123/
 *   - https://reddit.com/r/ClaudeAI/
 *   - https://www.reddit.com/user/username/
 *   - https://redd.it/abc123  (short link — resolved at fetch time)
 */
export function parseRedditUrl(input: string): ParsedRedditUrl {
  const trimmed = input.trim();

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error(`Invalid URL: "${trimmed}"`);
  }

  // Normalize hostname
  const host = url.hostname.replace(/^(old|new|www)\./, "");
  if (host !== "reddit.com" && host !== "redd.it") {
    throw new Error(
      `Not a Reddit URL: "${trimmed}". Expected reddit.com or redd.it domain.`,
    );
  }

  // Short links: redd.it/{id} → expand to post URL
  if (host === "redd.it") {
    const id = url.pathname.replace(/^\//, "").replace(/\/$/, "");
    if (!id) throw new Error(`Invalid redd.it short link: "${trimmed}"`);
    return {
      jsonUrl: `https://www.reddit.com/comments/${id}.json?raw_json=1`,
      type: "post",
      postId: id,
    };
  }

  // Strip trailing slash for consistent matching
  const path = url.pathname.replace(/\/+$/, "");

  // Post: /r/{sub}/comments/{id}/...
  const postMatch = path.match(/^\/r\/([^/]+)\/comments\/([^/]+)/);
  if (postMatch) {
    return {
      jsonUrl: `https://www.reddit.com${path}.json?raw_json=1`,
      type: "post",
      subreddit: postMatch[1],
      postId: postMatch[2],
    };
  }

  // Subreddit: /r/{sub}
  const subMatch = path.match(/^\/r\/([^/]+)$/);
  if (subMatch) {
    return {
      jsonUrl: `https://www.reddit.com${path}.json?raw_json=1`,
      type: "subreddit",
      subreddit: subMatch[1],
    };
  }

  // User: /user/{name}
  const userMatch = path.match(/^\/user\/([^/]+)$/);
  if (userMatch) {
    return {
      jsonUrl: `https://www.reddit.com${path}.json?raw_json=1`,
      type: "user",
    };
  }

  // Fallback: try appending .json to whatever path was given
  return {
    jsonUrl: `https://www.reddit.com${path}.json?raw_json=1`,
    type: "unknown",
  };
}
