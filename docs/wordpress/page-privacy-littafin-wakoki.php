<?php
/**
 * Template Name: Privacy Policy – Littafin Waƙoƙi
 *
 * Page template for the Littafin Waƙoƙi privacy policy. Assign it to the page with the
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
			'name'            => 'Littafin Waƙoƙi',
			'label'           => 'Hausa Hymn Book',
			'effective'       => '13 October 2026',
			'ads_note'        => 'Depending on your settings, ads may be personalised.',
			'contact_screens' => '<em>Report a Bug</em>, <em>Help</em>, <em>Contribute a Tune</em>, <em>Custom Church App</em> or <em>Contact Us</em>',
			'email'           => 'techoveridehub@gmail.com',
			'email_provider'  => 'Google Gmail',
		)
	);
	?>
</main>

<?php
get_footer();
