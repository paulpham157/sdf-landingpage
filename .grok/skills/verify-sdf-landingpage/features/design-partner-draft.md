# Design-partner email draft

The design-partner page lets a visitor fill a short form and open a prefilled email draft to `design-partners@softwaredecisionfabric.tech` in their own mail app. Nothing is sent to a server. The form refuses to submit until the required fields are filled, can arrive with a plan already chosen, and offers `Copy address` as a fallback.

## Sub-features

- `partner-open` reaches the form from every entry point.
- `partner-plan` preselects the plan radio from `?plan=hosted`, `?plan=enterprise`, or `?plan=unsure`.
- `partner-required` blocks an incomplete submit and focuses the first empty required field.
- `partner-submit` hands a `mailto:` URL with subject `SDF design partner` and the filled fields to the OS, and shows the status sentence.
- `partner-copy` copies the address and relabels the button `Copied` for 2 seconds.

## How to get to it (user POV)

- Choose `Apply now` in the homepage section `Become a design partner`.
- Choose `Design partners` in the footer nav.
- Choose `Join the design-partner program` or `Talk to us` on `/pricing`.
- Choose `Become a design partner` at the end of a blog post, on `/one-pager`, on `/sample-evidence-report`, or on the 404 page.
- Type `/design-partners` directly.

## Driving it with BrowserOS neo run

Preconditions:

- `control.sh doctor` exits 0.
- No drive script exists yet. Write `drive/design-partner-draft.js` from these bullets and compose it with `control.sh script design-partner-draft`.
- The user agreed, in this task, to a mail-app window opening (`partner-submit`) and to their clipboard being overwritten (`partner-copy`). Without that, report those two sub-features as skipped with that reason.

- **Homepage entry.** From `/`, choose `Apply now`. Script: `await clickIn(page, 'region "Become a design partner"', "link", "Apply now")` and `page.waitForText("Open an email draft")`. The URL is `BASE/design-partners`.
- **Other entries.** Repeat from the footer (`await clickIn(page, 'navigation "Footer"', "link", "Design partners")`), a post (`await clickIn(page, "article", "link", "Become a design partner")`), and the 404 page (`await clickIn(page, "main", "link", "Become a design partner")`). Each lands on `BASE/design-partners`. The pricing entries are covered in `pricing.md`.
- **Plan preselect.** Load each plan URL. Script: `await page.goto(BASE + "/design-partners?plan=unsure")` then `await outerHtml(page, 'input[name="plan"]:checked')`. The checked input has `value="unsure"`. Repeat for `hosted` and `enterprise`. With no `plan` parameter, the result is empty.
- **Incomplete submit.** On `/design-partners?plan=hosted`, choose the button without filling anything. Script: `await clickIn(page, "form", "button", "Open email draft")`. The URL does not change, `(await outerHtml(page, "#partner-form :invalid")).length` is `5`, `#form-status` is empty, and `:focus` is the `name` input.
- **Fill the form.** Use obvious test values in one pass. Script: snapshot refs for `textbox "Name"`, `textbox "Work email"`, `textbox "Company"`, `textbox "Role"`, then `page.fill` each with `Verify Bot`, `verify@example.com`, `Example Co`, `QA`. Then `page.selectOption(<combobox "Coding agents you run">, "Two agents")` and `page.check(<radio "Not sure yet">)`. `(await outerHtml(page, "#partner-form :invalid")).length` is `0`.
- **Submit.** Only with the user's agreement. Script: `await clickIn(page, "form", "button", "Open email draft")` and `page.waitForText("Opening an email draft to")`. `#form-status` reads `Opening an email draft to design-partners@softwaredecisionfabric.tech. If nothing opens, use Copy address and paste it into your mail. Nothing was sent to an SDF server.`, and the OS mail app shows a draft whose body starts `SDF design-partner note` with `Name: Verify Bot`. Close that draft without sending.
- **Copy address.** Only with the user's agreement. Script: `await clickIn(page, "main", "button", "Copy address")`. Within 2 seconds the snapshot shows `button "Copied"`, or `button "Copy failed"` when the clipboard is blocked, then `Copy address` again.
- **Proof.** Call `shot` after the incomplete submit and after filling, then collect the run. For `partner-submit`, add a screenshot of the status line.

## Gotchas

- Submitting sets `window.location.href` to a `mailto:` URL. BrowserOS hands it to macOS, which opens the default mail app with a real draft on the user's machine. Never fill a real person's details.
- `Copy address` writes to the system clipboard and replaces whatever the user had copied.
- The page has two `Copy address` buttons: one under the lede and one in the footer. Scope the click to `main`, or to `contentinfo` for the footer one.
- The mailto link under the lede carries `?subject=SDF%20design%20partner`. The footer one has no subject.
- `?plan=` values other than `hosted`, `enterprise`, and `unsure` are ignored, and no radio is checked.
- The form `action` is a `mailto:` fallback for visitors without JavaScript. With JavaScript on, the click handler builds the draft and the native submit never fires.
