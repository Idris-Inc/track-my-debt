# Architecture Rules

<!-- LOVABLE:BEGIN -->
- Flexible social links are JSON in existing content; giving accounts use flat prefixed fields so signed image renewal and one-save editing reuse existing permissions.
- GivingAccounts combines legacy and additional bank/mobile entries in one shared ScrollRow with uncropped images and complete account text so existing administrator content remains readable.
<!-- LOVABLE:END -->

- Shared ScrollRow keeps native scrollbars hidden with persistent arrow controls; opt-in automatic advancement pauses for interaction, offscreen/hidden pages and reduced motion so reading remains accessible.

- A single app-level Adventist identity rail reserves right-side space on public pages only; scroll opacity is frame-throttled and respects reduced motion, leaving page content and staff layouts unchanged.
- Governance office pages lead with office content and the shared How we serve structure, then a horizontally scrollable leader strip (cards linked by office ID, legacy slug supported). Menus derive from published offices unless explicit children exist.
- Departments and ministries share one public directory and admin list while preserving stored kinds, IDs and legacy detail URLs to avoid data loss and permission changes.
- Event registration is enabled explicitly in event content; public submissions use a validated database function, and registration details remain church-admin-only with printing restricted to the loaded report.

- Church public pages share `ChurchHeader` and live outside the `/app` staff layout so public identity stays consistent while the paused debt app remains isolated.
- Homepage search filters public destinations locally; hero slides advance every 6.5 seconds with manual/pause controls and stop for hover, focus, hidden tabs and reduced motion for accessibility.
- Church content is stored in `church_content` with public published-only reads; `/admin` manages shared slides, stories, events and page copy using independent `church_admins` permissions so debt staff roles grant no church editing rights.
- Uploaded website photos use asset pointers; admin-uploaded photos use protected Cloud storage and renewable signed URLs so public bucket settings need not change.
- Verified church administrator onboarding uses the approved email in an auth lifecycle trigger; other signups never acquire administrative privileges automatically.- Public prayer requests are insert-only for visitors; the public wall reads approved items through security-definer functions that never expose emails, so private contact details stay with church admins.
- Menu, footer, live stream and custom pages (/p/:slug) are church_content kinds; singleton kinds merge code defaults so new editable fields appear without data migrations. Visitor analytics are anonymous page_views rows readable only by church admins.
- Bilingual content: base fields hold Swahili (default), English lives in `<field>_en`; `useChurchContent` localizes via the shared `useLang` store. Admin auto-translation runs in the `translate-content` edge function, restricted to church editors.
- Church staff permissions live in `church_staff.allowed_kinds`; RLS uses `can_edit_church_kind(kind)` so staff only touch sections an admin granted.
- Gallery uploads are queued until Save and inserted as a single photo batch; leader prominence is an explicit content field, and expanded profiles stay in the page grid for readable biographies.
- Fixed public page wording uses `t(sw, en)`; `src/data/page-text.ts` lists those phrases (regenerate when adding new ones) so admins can override any of them via the singleton `pagetext` kind ("Page wording").
- Department categories (`departmentcategory`) own directory headings; departments and ministries reference them through `category`, with legacy `group` matching for existing content. One shared directory resolver powers the navigation and category-banded department listing so both stay consistent.
- Home search results (`searchlink`) and footer-only useful links (`footerlink`) are independent church_content kinds; events render inside News (/news#events) so News & Events stay one destination.
- The app-level SiteFavicon derives a padded 64px browser icon from the published site-settings logo and refreshes when its signed URL changes; no separate static emblem overrides it.
- Navigation supports cycle-safe trees by parent ID or legacy URL, with safe internal/external links shared by header/footer. History and Governance nest under About; Ministries keeps category trees and legacy URLs; staff links target `/admin`.
- Staff accounts are created/enabled/disabled through the `manage-staff` edge function (admin-only, service role); `church_staff.active` gates every staff permission check so disabled staff lose access even with a live session.
- Departments form a tree via an optional `parent` content id within each group; admin "View" opens an in-admin preview overlay instead of a new tab.
- Public inner pages share resource-page typography and image-led directory cards without a secondary navigation band; News owns the story feed while `/events/:id` renders event photos and details from the same editor-managed content.
- The homepage All Things New flip panel uses the `newsection` singleton for its static content and the existing story feed for its independently scrollable face.
- Public floating promotions rotate published entries every 15 seconds with manual navigation in one app-level overlay to avoid stacked ads; dismissal lasts 60 seconds across navigation, staff/auth pages are excluded, and validated JSON animation sequences repeat with per-step seconds while respecting reduced motion and interaction pauses.

- Built-in information pages use singleton church_content kinds and the shared editor; all singleton kinds can be created from admin when absent, so fallback page content remains manageable without seeding or permission bypasses.
- Event registration forms are admin-designed via the `registrationfield` content kind; core keys (full_name, email, phone, church, notes) map to the register_for_event parameters and extra answers are folded into notes so the admin report and printing need no schema change. `mergeRegistrationDefaults` backfills any unsaved core field so a partial saved set never shrinks the public form.
- The /admin area opens on a card-based Dashboard overview; editing a content item swaps the section's card grid for the editor with a Back button, so keep new sections compatible with both layouts.
- Careers is the singleton `careers` kind with a `careersOpen` yes/no switch (unpublishing would fall back to defaults); vacancies are the optional `job` kind.
