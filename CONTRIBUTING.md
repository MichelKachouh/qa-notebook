# Contributing

Thank you for helping. The easiest and most useful contribution is a new set of suggestions, and it takes one text file.

## Add a topic

1. Fork the repo and create a branch.
2. Add a file in `content/general/` (works for any kind of software) or `content/domains/` (one industry, such as e-commerce or banking), for example `content/general/api.yaml`:

```yaml
id: api
title: "APIs"
triggers:            # words a tester might type that should bring this topic up
  - "api"
  - "endpoint"
  - "request"
suggestions:
  - id: api-1        # must be unique across the whole project
    group: same-bug  # same-bug | one-thing-different | what-it-touches | break-the-fix
    text: "What happens if you send the same request twice, quickly?"
```

3. Write suggestions as **questions** ("What happens if...?"). Aim for eight or more per topic across at least three groups, as the built-in topics do. Give every suggestion a `why:` line: one short sentence (under 140 characters) saying why the check matters. Pick trigger words that are specific: a bare word like "page" or "order" brings the topic up for unrelated bugs.
4. Run `npm install`, then `npm run validate` and `npm test`. They tell you which file and line is wrong.
5. Open a pull request.

## Starter kits

A kit in `content/kits/` is a ready-made plan for one situation. It lists topic ids and the questions to put in the plan. Run `npm run validate` to check that the topics exist.

## Code changes

Open an issue first for anything big. Keep changes small, add or update tests, and run `npm test`, `npm run lint` and `npm run build`.

## Rules for content

- Write in your own words. Do not copy text from books, courses, certification material or other projects.
- Do not use company names or trademarks as branding, and do not include private or work data.
- No AI-generated bulk content that nobody has read. Every suggestion should be something a human tester would actually find useful.

## Licence

By contributing you agree that your contribution is released under the MIT licence, the same as the rest of the project.
