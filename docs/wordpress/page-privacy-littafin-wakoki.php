<?php
/**
 * Template Name: Privacy Policy – Littafin Waƙoƙi
 *
 * Assign this template to the standalone privacy policy page (see README).
 * Header and footer come from the active theme.
 */

get_header();
?>

<style>
.privacy-policy {
      --bg: #ffffff;
      --text: #1f2937;
      --muted: #5b6472;
      --accent: #2e7d32;
      --border: #e3e7eb;
      --panel: #f4f8f4;
    }
    @media (prefers-color-scheme: dark) {
      .privacy-policy {
        --bg: #121412;
        --text: #e6e9e6;
        --muted: #a3aba3;
        --accent: #81c784;
        --border: #2c312c;
        --panel: #1a1f1a;
      }
    }
    .privacy-policy {
      max-width: 760px;
      margin: 0 auto;
      padding: 32px 16px 64px;
      color: var(--text);
      background: var(--bg);
      font: 16px/1.65 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", sans-serif;
    }
    .privacy-policy *, .privacy-policy *::before, .privacy-policy *::after { box-sizing: border-box; }

    .privacy-policy h1 {
      font-size: 1.9rem;
      line-height: 1.25;
      margin: 0 0 4px;
    }

    .privacy-policy h2 {
      font-size: 1.25rem;
      margin: 40px 0 8px;
      color: var(--accent);
    }

    .privacy-policy h3 {
      font-size: 1.05rem;
      margin: 24px 0 4px;
    }

    .privacy-policy p,
    .privacy-policy ul {
      margin: 0 0 14px;
    }

    .privacy-policy ul {
      padding-left: 22px;
    }

    .privacy-policy li {
      margin-bottom: 6px;
    }

    .privacy-policy a {
      color: var(--accent);
    }

    .privacy-policy .meta {
      color: var(--muted);
      margin-bottom: 24px;
    }

    .privacy-policy .summary {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px 20px;
    }

    .privacy-policy .summary ul {
      margin: 0;
    }

    .privacy-policy table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0 16px;
      font-size: 0.95rem;
    }

    .privacy-policy th,
    .privacy-policy td {
      text-align: left;
      vertical-align: top;
      padding: 10px 8px;
      border-bottom: 1px solid var(--border);
    }

    .privacy-policy th {
      color: var(--muted);
      font-weight: 600;
    }

    .privacy-policy .table-wrap {
      overflow-x: auto;
    }

    .privacy-policy footer {
      margin-top: 48px;
      color: var(--muted);
      font-size: 0.9rem;
    }
</style>

<main id="primary" class="site-main">
<div class="privacy-policy">
<h1>Privacy Policy</h1>
<p class="meta">Littafin Waƙoƙi (Hausa Hymn Book) · Effective date: 15 October 2026</p>

<p>This Privacy Policy explains how Hymnestry (“we”, “us”, “our”), operated by TechOveride in Abuja, Nigeria,
  handles information when you use the <strong>Littafin Waƙoƙi</strong> mobile app (the “App”). We built the App to
  help people worship, and we collect as little information as we can.</p>

<div class="summary">
  <ul>
    <li>You do not need an account, and we never ask for your name, phone number or location.</li>
    <li>Your favourites, songs you compose and reading settings stay on your device.</li>
    <li>The free version shows ads from Google AdMob, which uses your device’s advertising ID.</li>
    <li>We use Google Firebase to understand app usage and deliver updates.</li>
    <li>Purchases are handled entirely by Google Play; we never see your payment details.</li>
    <li>We do not sell your personal information.</li>
  </ul>
</div>

<h2>1. Information stored only on your device</h2>
<p>The following stays on your phone and is never sent to us:</p>
<ul>
  <li>Hymns you mark as favourites.</li>
  <li>Songs you compose or add in the App.</li>
  <li>Your settings, such as font size, colours, theme, night mode and “keep screen awake”.</li>
  <li>Whether you have purchased Pro (so ads stay off).</li>
</ul>
<p>This information is deleted when you uninstall the App or clear its data.</p>

<h2>2. Information collected automatically</h2>

<h3>Advertising (Google AdMob)</h3>
<p>If you use the free version, the App shows ads from Google AdMob. To show and measure ads, and to prevent fraud,
  Google may collect your device’s advertising ID, IP address, device and app information, and how you interact with
  ads. The App requests non-personalised ads, which are based on general context rather than your browsing
  history. See <a
    href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses
    information from apps that use its services</a>.</p>
<p>If you are in the European Economic Area, the United Kingdom or Switzerland, the App asks for your consent
  using Google’s consent form before any ads are loaded. You can change your choice at any time from
  <em>Ad Privacy Settings</em> in the App’s menu.</p>
<p>You can also reset or delete your advertising ID in your Android settings under
  <em>Settings → Privacy → Ads</em>. Buying Pro removes ads from the App.</p>

<h3>App analytics and configuration (Google Firebase)</h3>
<p>We use Firebase Analytics to understand, in aggregate, how the App is used (for example, which screens are opened
  and how often the App crashes or is updated). Firebase may collect a device-specific app instance ID, device
  model, operating system, app version, approximate country and usage events. We do not use it to identify you
  personally.</p>
<p>We use Firebase Remote Config to deliver settings, such as the latest app version and the address for hymn
  updates, without you needing to download a new version of the App.</p>
