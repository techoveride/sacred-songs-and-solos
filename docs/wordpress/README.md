# Privacy policy page templates for WordPress

Copy both `page-privacy-*.php` files into the theme root. Each is a standalone page
template (header and footer come from the theme).

| Page (slug path)                               | Template to assign                    |
|------------------------------------------------|---------------------------------------|
| /sacred-songs-and-solos/privacy-policy/        | Privacy Policy – Sacred Songs & Solos |
| /littafin-wakoki/privacy-policy/               | Privacy Policy – Littafin Waƙoƙi      |
| /privacy-policy/ (old URL used by Hausa 1.0.7) | Privacy Policy – Littafin Waƙoƙi      |

Create the parent pages `sacred-songs-and-solos` and `littafin-wakoki` first, add
`privacy-policy` as a child of each, and pick the template under Page Attributes.
Styles are scoped to `.privacy-policy` so they do not affect the rest of the theme.
