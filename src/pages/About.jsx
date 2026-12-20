import { CONTACT_EMAIL } from '../config';
import { useTheme, useTitle } from '../ui';
export default function About() {
  useTheme();
  useTitle('About, Privacy Policy & Contact | AnimeLive', 'About AnimeLive, how we handle data and cookies, affiliate disclosure and how to contact us.');
  return (<div className="prose">
    <h1>About, privacy &amp; contact</h1>
    <h2>About</h2>
    <p>AnimeLive is an unofficial fan site with the daily anime airing schedule, trending anime and a personality quiz. We do not host, stream or link to pirated video. The “Where to watch” section only lists legal services and official links.</p>
    <h2>Data sources</h2>
    <p>Anime information and images come from the <a href="https://anilist.co" rel="noopener noreferrer">AniList</a> API. All titles, images and trademarks belong to their owners. This site is not affiliated with or endorsed by AniList or any streaming service.</p>
    <h2>Privacy policy</h2>
    <p>We do not ask you to create an account and we do not collect personal information ourselves. Your browser may store temporary data (such as your region choice) to make the site faster. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the Internet. Third-party services such as analytics tools may also use cookies to measure traffic. You can opt out of personalized advertising at <a href="https://adssettings.google.com" rel="noopener noreferrer">Google Ads Settings</a> or at <a href="https://www.aboutads.info" rel="noopener noreferrer">aboutads.info</a>, and you can block cookies in your browser settings.</p>
    <h2>Affiliate disclosure</h2>
    <p>Some links, such as shop buttons, are affiliate links. If you buy through them we may earn a commission at no extra cost to you.</p>
    <h2>Contact</h2>
    <p>Email: <b>{CONTACT_EMAIL}</b></p>
  </div>);
}
