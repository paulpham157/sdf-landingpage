# Blog

The blog lets a visitor list the published notes newest first, see that each is marked Sample, open a note, and get back to the list from the note, the header, the footer, the breadcrumb, or the narrow Menu. Drafts never appear in the list and their URL is a 404.

## Sub-features

- `blog-entry-header` reaches the index from the header nav bar.
- `blog-entry-footer` reaches the index from the footer nav.
- `blog-entry-breadcrumb` reaches the index from a post's breadcrumb.
- `blog-entry-menu` reaches the index from the narrow-viewport Menu.
- `blog-current` marks Blog as the current page in the header and breadcrumb.
- `blog-index-order` lists exactly the two published posts, newest first.
- `blog-index-sample` shows each post's date with the Sample marker.
- `blog-draft-unlisted` keeps the draft title off the index.
- `blog-open-post` opens a post from the index.
- `blog-post-breadcrumb` shows `Overview / Blog / <post title>` on a post.
- `blog-back-all-notes` returns from a post with `All notes`.
- `blog-draft-404` serves the 404 page for the draft URL.

## How to get to it (user POV)

- Choose `Blog` in the header nav bar on any page at 1041 px or wider.
- Open `Menu` and choose `Blog` at 1040 px or narrower.
- Choose `Blog` in the footer nav on any page.
- Choose `Blog` in the breadcrumb on a post.
- Choose `All notes` at the end of a post.
- Type `/blog` or a post URL directly.

## Driving it with BrowserOS neo run

Preconditions:

- `control.sh doctor` exits 0 for the run in `VERIFY_RUN`.
- The repo has the two published posts and the draft named in the baseline.
- `control.sh script blog` printed `<RUN>/evidence/blog/run.js`.

- **Run the journey.** Call `run` with `{"code": "$file:<RUN>/evidence/blog/run.js", "maxChars": 60000}`. The return has `verdict: "PASS"`, an empty `failed` list, and 12 checks. Then run `control.sh collect <outputId> blog`.
- **Header entry.** From `/`, choose `Blog` in the nav bar. Script: `await clickIn(page, 'navigation "Primary"', "link", "Blog")`, then `page.waitForText("Notes from the referee")`. The URL is `BASE/blog`.
- **Current page.** Read `aria-current`. Script: `await outerHtml(page, '[aria-current="page"]')`. The result has `<a href="/blog" aria-current="page">Blog</a>` twice (bar and menu) and `<span aria-current="page">Blog</span>` (breadcrumb).
- **Index content.** Read the list. Script: `namesIn(snapshot.text, 'region "Posts"', "link")` and `await page.read()`. Links are `Quote the post, then check the work` then `Task complete is still a claim`. The markdown has `October 28, 2026` and `October 20, 2026`, each followed by `Sample`, and no `This draft must not ship`.
- **Open a post.** Choose the second post. Script: `await clickIn(page, 'region "Posts"', "link", "Task complete is still a claim")`, then `page.waitForText("This piece is a specimen of the blog")`. The URL is `BASE/blog/task-complete-is-a-claim`, and the snapshot has `heading "Task complete is still a claim" [level=1]`.
- **Post breadcrumb.** Read the trail. Script: `namesIn(post.text, 'navigation "Breadcrumb"', "link")` and `await outerHtml(page, '.crumbs [aria-current="page"]')`. Links are `Overview`, `Blog`. The current item is `<span aria-current="page">Task complete is still a claim</span>`.
- **All notes.** Choose `All notes`. Script: `await clickIn(page, "article", "link", "All notes")`. `Notes from the referee` appears at `BASE/blog`.
- **Breadcrumb entry.** Start on the other post and choose its breadcrumb `Blog`. Script: `await page.goto(BASE + "/blog/cite-the-source")` then `await clickIn(page, 'navigation "Breadcrumb"', "link", "Blog")`. The index loads at `BASE/blog`.
- **Footer entry.** Start on `/pricing` and choose the footer `Blog`. Script: `await page.goto(BASE + "/pricing")` then `await clickIn(page, 'navigation "Footer"', "link", "Blog")`. The index loads at `BASE/blog`.
- **Menu entry.** Switch to the narrow layout, open Menu, and choose `Blog`. Script: `await narrow(page, true)`, `await page.goto(BASE + "/")`, `await clickIn(page, "banner", "DisclosureTriangle", "Menu")`, `await clickIn(page, 'navigation "Menu"', "link", "Blog")`. The index loads at `BASE/blog`.
- **Draft URL.** Request the draft directly. Script: `await page.goto(BASE + "/blog/draft-not-published")` and `await page.grep("This page is not on the site\\.|This draft must not ship", { over: "content" })`. `goto` returns `{ status: 404 }`, and the grep finds `This page is not on the site.` but not the draft title.
- **Proof.** The script calls `shot` after the index, the post, the narrow index, and the draft 404. The collected output has `result.json` and those screenshots.

## Gotchas

- `Task complete is still a claim` is also the link text on the index. Wait for the post's sample banner text, not the title, after opening it.
- The index sorts newest first. A new post changes `blog-index-order`. Update `POSTS` in `drive/blog.js` and this file together.
- `/blog/` with a trailing slash is 404 under `astro preview` (`trailingSlash: "never"`). Use `/blog`.
- A draft is excluded from the build, so its 404 is the generic site 404, not a blog-specific page.
- Interactive snapshots do not show the date, the Sample marker, or `aria-current`. Read those with `page.read` and `outerHtml`.
- `Menu` only exists at 1040 px or narrower. Without `narrow(page, true)`, `clickIn(page, "banner", "DisclosureTriangle", "Menu")` throws.
