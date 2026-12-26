// Feature: blog (features/blog.md). One run call; opens its own tab and closes it.
const INDEX = `${BASE}/blog`;
const POST = `${BASE}/blog/task-complete-is-a-claim`;
const POSTS = ["Quote the post, then check the work", "Task complete is still a claim"];
const shots = [];
const opened = await openDrive("blog", `${BASE}/`);
const page = opened.page;
let indexPosts = null;
let currentHtml = [];
let crumbHtml = [];
let indexShot = null;
let postShot = null;
let narrowShot = null;
let draftShot = null;

function statusOf(response) {
  if (!response) return 0;
  return typeof response.status === "function" ? response.status() : response.status;
}

try {
  await clickIn(page, 'navigation "Primary"', "link", "Blog");
  let w = await waitForText(page, "Notes from the referee");
  let url = await urlOf(page);
  check("blog-entry-header", w.matched && url === INDEX, `Primary nav Blog from / -> ${url}`);

  currentHtml = await outerHtml(page, '[aria-current="page"]');
  check(
    "blog-current",
    currentHtml.filter((h) => h === '<a href="/blog" aria-current="page">Blog</a>').length === 2 &&
      currentHtml.includes('<span aria-current="page">Blog</span>'),
    currentHtml.join(" | "),
  );

  const index = await snapshotText(page);
  indexPosts = namesIn(index, "region", "link");
  check("blog-index-order", JSON.stringify(indexPosts) === JSON.stringify(POSTS), indexPosts.join(" > "));
  const md = await readMarkdown(page);
  check(
    "blog-index-sample",
    /October 28, 2026\s*Sample/.test(md) && /October 20, 2026\s*Sample/.test(md),
    "both posts carry a date and the Sample marker",
  );
  check("blog-draft-unlisted", !md.includes("This draft must not ship"), "draft title absent from index");
  indexShot = await shot(page, "index", shots);

  await clickIn(page, "region", "link", "Task complete is still a claim");
  w = await waitForText(page, "This piece is a specimen of the blog");
  url = await urlOf(page);
  const post = await snapshotText(page);
  check(
    "blog-open-post",
    w.matched && url === POST && post.includes('heading "Task complete is still a claim"'),
    `index link -> ${url}`,
  );
  const crumbs = namesIn(post, 'navigation "Breadcrumb"', "link");
  crumbHtml = await outerHtml(page, '.crumbs [aria-current="page"]');
  check(
    "blog-post-breadcrumb",
    JSON.stringify(crumbs) === JSON.stringify(["Overview", "Blog"]) &&
      crumbHtml[0] === '<span aria-current="page">Task complete is still a claim</span>',
    `${crumbs.join(" / ")} / ${crumbHtml[0]}`,
  );
  postShot = await shot(page, "post", shots);

  await clickIn(page, "article", "link", "All notes");
  w = await waitForText(page, "Notes from the referee");
  url = await urlOf(page);
  check("blog-back-all-notes", w.matched && url === INDEX, `All notes -> ${url}`);

  await page.goto(`${BASE}/blog/cite-the-source`);
  await clickIn(page, 'navigation "Breadcrumb"', "link", "Blog");
  w = await waitForText(page, "Notes from the referee");
  url = await urlOf(page);
  check("blog-entry-breadcrumb", w.matched && url === INDEX, `Breadcrumb Blog from cite-the-source -> ${url}`);

  await page.goto(`${BASE}/pricing`);
  await clickIn(page, 'navigation "Footer"', "link", "Blog");
  w = await waitForText(page, "Notes from the referee");
  url = await urlOf(page);
  check("blog-entry-footer", w.matched && url === INDEX, `Footer Blog from /pricing -> ${url}`);

  await narrow(page, true);
  try {
    await page.goto(`${BASE}/`);
    const narrowSnap = await snapshotText(page);
    const menuLine = (subtree(narrowSnap, "banner") || []).find((line) => /Menu/.test(line));
    const menuRef = menuLine && menuLine.match(/\[ref=([^\]]+)\]/);
    if (!menuRef) throw new Error(`no Menu control under banner at ${page.url()}`);
    await page.getByRef(menuRef[1]).click();
    await clickIn(page, 'navigation "Menu"', "link", "Blog");
    w = await waitForText(page, "Notes from the referee");
    url = await urlOf(page);
    check("blog-entry-menu", w.matched && url === INDEX, `390 px Menu > Blog from / -> ${url}`);
    narrowShot = await shot(page, "index-narrow", shots);
  } finally {
    await narrow(page, false);
  }

  const draft = await page.goto(`${BASE}/blog/draft-not-published`);
  const draftStatus = statusOf(draft);
  const notFound = await readMarkdown(page);
  check(
    "blog-draft-404",
    draftStatus === 404 &&
      notFound.includes("This page is not on the site.") &&
      !notFound.includes("This draft must not ship"),
    `GET /blog/draft-not-published -> ${draftStatus}`,
  );
  draftShot = await shot(page, "draft-404", shots);
} catch (error) {
  check("blog-run", false, String(error && error.message ? error.message : error));
} finally {
  await opened.task.close();
}

return verdict({
  feature: "blog",
  base: BASE,
  indexPosts,
  currentHtml,
  crumbHtml,
  shots,
  indexShot,
  postShot,
  narrowShot,
  draftShot,
});
