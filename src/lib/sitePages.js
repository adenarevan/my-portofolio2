import { copy, profile } from '../components/portfolioContent.js';

export function sitePage(kind, language = 'id') {
  const t = copy[language];
  const en = language === 'en';
  const about = kind === 'about';
  return {
    title: about ? (en ? 'About Adena' : 'Tentang Adena') : (en ? 'Contact Adena' : 'Hubungi Adena'),
    description: about
      ? (en ? `${profile.name}, a full-stack web developer in Jakarta. Learn about the person, projects and writing behind this site.` : `${profile.name}, full-stack web developer di Jakarta. Kenali pengelola, proyek, dan tulisan di balik situs ini.`)
      : (en ? `Contact ${profile.name} for web development, collaboration or an article correction via email or WhatsApp.` : `Hubungi ${profile.name} untuk pengembangan web, kolaborasi, atau koreksi artikel melalui email dan WhatsApp.`),
    intro: about ? t.aboutStatement : t.contactDescription,
    action: about ? (en ? 'Get in touch' : 'Hubungi saya') : (en ? 'Write an email' : 'Tulis email'),
    actionUrl: about ? '/contact' : `mailto:${profile.email}`,
    ownerHeading: about ? (en ? 'The person behind the site' : 'Di balik situs ini') : (en ? 'A conversation starts here' : 'Mulai dari percakapan'),
    ownerText: about ? t.aboutDescription : (en ? `This site is managed by ${profile.name}, a full-stack web developer based in Jakarta, Indonesia. Contact me directly using the channels below.` : `Situs ini dikelola oleh ${profile.name}, full-stack web developer yang berbasis di Jakarta, Indonesia. Anda dapat menghubungi saya langsung melalui kanal berikut.`),
    siteHeading: en ? 'Projects and writing' : 'Proyek dan tulisan',
    siteText: en ? 'This site brings together my development portfolio and blog. For questions about a project, collaboration, or a correction to a published article, please use the contact page. Include the article URL when requesting a correction.' : 'Situs ini memuat portofolio pengembangan web dan blog yang saya kelola. Untuk pertanyaan proyek, kolaborasi, atau koreksi tulisan yang telah dipublikasikan, gunakan halaman kontak. Sertakan URL artikel ketika menyampaikan koreksi.',
    contactHeading: en ? 'What would you like to discuss?' : 'Apa yang ingin dibicarakan?',
    message: en ? 'Your message' : 'Pesan Anda',
    placeholder: en ? 'Tell me about your project, or include the URL of the article you want to discuss.' : 'Ceritakan kebutuhan proyek Anda, atau sertakan URL artikel yang ingin dibahas.',
    submit: en ? 'Open email draft' : 'Buka draf email',
    formNote: en ? 'Your message opens in your email app, ready for you to review and send.' : 'Pesan dibuka sebagai draf di aplikasi email Anda untuk diperiksa dan dikirim.',
    workHeading: en ? 'Selected projects' : 'Beberapa proyek',
    seeProject: en ? 'Visit project' : 'Lihat proyek',
    location: en ? 'Based in Jakarta, Indonesia' : 'Berbasis di Jakarta, Indonesia',
    portraitAlt: t.portraitAlt,
    about: en ? 'About' : 'Tentang',
    contact: en ? 'Contact' : 'Kontak',
    portfolio: en ? 'Portfolio' : 'Portofolio',
    privacy: en ? 'Privacy policy' : 'Kebijakan privasi',
    editorialHeading: en ? 'How the blog is managed' : 'Cara pengelolaan blog',
    editorialText: en ? 'The blog covers general news alongside this development portfolio. The bot prepares drafts from the cited sources; new articles are published through the editor after curation. AI-assisted articles carry a disclosure. For corrections, send the article URL and supporting references through the contact page.' : 'Blog ini membahas berita umum di samping portofolio pengembangan web. Bot menyiapkan draf dari sumber yang dicantumkan; artikel baru dipublikasikan melalui editor setelah kurasi. Artikel berbantuan AI diberi keterangan. Untuk koreksi, kirim URL artikel dan rujukan pendukung melalui halaman kontak.',
  };
}
