<?php
/**
 * Template Name: Privacy Policy – Sacred Songs & Solos
 *
 * Page template for the Sacred Songs & Solos privacy policy. Assign it to the page with the
 * slug "privacy-policy" under the app's parent page.
 *
 * @package hymnestry
 */

get_header();
?>

<main id="primary" class="site-main">
	<?php
	get_template_part(
		'template-parts/privacy-policy',
		null,
		array(
			'name'            => 'Sacred Songs & Solos',
			'label'           => 'English Hymn Book',
			'effective'       => '14 October 2026',
			'ads_note'        => 'Ads in this App are requested as non-personalised. If you are in the European Economic Area, the United Kingdom or Switzerland, we ask for your consent through Google’s consent form before any ads are requested, and you can change your choice at any time under <em>Settings → Ad Privacy Settings</em>.',
			'contact_screens' => '<em>Report a Bug</em>, <em>Help</em>, <em>Contribute Melodies &amp; Tunes</em>, <em>Custom Church Hymn App</em> or <em>Contact Us</em>',
			'email'           => 'hymnestryteam@outlook.com',
			'email_provider'  => 'Microsoft Outlook',
		)
	);
	?>
</main>

<?php
get_footer();
