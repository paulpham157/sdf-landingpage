// Feature: blog (features/blog.md). One run call; opens its own tab and closes it.
const INDEX = `${BASE}/blog`;
const POST = `${BASE}/blog/task-complete-is-a-claim`;
const POSTS = ["Quote the post, then check the work", "Task complete is still a claim"];
const shots = [];
const page = await browser.open(`${BASE}/`);
let indexPosts = null;

try {
  await clickIn(page, 'navigation "Primary"', "link", "Blog");
  let w = await page.waitForText("Notes from the referee");
  let url = await urlOf(page);
  check("blog-entry-header", w.matched && url === INDEX, `Primary nav Blog from / -> ${url}`);

  const current = await outerHtml(page, '[aria-current="page"]');
  check(
    "blog-current",
    current.filter((h) => h === '<a href="/blog" aria-current="page">Blog</a>').length === 2 &&
      current.includes('<span aria-current="page">Blog</span>'),
    current.join(" | "),
  );

  const index = await page.snapshot({ mode: "interactive" });
  indexPosts = namesIn(index.text, 'region "Posts"', "link");
  check("blog-index-order", JSON.stringify(indexPosts) === JSON.stringify(POSTS), indexPosts.join(" > "));
  const md = await page.read();
  check(
    "blog-index-sample",
    /October 28, 2026\s*Sample/.test(md) && /October 20, 2026\s*Sample/.test(md),
    "both posts carry a date and the Sample marker",
  );
  check("blog-draft-unlisted", !md.includes("This draft must not ship"), "draft title absent from index");
  await shot(page, "index", shots);

  await clickIn(page, 'region "Posts"', "link", "Task complete is still a claim");
  w = await page.waitForText("This piece is a specimen of the blog");
  url = await urlOf(page);
  const post = await page.snapshot({ mode: "interactive" });
  check(
    "blog-open-post",
    w.matched && url === POST && post.text.includes('heading "Task complete is still a claim" [level=1]'),
    `index link -> ${url}`,
  );
  const crumbs = namesIn(post.text, 'navigation "Breadcrumb"', "link");
  const crumbCurrent = await outerHtml(page, '.crumbs [aria-current="page"]');
  check(
    "blog-post-breadcrumb",
    JSON.stringify(crumbs) === JSON.stringify(["Overview", "Blog"]) &&
      crumbCurrent[0] === '<span aria-current="page">Task complete is still a claim</span>',
    `${crumbs.join(" / ")} / ${crumbCurrent[0]}`,
  );
  await shot(page, "post", shots);

  await clickIn(page, "article", "link", "All notes");
  w = await page.waitForText("Notes from the referee");
  url = await urlOf(page);
  check("blog-back-all-notes", w.matched && url === INDEX, `All notes -> ${url}`);

  await page.goto(`${BASE}/blog/cite-the-source`);
  await clickIn(page, 'navigation "Breadcrumb"', "link", "Blog");
  w = await page.waitForText("Notes from the referee");
  url = await urlOf(page);
  check("blog-entry-breadcrumb", w.matched && url === INDEX, `Breadcrumb Blog from cite-the-source -> ${url}`);

  await page.goto(`${BASE}/pricing`);
  await clickIn(page, 'navigation "Footer"', "link", "Blog");
  w = await page.waitForText("Notes from the referee");
  url = await urlOf(page);
  check("blog-entry-footer", w.matched && url === INDEX, `Footer Blog from /pricing -> ${url}`);

  await narrow(page, true);
  try {
    await page.goto(`${BASE}/`);
    await clickIn(page, "banner", "DisclosureTriangle", "Menu");
    await clickIn(page, 'navigation "Menu"', "link", "Blog");
    w = await page.waitForText("Notes from the referee");
    url = await urlOf(page);
    check("blog-entry-menu", w.matched && url === INDEX, `390 px Menu > Blog from / -> ${url}`);
    await shot(page, "index-narrow", shots);
  } finally {
    await narrow(page, false);
  }

  const draft = await page.goto(`${BASE}/blog/draft-not-published`);
  const notFound = await page.grep("This page is not on the site\\.|This draft must not ship", { over: "content" });
  check(
    "blog-draft-404",
    draft.status === 404 &&
      notFound.includes("This page is not on the site.") &&
      !notFound.includes("This draft must not ship"),
    `GET /blog/draft-not-published -> ${draft.status}`,
  );
  await shot(page, "draft-404", shots);
} catch (error) {
  check("blog-run", false, String(error && error.message ? error.message : error));
} finally {
  await page.close();
}

return verdict({ feature: "blog", base: BASE, pageId: page.id, indexPosts, shots });
