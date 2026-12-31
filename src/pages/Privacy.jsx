import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../config';
import { useTheme, useTitle } from '../ui';
export default function Privacy() {
  useTheme();
  useTitle('Privacy Policy | AnimeLive', 'How AnimeLive handles information, cookies and Google advertising, and the choices available to you.');
  return (<div className="prose legal">
    <h1>Privacy Policy</h1>
    <p className="note">Last updated: 23 December 2026</p>
    <p>This policy explains what information is handled when you visit animelive.cc (“AnimeLive”, “we”, “us”), how it is used, and the choices you have. By using the site you agree to this policy.</p>

    <h2>1. Information we collect</h2>
    <p>AnimeLive has no accounts, sign-ups or comment forms, and we do not ask you for personal information such as your name or address. If you email us, we receive your email address and message and use them only to reply.</p>
    <p>Like most websites, our hosting provider (Cloudflare) processes technical data needed to deliver and secure the site, such as IP address, browser type, device type and pages requested.</p>

    <h2>2. Data stored in your browser</h2>
    <p>The site stores small amounts of non-personal data in your browser, for example cached anime listings (to load pages faster) and display preferences. You can clear this at any time in your browser settings.</p>

    <p>We use Google Tag Manager to load measurement and advertising tags. We may also show banners from other advertising networks, which can use cookies or similar technology to deliver and measure their ads.</p>
    <h2>3. Cookies and advertising</h2>
    <p>We use Google AdSense to display advertisements, which helps keep AnimeLive free. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites.</p>
    <p>Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to AnimeLive and/or other sites on the Internet. Google may also use identifiers such as the IP address and device information for ad delivery, measurement and fraud prevention.</p>
    <p>You can opt out of personalised advertising in <a href="https://adssettings.google.com" rel="noopener noreferrer">Google Ads Settings</a>. You can also opt out of some third-party vendors' use of cookies for personalised advertising at <a href="https://www.aboutads.info" rel="noopener noreferrer">aboutads.info</a>. To learn how Google uses data from sites that use its services, see <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">policies.google.com/technologies/partner-sites</a>.</p>
    <p>Visitors in the European Economic Area, the United Kingdom and Switzerland are shown a consent message so that you can choose whether to allow cookies for personalised advertising.</p>

    <h2>4. Third-party services</h2>
    <p>To show anime information, your browser requests data directly from the <a href="https://anilist.co" rel="noopener noreferrer">AniList</a> API, and images are loaded from AniList's servers. If AniList is unavailable, manga information is requested from Kitsu (kitsu.app) instead. Pages of the free Pepper&amp;Carrot comic are loaded from peppercarrot.com, classic comic scans and cartoons from the Internet Archive (archive.org), comic and movie summaries and pictures from Wikipedia and Wikidata, and movie trailers from YouTube (only when you press play). These providers may receive your IP address as part of the request and handle it under their own privacy policies. Links to streaming services and other sites are provided for convenience; we are not responsible for their content or privacy practices.</p>

    <h2>5. How we use information</h2>
    <p>Information is used only to operate, secure and improve the site, to show advertising, and to respond to messages sent to us. We do not sell personal information.</p>

    <h2>6. Your rights and choices</h2>
    <p>Depending on where you live (for example under the GDPR or the California Consumer Privacy Act) you may have the right to access, correct or delete personal information, or to object to certain processing. Because we do not maintain user accounts, we hold little or no personal data ourselves; contact us and we will help with any request.</p>

    <h2>7. Children's privacy</h2>
    <p>AnimeLive is not directed at children under 13 and we do not knowingly collect personal information from them.</p>

    <h2>8. Changes to this policy</h2>
    <p>We may update this policy from time to time. The “Last updated” date above shows when it last changed.</p>

    <h2>9. Contact</h2>
    <p>Questions about this policy: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. See also our <Link to="/terms">Terms &amp; Disclaimer</Link>.</p>
  </div>);
}
