import { Link } from 'react-router-dom';
import { CONTACT_EMAIL } from '../config';
import { useTheme, useTitle } from '../ui';
export default function Terms() {
  useTheme();
  useTitle('Terms & Disclaimer | AnimeLive', 'Terms of use and disclaimer for AnimeLive: no hosted video, content ownership, accuracy of information and copyright contact.');
  return (<div className="prose legal">
    <h1>Terms &amp; Disclaimer</h1>
    <p className="note">Last updated: 20 December 2026</p>

    <h2>1. Use of the site</h2>
    <p>AnimeLive is provided free of charge for personal, non-commercial use. By using the site you agree to these terms. Please do not misuse the site, attempt to disrupt it, or scrape it at a rate that affects other users.</p>

    <h2>2. No video hosting</h2>
    <p>AnimeLive does not host, upload, stream or distribute any video or other copyrighted media files. The “Where to watch” information points to licensed services and official sources only. Availability varies by country and can change without notice.</p>

    <h2>3. Content and trademarks</h2>
    <p>Anime information, titles and images are provided by AniList and belong to their respective owners, including studios, publishers and licensors. All trademarks and logos are the property of their owners. AnimeLive is an independent fan site and is not affiliated with, sponsored by or endorsed by any of them.</p>

    <h2>4. Accuracy of information</h2>
    <p>We work to keep schedules and listings accurate, but air dates, episode times and streaming availability can change. Information is provided “as is” without warranties of any kind, so please confirm details with the official service.</p>

    <h2>5. Advertising and external links</h2>
    <p>The site is supported by advertising. Ads are labelled and served by third parties; see our <Link to="/privacy">Privacy Policy</Link>. Where we use affiliate links, we may earn a commission at no extra cost to you. We are not responsible for the content of external websites.</p>

    <h2>6. Limitation of liability</h2>
    <p>To the fullest extent permitted by law, AnimeLive and its owner are not liable for any loss or damage arising from the use of, or inability to use, the site or the information on it.</p>

    <h2>7. Copyright and takedown requests</h2>
    <p>If you are a rights holder and believe content on AnimeLive infringes your rights, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the page address and details of your claim, and we will review it promptly.</p>

    <h2>8. Changes</h2>
    <p>We may update these terms from time to time. Continued use of the site after changes means you accept the updated terms.</p>
  </div>);
}
