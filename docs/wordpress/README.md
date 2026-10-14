# Privacy policy templates for WordPress

Copy `page-privacy-*.php` into the theme root and `template-parts/privacy-policy.php`
into the theme's `template-parts/` folder.

| Page (slug path)                              | Template to assign                         |
|-----------------------------------------------|--------------------------------------------|
| /sacred-songs-and-solos/privacy-policy/       | Privacy Policy – Sacred Songs & Solos      |
| /littafin-wakoki/privacy-policy/              | Privacy Policy – Littafin Waƙoƙi           |
| /privacy-policy/ (old URL used by Hausa 1.0.7)| Privacy Policy – Littafin Waƙoƙi           |

Create the parent pages `sacred-songs-and-solos` and `littafin-wakoki` first, then add
`privacy-policy` as a child of each, and pick the template under Page Attributes.

All shared text lives in `template-parts/privacy-policy.php`. Per-app values (name,
effective date, ads note, email, ...) are set in each `page-privacy-*.php` file.
Styles are scoped to `.privacy-policy`, so they will not affect the rest of the theme.

`get_header()` / `get_footer()` come from the theme, so these need an active theme with
`header.php` and `footer.php`.
