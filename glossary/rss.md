---
type: glossary
title: RSS (Really Simple Syndication)
audience: beginner
topics: [foundations]
internal: false
authored: "2026-05-25"
last_reviewed: "2026-05-25"
external_link: "https://en.wikipedia.org/wiki/RSS"
deeper_link: null
ai_summary: RSS is an old XML format every blog and news site publishes — a machine-readable list of recent posts you can subscribe to without opening the page. Useful when you want Claude to read "what's new" from a source without scraping its pages. Atom is the sibling format — different XML, same idea.
tldr: "An old but reliable way to subscribe to a site's updates without checking it manually."
aliases: ["RSS feed", "RSS feeds"]
---

**RSS** stands for *Really Simple Syndication*. It's the boring, two-decades-old XML format that every blog, news site, podcast host, and project release page quietly publishes alongside its human-readable HTML. Point a reader at the feed URL and you get a machine-readable list of recent items — title, link, body, timestamp — without scraping the page.

It has been "about to die" approximately every year since 2010 and is somehow still the best signal-to-noise content distribution channel on the open web. No algorithm. No login. No ads in your face. Just a list.

Why it matters for Claude Code work: a feed is the easiest way to hand Claude a source's latest posts. Ask it to fetch the feed URL and summarise what changed this week, and it reads clean structured items instead of guessing its way through a web page.

**Atom** is RSS's slightly younger sibling — different XML, same idea. Most feed readers and parser libraries handle both without caring which one a feed actually serves.
