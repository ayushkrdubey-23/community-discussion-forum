# 11. Forum Module

## Overview
The forum module handles asynchronous discussion with posts, comments, tags, categories, voting, and bookmarks.

## Posts

### Create Post
- Requires authentication
- Must specify a valid categoryId
- Optional tagIds for tagging
- Returns created post with author, category, tags

### List Posts
- Paginated (default 20 per page)
- Optional tag filter
- Ordered by creation date (newest first)
- Includes author, category, tags, comment count, vote count

### Get Post
- Returns full post with threaded comments
- Comments include author, votes, reply count
- Nested replies included

### Vote on Post
- Upvote or downvote
- Toggle vote (same type removes vote)
- Changing vote type adjusts score by 2
- Post score is updated atomically

## Comments

### Create Comment
- Requires authentication
- Can be top-level or reply (parentId)
- Validates parent comment exists for replies

### List Comments
- Returns top-level comments with nested replies
- Ordered by creation date (oldest first)
- Includes author info and vote counts

### Vote on Comment
- Same voting mechanism as posts

## Categories

- CRUD operations (ADMIN/MOD for write)
- Unique name and slug
- Post count included in list

## Tags

- CRUD operations (ADMIN/MOD for write)
- Unique name and slug
- Many-to-many relationship with posts

## Bookmarks

- Add/remove bookmarks on posts
- Unique constraint: one bookmark per user per post
- List user's bookmarked posts with post details
