# Amberwood website editor

Sign in with an administrator account. Staff retain access to operations only.

## Publish a change

1. Verify the facts and image permissions with the hotel. Open Website > Homepage layout. Use Edit for section copy or Items for records such as slides, rooms and FAQs.
2. For a new homepage story, choose Add section. Enter a unique lowercase slug with hyphens, title and content. Add an optional photo. Use Pages & policies for a standalone page instead. A published custom page gets its own URL, sitemap entry and footer link.
3. Select an image or upload a JPEG, PNG or WebP up to 3.8 MB and 24 megapixels. Add descriptive alt text. Wait for the thumbnail before saving. The upload becomes public immediately, even for a draft. Adjust its focal point in Media. Save a room before attaching gallery photos in its edit screen.
4. Leave Published unchecked for a draft. Check it and save to go live. Unchecking it on an existing record takes that record offline. Original template content may reappear, including default slides when no published slides remain.
5. Use Homepage layout to hide an entire section or move it up or down. Save layout and check View public site on desktop and mobile. Layout controls override display order for arranged sections. Keep slugs stable because layout and URLs depend on them. Use Delete draft only after unpublishing.
6. To edit a page header, use the corresponding page slug (rooms, gallery, contact or reservation). The page title, content, photo and search metadata are editable. Forms continue to use the existing booking and contact workflows.

## Research and priorities

- [Shopify section controls](https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/customizing-sections) informed reusable homepage sections, reordering and reversible hiding. Next priority is a menu editor with header and footer placement and per-page section lists.
- [WordPress media library](https://wordpress.org/documentation/article/media-library-screen/) and [Google Hotel Center photography guidance](https://support.google.com/hotelprices/answer/13483115) informed reusable image selection, descriptive text and room-specific photography. Next add usage counts, search and duplicate warnings.
- [WordPress revisions](https://wordpress.org/documentation/article/revisions/) informed the recommendation to separate pending edits from live content. Prioritize authenticated preview, version comparison and restore before scheduled publishing. Current drafts do not preserve a separate published version.
- For seasonal hotel operations, add date-limited offer banners, expiration reminders and availability-aware promotion links. Keep offers separate from nightly pricing rules.
- Replace remaining advanced branding and social JSON fields with color and URL controls. Add a publication checklist for missing images, outdated contact information and broken links.

## Editing what guests see

Open Website preview and choose Edit on the current photo or text. Location links open the public page. In Media, each website photo lists its uses. Choose the use you want to change. An image shared between a homepage gallery tile and the full gallery updates in both places. The same image used in a slide or page header has a separate editor.

For built-in website content, saving with publication unchecked creates a draft. Check Publish this replacement and save to apply the change. Unpublish a built-in replacement to restore its original content. Manage saved records contains drafts and archived entries. A published entry changes immediately when saved with Published checked.

## Search visibility

Edit the SEO title and description under Pages & policies for each public page. For the homepage, use Sections → Welcome and edit the SEO fields on the published introduction. Leave fields empty for generated text. The public room title and description supply the room detail metadata. Replace sample photos and change any sample- or development-room slug before launching a real listing. Those slugs are excluded from indexing and the sitemap.

Keep the verified hotel name, address, telephone, social links and logo current in Settings. The site uses these public fields in Hotel structured data. Avoid adding unverified prices or reviews. The public sitemap is at /sitemap.xml.

## Deleting records

Use Delete beside Edit in a saved record list or open Website preview and expand Manage saved records. Check the name in the confirmation dialog. Cancel or press Escape to leave the record unchanged. Delete permanently removes the saved record. Deleting a published replacement can bring back the original website content. Use Homepage layout to hide a built-in section.

Deleting a gallery entry leaves the image in Media. Delete an unused upload separately in Media. Replace linked images and remove amenity assignments first. A room with reservations or other linked records cannot be deleted. Archive it to keep its history. Pricing changes apply to future quotes. Team members with availability access can still remove maintenance blocks.

Administrators can delete resolved contact messages after migration 202612190002_resolved_enquiries.sql is installed. Mark the message resolved and save first. Delivery history is retained. Reservation and audit history remain protected.