<p>See the <a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener">Firebase privacy
    information</a> and the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google
    Privacy Policy</a>.</p>

<h3>Hymn updates</h3>
<p>The App periodically downloads corrections and new hymns from our server at
  <strong>hymnestry.techoveridehub.com</strong>. Like any website, our server may briefly record technical
  information such as your IP address and the time of the request. We use this only to deliver and secure the
  service.</p>

<h3>App updates</h3>
<p>The App uses Google Play’s in-app update service to tell you when a new version is available. This is handled by
  Google Play.</p>

<h2>3. Information you choose to send us</h2>
<p>When you use <em>Report a Bug</em>, <em>Help</em>, <em>Contribute a Tune</em>, <em>Custom Church App</em> or <em>Contact Us</em>, the App opens your own email app with a message addressed to us. Nothing is sent unless you
  press send. We receive:</p>
<ul>
  <li>your email address and anything you write or attach, including any screenshots or photos you choose to add to a bug report (up to 3 images, resized and compressed on your device first);</li>
  <li>for bug reports, basic diagnostic details added to the message: your platform (e.g. Android), app version,
    whether night mode is on, the active theme and the time of the report. You can see and remove these before
    sending.</li>
</ul>
<p>We use these emails only to reply to you, fix problems and improve the App.</p>

<h2>4. Purchases</h2>
<p>The optional <strong>Littafin Waƙoƙi Pro</strong> upgrade is sold through Google Play Billing. Google processes
  your payment under the <a
    href="https://payments.google.com/payments/apis-secure/u/0/get_legal_document?ldo=0&amp;ldt=privacynotice"
    target="_blank" rel="noopener">Google Payments Privacy Notice</a>. We receive only confirmation that the
  purchase was made; we never receive your card or bank details. Your purchase is linked to your Google account:
  the App checks your past Google Play purchases when it starts or returns to the foreground, so Pro is restored
  automatically on a new device, and you can also use <em>Restore Purchases</em>. Promo codes are redeemed in the
  Google Play Store.</p>

<h2>5. How we use information</h2>
<ul>
  <li>To provide the App and its features, including hymn and app updates.</li>
  <li>To show ads in the free version.</li>
  <li>To understand usage, fix crashes and improve the App.</li>
  <li>To respond to your messages and requests.</li>
</ul>

<h2>6. Sharing</h2>
<p>We do not sell or rent your personal information. Information is shared only with the service providers listed
  below, who process it on our behalf or under their own privacy policies, or when required by law.</p>
<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>Provider</th>
        <th>Purpose</th>
        <th>Data involved</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Google AdMob</td>
        <td>Showing and measuring ads</td>
        <td>Advertising ID, IP address, device and ad interaction data</td>
      </tr>
      <tr>
        <td>Google Firebase</td>
        <td>Analytics and remote configuration</td>
        <td>App instance ID, device and usage data</td>
      </tr>
      <tr>
        <td>Google Play</td>
        <td>Purchases and app updates</td>
        <td>Purchase and account information held by Google</td>
      </tr>
      <tr>
        <td>Our web host</td>
        <td>Delivering hymn updates</td>
        <td>IP address and request time</td>
      </tr>
      <tr>
        <td>Your email provider and ours (Google Gmail)</td>
        <td>Messages you send us</td>
        <td>The contents of your email</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>7. Data retention</h2>
<p>Data on your device stays until you delete it or uninstall the App. Analytics data is kept by Firebase for the
  period set in our Firebase settings, after which it is deleted. Emails are kept for as long as needed to help you
  and then deleted. Google AdMob and Google Play keep data according to Google’s own policies.</p>

<h2>8. Security</h2>
<p>Information sent between the App and Google or our server uses encrypted connections (HTTPS). No method of
  transmission or storage is perfectly secure, but we take reasonable steps to protect information.</p>

<h2>9. Children</h2>
<p>The App is a hymn book suitable for all ages, but it is not directed at children under 13, and we do not
  knowingly collect personal information from children. If you believe a child has sent us personal information,
  please contact us and we will delete it.</p>

<h2>10. Your rights</h2>
<p>Depending on where you live, including under the Nigeria Data Protection Act 2023 and the EU/UK GDPR, you may
  have the right to access, correct, delete or object to the use of your personal information, and to complain to
  your data protection authority (in Nigeria, the Nigeria Data Protection Commission). Because the App has no
  accounts, most information is on your device and you control it directly:</p>
<ul>
  <li><strong>Delete app data:</strong> clear the App’s storage or uninstall it.</li>
  <li><strong>Advertising:</strong> change your ad consent in <em>Ad Privacy Settings</em> (where it applies), or
    reset your advertising ID in Android settings.</li>
  <li><strong>Emails and other requests:</strong> contact us using the details below.</li>
</ul>

<h2>11. Changes to this policy</h2>
<p>We may update this Privacy Policy from time to time. We will post the new version on this page and change the
  effective date above. Significant changes may also be announced in the App.</p>

<h2>12. Contact us</h2>
<p>Hymnestry (TechOveride)<br>
  Abuja, FCT, Nigeria<br>
  Email: <a href="mailto:techoveridehub@gmail.com">techoveridehub@gmail.com</a></p>

<footer>© 2026 Hymnestry Apps · TechOveride</footer>

  
</div>
</main>

<?php
get_footer();
