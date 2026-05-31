---
name: Post types
description: Community Feed post type system (status, project, music_embed) and storage
---

Three post types live in `data/seed.ts` as `PostType = "status" | "project" | "music_embed"`. Each has optional fields: status uses `text`; project uses `title`, `description`, `streamingLink`; music_embed uses `text`, `musicLink`, `musicPlatform`. Platform detection checks for spotify.com / music.apple.com. Posts persisted in `@studio_posts` AsyncStorage, seeded from SEED_POSTS.

**Why:** Flexible schema lets the feed compose all 3 layouts from one interface without separate tables.

**How to apply:** To add a 4th post type, extend the `PostType` union, add optional fields to `Post`, add a case in the `PostCard` renderer in `feed.tsx`, and add a type option to `new-post.tsx`.
