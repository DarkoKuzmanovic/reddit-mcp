const USER_AGENT = "reddit-mcp/1.0.0 (local MCP server)";
const FETCH_TIMEOUT_MS = 15_000;
const MAX_BODY_LENGTH = 20_000;
const MAX_REPLIES_PER_COMMENT = 5;

export interface RedditPost {
  title: string;
  selftext: string;
  author: string;
  score: number;
  numComments: number;
  subreddit: string;
  url: string;
  createdUtc: number;
}

export interface RedditComment {
  author: string;
  body: string;
  score: number;
  replies: RedditComment[];
}

export interface RedditPostPage {
  post: RedditPost;
  comments: RedditComment[];
}

export interface RedditListingItem {
  title: string;
  author: string;
  score: number;
  numComments: number;
  permalink: string;
  subreddit: string;
}

export class RedditClient {
  async fetchJson(url: string): Promise<unknown> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        signal: controller.signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new Error(`Reddit request timed out after ${FETCH_TIMEOUT_MS}ms.`);
      }
      throw new Error("Failed to connect to Reddit.");
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error("Reddit rate limit exceeded. Try again in a moment.");
      }
      if (response.status === 403) {
        throw new Error(
          "Reddit returned 403 Forbidden. The content may be private or quarantined.",
        );
      }
      throw new Error(
        `Reddit API error: ${response.status} ${response.statusText}`,
      );
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("json")) {
      throw new Error(
        `Reddit returned unexpected content-type: ${contentType}`,
      );
    }

    try {
      return await response.json();
    } catch {
      throw new Error("Reddit returned invalid JSON.");
    }
  }

  async fetchPost(jsonUrl: string): Promise<RedditPostPage> {
    const data = (await this.fetchJson(jsonUrl)) as unknown[];

    if (!Array.isArray(data) || data.length < 2) {
      throw new Error("Unexpected Reddit API response format for post.");
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const postData = (data[0] as any).data.children[0].data;
    const post: RedditPost = {
      title: postData.title,
      selftext: truncate(postData.selftext ?? "", MAX_BODY_LENGTH),
      author: postData.author,
      score: postData.score,
      numComments: postData.num_comments,
      subreddit: postData.subreddit,
      url: postData.url,
      createdUtc: postData.created_utc,
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const commentChildren = (data[1] as any).data.children as any[];
    const comments = commentChildren
      .filter((c) => c.kind === "t1")
      .map((c) => parseComment(c.data));

    return { post, comments };
  }

  async fetchSubreddit(jsonUrl: string): Promise<RedditListingItem[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = (await this.fetchJson(jsonUrl)) as any;

    const children = data.data?.children;
    if (!Array.isArray(children)) {
      throw new Error("Unexpected Reddit API response format for subreddit.");
    }

    return children
      .filter((c: { kind: string }) => c.kind === "t3")
      .map(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (c: any): RedditListingItem => ({
          title: c.data.title,
          author: c.data.author,
          score: c.data.score,
          numComments: c.data.num_comments,
          permalink: c.data.permalink,
          subreddit: c.data.subreddit,
        }),
      );
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseComment(data: any, depth = 0): RedditComment {
  const replies: RedditComment[] = [];

  if (depth < 2 && data.replies && typeof data.replies === "object") {
    const replyChildren = data.replies.data?.children;
    if (Array.isArray(replyChildren)) {
      let count = 0;
      for (const child of replyChildren) {
        if (child.kind === "t1") {
          replies.push(parseComment(child.data, depth + 1));
          if (++count >= MAX_REPLIES_PER_COMMENT) break;
        }
      }
    }
  }

  return {
    author: data.author,
    body: truncate(data.body ?? "", MAX_BODY_LENGTH),
    score: data.score,
    replies,
  };
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "\n[...truncated]";
}
