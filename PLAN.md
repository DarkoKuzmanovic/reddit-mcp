# reddit-mcp — v1.1 Roadmap

Ideas and planned improvements for the next release.

## Search

- [ ] Add `search_reddit` tool — search Reddit by query, subreddit, time range, and sort order
- [ ] Support search URL parsing (`/r/subreddit/search?q=...`)

## Sorting & Filtering

- [ ] Add `sort` parameter to `fetch_reddit` (hot, new, top, rising, controversial)
- [ ] Add `time` parameter for top/controversial (hour, day, week, month, year, all)
- [ ] Add `after`/`before` pagination support for subreddit listings

## Enhanced Content

- [ ] Fetch link post previews (thumbnail URL, link domain)
- [ ] Support wiki pages (`/r/subreddit/wiki/pagename`)
- [ ] Parse and return flair text for posts and comments
- [ ] Include post awards/gilding counts
- [ ] Support gallery posts (return image URLs)

## Comment Improvements

- [ ] Make max reply depth configurable (currently hardcoded at 2)
- [ ] Make max replies per comment configurable (currently hardcoded at 5)
- [ ] Add `comment_sort` parameter (best, top, new, controversial, old, q&a)
- [ ] "Load more comments" expansion for truncated threads

## User Profiles

- [ ] Dedicated `fetch_user` tool with user karma, account age, and about text
- [ ] Filter user history by type (posts, comments, or both)

## Quality of Life

- [ ] Add optional `limit` parameter for subreddit listings (default 25, max 100)
- [ ] Return structured data (JSON) in addition to formatted text
- [ ] Retry with backoff on rate limit (429) instead of immediate error
- [ ] Cache recent responses to avoid duplicate fetches within a session

## Testing

- [ ] Add unit tests for URL parsing
- [ ] Add unit tests for comment formatting
- [ ] Add integration tests with mocked Reddit responses
