# Tasks

## 1. Featured media

- [ ] 1.1 Render `featured_media` on article cards with stable 16:9 layout and alt text; verify seed posts show images and media-less posts do not break.
- [ ] 1.2 Render the featured image on the article detail hero with reserved dimensions; verify no CLS regression.
- [ ] 1.3 Add a single-select media picker to the editor using `/api/proxy/admin/media`, send `featured_media_id`, and support clearing it.

## 2. Admin pagination

- [ ] 2.1 Add pagination controls to the admin posts page using response `meta`; verify filters reset to page 1.
- [ ] 2.2 Add pagination controls to the admin comments page; verify pending/approved/spam filters paginate.

## 3. Tag safety

- [ ] 3.1 Remove tag links from public cards/detail and make `/tag/[slug]` return a clear not-found/empty state until tags exist; verify no all-posts archive is served.

## 4. Verification

- [ ] 4.1 Run `npm run lint` and `npm run build`; verify pass.
- [ ] 4.2 Manually verify images, picker save/clear, admin pagination, and tag route behavior against 8080/3000.

## Workflow follow-up

- Archive the change with `openspec archive content-ux-gaps` after review.
