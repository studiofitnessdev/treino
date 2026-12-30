# Launch
Putting it online on GitHub Pages, on the same account as fitness reports. Everything here is free and needs no domain.

## L-01 · Publish on GitHub Pages
status: doing
needs: F-01, F-03
size: M

Same account as fitness reports, different path. Can be done early with an empty page.

- [ ] GitHub Action tests on every push, and publishes when someone presses "Run workflow"
- [ ] Both addresses open, including after a refresh
- [x] Failed tests stop the publish
- [ ] Steps to go back to the previous version written down and tried

`publish.yml` is ready and has never run. It needs F-05 and the two settings written at its top.

## L-02 · Stop fitness reports from deleting our saved files
status: todo
needs: L-01
size: S

Both apps share the address `studiofitnessdev.github.io`, so they share browser storage. In `fitnessreports/sw.js`, `dropOldCaches` deletes every cache that isn't its own, which would wipe the student app's offline files.

- [ ] Fitness reports deletes only caches that start with `sf-`
- [ ] Its README "kill switch" gets the same fix
- [ ] Our caches and saved data use their own prefix, and we never clear everything
- [ ] Both apps tested on the same phone

## L-03 · Offline files and updates
status: todo
needs: L-01, L-02
size: M

- [ ] App opens from the phone at once, and updates in the background
- [ ] An update never reloads in the middle of a workout or an unsent plan
- [ ] Student and teacher apps install as separate apps
- [ ] Kill switch written down

The app already opens without signal, tested on a computer.

## L-04 · Security check before launch
status: todo
labels: security
needs: F-08, S-24, T-21
size: M

- [ ] All F-07 tests pass on the real project
- [ ] No secret key in the published files or the repo history
- [ ] `npm run test:live` finds nothing open. It is a harmless look from outside; `test:db` erases data and only runs locally
- [ ] Decide: keep the address shared with fitness reports, or use another one. A script bug there could read a login here
- [ ] Try to read data with the public key and no login
- [ ] Try as a student to read others and to become staff
- [x] Browser security policy limits scripts to our own; a hole in one app could reach the other, since they share an address

## L-05 · Automatic backups
status: todo
labels: security
needs: F-06
size: M

The free Supabase plan doesn't include automatic backups; confirm this when setting it up.

- [ ] Weekly encrypted copy of the database, kept somewhere private
- [ ] Restore tried once, from start to finish

## L-06 · Keep Supabase awake
status: todo
needs: F-05
size: S

Free projects pause after a week with little activity. Daily use avoids it, but the weeks before launch and holidays may not.

- [ ] A small scheduled request a few times a week, for example a free Cloudflare Worker
- [ ] Notice if the project pauses, and steps to wake it up

## L-07 · Watch errors and limits
status: todo
needs: L-01
size: S

- [ ] App errors are recorded without personal data
- [ ] Monthly look at database size and traffic

## L-08 · Move animations to Cloudflare, only if needed
status: todo
labels: only if needed
needs: F-12, L-07
size: M

Do this if traffic gets close to GitHub Pages' 100 GB a month or the site gets near 1 GB. Cloudflare serves static files free with no traffic limit, up to 20,000 files of 25 MB each, and gives a free address, so no domain is needed. Avoid R2's `r2.dev` address: Cloudflare says it isn't for production.

- [ ] Traffic measured first
- [ ] Files uploaded as static assets
- [ ] Media address changed in one setting

## L-09 · Try on real phones
status: todo
needs: L-03, S-26
size: M

- [ ] Android Chrome and iPhone Safari, installed and in the browser
- [ ] Opened from a WhatsApp link, where most students arrive
- [ ] A full workout with the signal turned off halfway
- [ ] Teacher panel on the gym's computer

## L-10 · Trial with a few students
status: todo
labels: owner
needs: L-04, L-05, L-09, S-27, T-18, T-24
size: M

- [ ] One teacher and about five students for a week
- [ ] Old app stays available meanwhile
- [ ] Fix what they find

## L-11 · Create everyone's login
status: todo
labels: owner, data
needs: L-10, F-15
size: M

- [ ] Accounts and plans for all active students, checked by a teacher
- [ ] WhatsApp message with address, login and how to install
- [ ] One-page guide for teachers and the front desk

## L-12 · Switch over
status: todo
labels: owner
needs: L-11
size: S

- [ ] Quiet day chosen, with someone at the gym to help
- [ ] Old app shows a link to the new one

## L-13 · Turn off the old app
status: todo
labels: security, owner
needs: L-12
size: S

- [ ] Final copy of anything still needed, such as teachers' notes
- [ ] Old keys and logins cancelled
- [ ] Old student app and panel taken offline

## L-14 · Own domain, if the gym gets one
status: todo
labels: only if needed, owner
needs: L-12
size: S

Not needed to launch. Changing the address logs everyone out and loses unsent offline data, so plan the day.

- [ ] Domain pointed at GitHub Pages, with the old address redirecting
- [ ] Everyone told to install it again
