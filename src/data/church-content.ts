import { useEffect, useSyncExternalStore } from 'react';
import { pageText } from './page-text';
import { governanceDefaults } from './governance-defaults';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import group from '@/assets/DSC04263.jpg.asset.json';
import speaker from '@/assets/DSC04294.jpg.asset.json';
import meeting from '@/assets/DSC04274.jpg.asset.json';
import preacher from '@/assets/DSC04276.jpg.asset.json';
import discussion from '@/assets/DSC04228.jpg.asset.json';
import participant from '@/assets/DSC04277.jpg.asset.json';
import report from '@/assets/DSC04312.jpg.asset.json';
import lightMode from '@/assets/light_mode_official.jpg.asset.json';

export const photos = { group: group.url, speaker: speaker.url, meeting: meeting.url, preacher: preacher.url, discussion: discussion.url, participant: participant.url, report: report.url };
export type ContentData = Record<string, string>;
export type ContentItem = { id: string; kind: string; data: ContentData; position: number; published: boolean };
export const defaults: ContentItem[] = [
  ...governanceDefaults.map((data, position) => ({ id: `governance-${data.slug}`, kind: 'governance', position, published: true, data })),
  { id: 'light-mode-promotion', kind: 'promotion', position: 0, published: true, data: { title: 'Light Mode', title_en: 'Light Mode', eyebrow: 'Gundua', eyebrow_en: 'Discover', text: 'Shiriki imani yako mtandaoni pamoja na Generation LightMode.', text_en: 'Share your faith online with Generation LightMode.', image: lightMode.url, href: 'https://lightmode.ecd.adventist.org/', label: 'Gundua Light Mode', label_en: 'Explore Light Mode', animation: 'slide' } },
  { id: 'newsection', kind: 'newsection', position: 0, published: true, data: { title: 'Yote Yamekuwa Mapya', title_en: 'All Things New', eyebrow: 'IMANI · TUMAINI · UTUME', eyebrow_en: 'FAITH · HOPE · MISSION', heading: 'Maisha mapya katika Kristo', heading_en: 'New life in Christ', text: 'Tukiwa pamoja katika imani, tunashiriki tumaini la Yesu.', text_en: 'Together in faith, we share the hope of Jesus.', body: '', image: photos.discussion, label: 'Gundua mapya', label_en: 'Discover what’s new', button: 'Gundua imani yetu', button_en: 'Explore our faith', href: '/about', feedTitle: 'Habari kutoka Field', feedTitle_en: 'Updates from the Field' } },
  ...[['yes', 'Uongozi mkuu', 'Top leadership'], ['no', 'Viongozi wa huduma', 'Ministry leadership']].map(([slug, title, title_en], position) => ({ id: `leadergroup-${slug}`, kind: 'leadergroup', position, published: true, data: { slug, title, title_en } })),
  ...[['administration', 'Utawala', 'Administration'], ['ministries', 'Huduma', 'Ministries'], ['services', 'Huduma za Usaidizi', 'Services'], ['affiliates', 'Taasisi Shirikishi', 'Affiliates']].map(([slug, title, title_en], position) => ({ id: `category-${slug}`, kind: 'departmentcategory', position, published: true, data: { slug, title, title_en, legacyGroup: title } })),
  ...[
    { image: photos.group, alt: 'A group gathered at a church meeting', eyebrow: 'Karibu · Welcome home', title: 'East-Coastal Tanzania Field (ECF)', text: 'Sharing hope along the Indian Ocean coast.', label: 'Discover our mission', href: '/about', caption: 'A community of faith. A life of service.', detail: 'Worship, belong and grow with us.' },
    { image: photos.speaker, alt: 'A speaker presenting at a church meeting', eyebrow: 'Faith in action', title: 'Together in faith. United in mission.', text: 'Growing as disciples and sharing the hope of Jesus.', label: 'Stories from the Field', href: '/news', caption: 'Faith, fellowship and mission.', detail: 'Life across our Field.' },
    { image: photos.meeting, alt: 'Participants listening at a church meeting', eyebrow: 'Connect · Grow · Serve', title: 'A place to belong. A purpose to share.', text: 'Coming together to listen, learn and serve.', label: 'Explore our ministries', href: '/#ministries', caption: 'Growing together in God’s word.', detail: 'A shared calling to serve.' },
  ].map((data, position) => ({ id: `slide-${position}`, kind: 'slide', data, position, published: true })),
  ...[
    { image: photos.speaker, category: 'Field life', date: '', title: 'Faith, fellowship and a shared mission', text: 'Moments from a church gathering.', body: 'A glimpse of church life through the photographs shared with ECF.' },
    { image: photos.group, category: 'Community', date: '', title: 'Coming together as a community of faith', text: 'Together in worship and fellowship.', body: 'Members gathered at a church meeting, sharing a moment of fellowship.' },
    { image: photos.preacher, category: 'Worship', date: '', title: 'Sharing the Word and the hope of Jesus', text: 'A moment of reflection and encouragement.', body: 'A speaker shares a message with those gathered at church.' },
    { image: photos.report, category: 'Field life', date: '', title: 'Listening, learning and looking ahead', text: 'Conversations that connect our church community.', body: 'A presentation during a church meeting.' },
  ].map((data, position) => ({ id: `story-${position}`, kind: 'story', data, position, published: true })),
  ...[
    { day: '18', month: 'OCT', title: 'Field Youth Congress', place: 'Dar es Salaam' },
    { day: '01', month: 'NOV', title: 'Women’s Ministry Retreat', place: 'Tanga' },
    { day: '22', month: 'NOV', title: 'Coastal Evangelism Launch', place: 'Lindi' },
  ].map((data, position) => ({ id: `event-${position}`, kind: 'event', data, position, published: true })),
  { id: 'about', kind: 'about', position: 0, published: true, data: { title: 'East-Coastal Tanzania Field', text: 'A family of Seventh-day Adventist believers sharing hope through worship, health, education and service.', mission: 'Make disciples who reflect Christ in every coastal town.', image: photos.group, secondaryImage: photos.discussion } },
  { id: 'home', kind: 'home', position: 0, published: true, data: { aboutTitle: 'Reflecting Christ in every coastal community.', aboutText: 'Together we worship on the Sabbath, care for our communities and prepare for the soon return of Jesus.', aboutImage: photos.participant, worshipImage: photos.preacher, faithImage: photos.group, faithTitle: 'Searching for something more?', faithText: 'Find Jesus in the Seventh-day Adventist Church.', givingTitle: 'Your giving carries hope further.', givingText: 'Faithful stewardship supports worship, ministry and community service.', searchTitle: 'Unatafuta nini?', searchTitle_en: 'What are you looking for?', spotlightEyebrow: 'IMANI KWA VITENDO', spotlightEyebrow_en: 'FAITH IN ACTION', spotlightTitle: 'Habari kuu kutoka Field', spotlightTitle_en: 'Spotlight from the Field', ministriesEyebrow: 'KUA · UNGANA · HUDUMU', ministriesEyebrow_en: 'GROW · CONNECT · SERVE', ministriesTitle: 'Gundua huduma zetu', ministriesTitle_en: 'Explore our ministries', ministriesText: 'Mahali kwa kila kizazi kukua katika imani na kushiriki karama zao. Pamoja, tunatenda upendo wa Kristo.', ministriesText_en: 'A place for every generation to grow in faith and share their gifts. Together, we put the love of Christ into practice.', aboutEyebrow: 'IMANI MOJA. UTUME MMOJA.', aboutEyebrow_en: 'ONE FAITH. ONE MISSION.', aboutButton: 'Sisi ni nani', aboutButton_en: 'Who we are', latestTitle: 'Habari mpya kutoka East-Coastal Tanzania Field', latestTitle_en: 'The Latest from East-Coastal Tanzania Field', worshipTitle: 'Jiunge na ibada ya Sabato', worshipTitle_en: 'Join Sabbath worship', worshipText: 'Wakati wa kutulia, kuabudu na kukua pamoja katika neno la Mungu.', worshipText_en: 'A time to pause, worship and grow together in God’s word.', givingButton: 'Jifunze kuhusu uwakili', givingButton_en: 'Explore stewardship', givingLink: 'https://www.adventist.org/stewardship/' } },
  ...[['Kuhusu', 'About', '/about'], ['Viongozi', 'Team', '/team'], ['Habari na Matukio', 'News & Events', '/news'], ['Idara', 'Departments', '/departments'], ['Picha', 'Gallery', '/gallery'], ['Makanisa', 'Churches', '/churches'], ['Toa', 'Give', '/#give']].map(([title, title_en, href], position) => ({ id: `nav-${position}`, kind: 'nav', position, published: true, data: { title, title_en, href } })),
  { id: 'footer', kind: 'footer', position: 0, published: true, data: { title: 'East-Coastal Tanzania Field', subtitle: 'Seventh-day Adventist Church', text: 'Tukishiriki imani, tumaini na ukamilifu.', text_en: 'Sharing faith, hope and wholeness.', address: 'East-Coastal Tanzania Field, Dar es Salaam, Tanzania', phone: '', email: '', facebook: '', youtube: '', instagram: '', x: '', whatsapp: '' } },
  ...[['Tafuta kanisa', 'Find a church', '/churches', 'map'], ['Ibada ya Sabato', 'Sabbath worship', '/live', 'play'], ['Matukio yajayo', 'Upcoming events', '/news#events', 'calendar'], ['Zaka na sadaka', 'Tithes & offerings', '/#give', 'heart']].map(([title, title_en, href, icon], position) => ({ id: `shortcut-${position}`, kind: 'shortcut', position, published: true, data: { title, title_en, href, icon, image: '' } })),
  ...[['Pata majibu', 'Find answers', 'https://www.adventist.org/jesus/'], ['Elewa Biblia', 'Understand the Bible', 'https://www.adventist.org/bible/'], ['Waadventista wanaamini nini?', 'What do Adventists believe?', 'https://www.adventist.org/beliefs/'], ['Omba maombi', 'Ask for prayer', '/#prayer']].map(([title, title_en, href], position) => ({ id: `faith-${position}`, kind: 'faithlink', position, published: true, data: { title, title_en, href } })),
  ...['One Voice 27', 'I Will Go', 'Hope Channel', 'Adventist Mission'].map((title, position) => ({ id: `partner-${position}`, kind: 'partner', position, published: true, data: { title, image: '', href: '' } })),
  { id: 'live', kind: 'live', position: 0, published: true, data: { title: 'Ibada ya Sabato mubashara', title_en: 'Sabbath worship live', buttonLabel: 'Tazama Mubashara', buttonLabel_en: 'Watch Live', scheduleTitle: 'Matangazo yajayo', scheduleTitle_en: 'Upcoming broadcasts', streamLink: '', isLive: 'no', image: '', text: 'Join us for worship. When we are not live, the most recent service is shown here.' } },
  ...[['Vijana na Watafuta Njia', 'Youth & Pathfinders'], ['Watoto', 'Children'], ['Wanawake', 'Women'], ['Afya', 'Health'], ['Elimu', 'Education'], ['Shule ya Sabato', 'Sabbath School'], ['Muziki', 'Music'], ['Uinjilisti', 'Evangelism']].map(([title, title_en], position) => ({ id: `ministry-${position}`, kind: 'ministry', position, published: true, data: { title, title_en, text: 'Maelezo ya huduma hii yatatolewa hivi karibuni.', text_en: 'Details for this ministry will be shared soon.', body: '', image: photos.meeting, leader: '', contact: '' } })),
  { id: 'brand', kind: 'brand', position: 0, published: true, data: { title: 'East-Coastal Tanzania Field', subtitle: 'Seventh-day Adventist Church', logoImage: '' } },
  { id: 'prayer', kind: 'prayer', position: 0, published: true, data: { title: 'Mahali pa kuomba pamoja', title_en: 'A place to pray together', subtitle: 'Kila sauti, kila hitaji', subtitle_en: 'Every voice, every need', text: 'Huduma yetu ya Maombi inawaunganisha washiriki kuombeana, kushukuru kwa maombi yaliyojibiwa, na kumkaribisha yeyote kushiriki ombi au ushuhuda wa wema wa Mungu.', text_en: 'Our Prayer Ministry unites members in interceding for one another, giving thanks for answered prayers, and inviting anyone to share a request or a testimony of God’s goodness.', promiseTitle: 'Mungu yu karibu na kila moyo unaomwita.', promiseTitle_en: 'God is near to every heart that calls on Him.', verses: '"Fear not, for I am with you." | Isaiah 41:10\n"The Lord is near to all who call on him." | Psalm 145:18\n"Cast all your anxiety on him because he cares for you." | 1 Peter 5:7\n"God is our refuge and strength, an ever-present help in trouble." | Psalm 46:1', prayerHours: '04:30 | 13:00 | 19:00', image: photos.preacher, joinLink: '' } },
  ...[['Kuhusu ECF', 'About ECF', '/about', 'mission beliefs jesus faith imani'], ['Habari na Matukio', 'News & Events', '/news', 'stories events calendar habari matukio'], ['Huduma', 'Ministries', '/ministries', 'children women youth education music huduma'], ['Idara', 'Departments', '/departments', 'administration services idara'], ['Tafuta kanisa', 'Find a church', '/churches', 'directory worship kanisa'], ['Picha', 'Gallery', '/gallery', 'photos albums picha']].map(([title, title_en, href, terms], position) => ({ id: `search-${position}`, kind: 'searchlink', position, published: true, data: { title, title_en, href, terms } })),
  ...([['Administration', 'Utawala', ['Presidential|Ofisi ya Mwenyekiti', 'Secretariat|Ukatibu', 'Treasury|Hazina']], ['Ministries', 'Huduma', ['Adventist Community Services|Huduma za Jamii', 'Children’s Ministries|Huduma za Watoto', 'Communication|Mawasiliano', 'Education|Elimu', 'Family Ministries|Huduma za Familia', 'Health Ministries|Huduma za Afya', 'Ministerial Association|Chama cha Wachungaji', 'Publishing Ministries|Huduma za Uchapishaji', 'Sabbath School / Personal Ministries|Shule ya Sabato / Huduma Binafsi', 'Stewardship Ministries|Uwakili', 'Women’s Ministries|Huduma za Wanawake', 'Youth Ministries|Huduma za Vijana']]] as [string, string, string[]][]).flatMap(([group_en, group, names]) => names.map((n) => { const [title_en, title] = n.split('|'); return { group, group_en, title, title_en }; })).map((d, position) => ({ id: `department-${position}`, kind: 'department', position, published: true, data: { ...d, text: 'Maelezo ya idara hii yatatolewa hivi karibuni.', text_en: 'Details for this department will be shared soon.', body: '', image: photos.meeting, leader: '', contact: '' } })),
];

// Built-in pages use the same protected, bilingual content editor as the rest of the site.
for (const [kind, title, title_en] of [['history', 'Historia ya ECF', 'ECF history'], ['contacts', 'Wasiliana nasi', 'Contacts'], ['privacy', 'Sera ya faragha', 'Privacy policy'], ['cookies', 'Vidakuzi', 'Cookies']]) {
  defaults.push({ id: kind, kind, position: 0, published: true, data: { title, title_en, eyebrow: 'East-Coastal Tanzania Field', text: '', body: '', image: kind === 'history' || kind === 'contacts' ? photos.group : '' } });
}
defaults.push({ id: 'careers', kind: 'careers', position: 0, published: true, data: { careersOpen: 'yes', title: 'Nafasi za kazi', title_en: 'Careers', eyebrow: 'East-Coastal Tanzania Field', text: 'Jiunge nasi katika kuhudumia jamii za pwani.', text_en: 'Join us in serving coastal communities.', body: '', image: '', emptyText: 'Hakuna nafasi zilizo wazi kwa sasa.', emptyText_en: 'There are no open positions right now.', closedText: 'Ukurasa wa nafasi za kazi haupatikani kwa sasa.', closedText_en: 'The careers page is not available right now.' } });
Object.assign(defaults.find(i => i.kind === 'privacy')?.data ?? {}, {
  text: 'Maelezo kuhusu taarifa zinazotumwa kupitia tovuti hii.', text_en: 'Information about data submitted through this website.',
  body: 'Maombi na ushuhuda\nMaombi yanatumwa kwa timu ya tovuti kwa ukaguzi. Ukuta wa maombi unaonyesha ujumbe ulioidhinishwa pekee; barua pepe hazionyeshwi hadharani. Chaguo la faragha huficha jina kwenye ukuta wa maombi.\n\nTakwimu za tovuti\nTovuti hurekodi ukurasa uliotembelewa, aina ya kifaa, muda wa ziara, kitambulisho cha kivinjari na tovuti iliyokuelekeza hapa.\n\nHuduma za nje\nViungo na video za huduma nyingine zina sera zao za faragha.',
  body_en: 'Prayer requests and testimonies\nSubmissions are reviewed by the website team. The prayer wall displays approved messages only; email addresses are not displayed publicly. The privacy option hides your name on the prayer wall.\n\nWebsite statistics\nThe site records the page visited, device type, visit time, a browser identifier and referring website.\n\nExternal services\nLinked websites and embedded video providers have their own privacy policies.'
});
Object.assign(defaults.find(i => i.kind === 'cookies')?.data ?? {}, {
  text: 'Hifadhi ya kivinjari na huduma za nje.', text_en: 'Browser storage and external services.',
  body: 'Tovuti huhifadhi lugha uliyochagua, kitambulisho cha mgeni kwa takwimu na muda wa kufunga tangazo katika kivinjari chako. Kuingia kwa watumishi hutumia hifadhi salama ya kipindi cha kuingia. Video za huduma nyingine zinaweza kutumia vidakuzi vyake. Unaweza kufuta hifadhi ya tovuti kupitia mipangilio ya kivinjari; lugha na mapendeleo yatawekwa upya.',
  body_en: 'The website stores your language choice, a visitor identifier for statistics and promotion dismissal time in your browser. Staff sign-in uses session storage. Embedded videos from external providers may use their own cookies. You can clear site data through your browser settings; this resets language and other preferences.'
});
const aboutDefaults = defaults.find(i => i.kind === 'about')?.data;
if (aboutDefaults) Object.assign(aboutDefaults, { body: '', missionText: '', valuesTitle: 'Kinachotuongoza', valuesTitle_en: 'What guides us', valuesText: 'Kristo kwanza. Jamii moyoni. Tumaini tele.', valuesText_en: 'Christ-centred. Community-minded. Hope-filled.', stat1: '', stat1Label: 'Makanisa', stat1Label_en: 'Churches', stat2: '', stat2Label: 'Washiriki', stat2Label_en: 'Members', stat3: '', stat3Label: 'Mikoa', stat3Label_en: 'Regions', ...Object.fromEntries(['Ukweli wa Biblia|Biblical truth', 'Huduma ya huruma|Compassionate service', 'Jumuiya iliyoungana|Connected community', 'Utume wa Injili|Gospel mission'].flatMap((v, i) => { const [sw, en] = v.split('|'); return [[`value${i+1}Title`, sw], [`value${i+1}Title_en`, en], [`value${i+1}Text`, ''], [`value${i+1}Image`, photos.discussion]]; })) });
Object.assign(defaults.find(i => i.kind === 'home')?.data ?? {}, { searchPlaceholder: 'Tafuta huduma, habari, tukio au kanisa…', searchPlaceholder_en: 'Find a ministry, story, event or church…', aboutLink: '/about', worshipLink: '/live' });
Object.assign(defaults.find(i => i.kind === 'home')?.data ?? {}, { bankDetailsTitle: 'Akaunti za benki', bankDetailsTitle_en: 'Bank accounts', bankDetailsText: '', bankDetailsImage: '', mobileDetailsTitle: 'Malipo kwa simu', mobileDetailsTitle_en: 'Mobile money', mobileDetailsText: '', mobileDetailsImage: '', givingInstructionsText: '', givingContactText: '', givingBackgroundImage: '' });
defaults.push({ id: 'nav-history', kind: 'nav', position: 0, published: true, data: { title: 'Historia ya ECF', title_en: 'ECF history', href: '/history', parent: '/about' } });
for (const item of defaults.filter(i => i.kind === 'nav')) {
  if (item.data.href === '/team') item.data.parent = '/about';
  if (item.data.href === '/departments') Object.assign(item.data, { title: 'Huduma', title_en: 'Ministries' });
  if (item.data.href === '/team') Object.assign(item.data, { title: 'Uongozi', title_en: 'Governance' });
}
// Default event registration form fields; admins redesign the form via the "registrationfield" kind.
defaults.push(...[
  ['full_name', 'Jina kamili', 'Full name', 'text', 'yes', 0],
  ['email', 'Barua pepe', 'Email', 'email', 'yes', 1],
  ['phone', 'Simu', 'Phone', 'tel', 'no', 2],
  ['church', 'Kanisa', 'Church', 'text', 'no', 3],
  ['notes', 'Maelezo ya ziada', 'Additional details', 'textarea', 'no', 4],
].map(([field, title, title_en, type, required, position]) => ({ id: `regfield-${field}`, kind: 'registrationfield', position: position as number, published: true, data: { field: field as string, title: title as string, title_en: title_en as string, type: type as string, required: required as string, options: '', placeholder: '' } })));

export const textKey = (key: string) => !key.startsWith('givingAccount_') && key !== 'socialLinks' && !/(image|href|link|slug|email|phone|facebook|instagram|youtube|whatsapp|^x$|isLive|featured|^slug$|icon|album|day|date|time|position|animation|^category$|^parent$|^legacyGroup$|^office$|^registrationMode$|^field$|^type$|^required$)/i.test(key) && !key.endsWith('_en');
// Every fixed page phrase written as t(sw, en) can be overridden by admins via the "pagetext" content item.
export const tKey = (en: string) => `tx_${en.toLowerCase().replace(/[aeiou]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48)}`;
export const pageTextLabels: Record<string, string> = Object.fromEntries(pageText.map(([, en]) => [tKey(en), en]));
const pageTextDefaults: ContentData = Object.fromEntries(pageText.flatMap(([sw, en]) => [[tKey(en), sw], [`${tKey(en)}_en`, en]]));
defaults.push({ id: 'pagetext', kind: 'pagetext', position: 0, published: true, data: pageTextDefaults });
type Lang = 'sw' | 'en';
const listeners = new Set<() => void>();
let lang: Lang = (typeof localStorage !== 'undefined' && localStorage.getItem('ecf-lang') === 'en') ? 'en' : 'sw';
let overrides: ContentData = {};
let version = 0;
function setOverrides(next: ContentData) { if (JSON.stringify(next) === JSON.stringify(overrides)) return; overrides = next; version++; listeners.forEach((l) => l()); }
export function setLang(next: Lang) { lang = next; localStorage.setItem('ecf-lang', next); document.documentElement.lang = next; version++; listeners.forEach((l) => l()); }
export function useLang() {
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => version);
  const current = lang;
  const t = (sw: string, en: string) => { const k = tKey(en); return (current === 'en' ? overrides[`${k}_en`] : overrides[k]) || (current === 'en' ? en : sw); };
  return { lang: current, setLang, t };
}
function localize(data: ContentData, current: Lang): ContentData {
  if (current !== 'en') return data;
  const out = { ...data };
  for (const key of Object.keys(data)) if (key.endsWith('_en') && data[key]) out[key.slice(0, -3)] = data[key];
  return out;
}
export const singletonKinds = ['history', 'contacts', 'privacy', 'cookies', 'careers', 'newsection', 'pagetext', 'home', 'about', 'brand', 'prayer', 'footer', 'live'];
export function churchNavigation(items: ContentItem[]): ContentItem[] {
  const directory = items.find(item => item.data.href === '/ministries') ?? items.find(item => item.data.href === '/departments');
  return items.filter((item) => item === directory || (!['/ministries', '/departments', '/team', '/history'].includes(item.data.href) && !item.data.parent)).map((item) => ({
    ...item, data: { ...item.data, ...(item === directory ? {
      parent: '', href: '/departments',
      title: ['Idara', 'Departments'].includes(item.data.title) ? (item.data.title === 'Idara' ? 'Huduma' : 'Ministries') : item.data.title,
      title_en: item.data.title_en === 'Departments' ? 'Ministries' : item.data.title_en,
    } : { href: item.data.href === '/app' ? '/admin' : item.data.href }) },
  }));
}
export function aboutNavigation(items: ContentItem[]): ContentItem[] {
  const children = items.filter(item => !['/departments', '/ministries'].includes(item.data.href) && (item.data.parent === '/about' || ['/history', '/team'].includes(item.data.href)));
  return children;
}
export function governanceNavigation(items: ContentItem[], offices: ContentItem[]) {
  const children = items.filter(item => item.data.parent === '/team');
  return children.length ? children : offices.map(item => ({ ...item, data: { ...item.data, href: `/about/leadership/${item.data.slug}` } }));
}
export function navigationChildren(item: ContentItem, items: ContentItem[], offices: ContentItem[]): ContentItem[] {
  const direct = items.filter(child => child.id !== item.id && !['/departments', '/ministries'].includes(child.data.href) && (child.data.parent === item.id || child.data.parent === item.data.href));
  const special = item.data.href === '/about' ? aboutNavigation(items) : item.data.href === '/team' ? governanceNavigation(items, offices) : [];
  return [...new Map([...special, ...direct].map(child => [child.id, child])).values()];
}
export function officeLeaders(office: ContentItem, leaders: ContentItem[]): ContentItem[] {
  return leaders.filter(leader => leader.data.office === office.id || leader.data.office === office.data.slug);
}
export function safeLink(value: string) {
  return /^(\/(?!\/)|#|https:\/\/)/.test(value) ? value : '/';
}
// Admin-added registration fields extend the standard form: any default field key missing
// from saved content is filled in so a partial set never shrinks the public form.
export function mergeRegistrationDefaults(items: ContentItem[]): ContentItem[] {
  const keys = new Set(items.map((item) => (item.data.field || '').trim().toLowerCase()));
  const missing = defaults.filter((item) => item.kind === 'registrationfield' && !keys.has(item.data.field));
  return [...items, ...missing].sort((a, b) => a.position - b.position);
}
export async function resolveContent(items: ContentItem[]) {
  const paths = [...new Set(items.flatMap((item) => Object.values(item.data).filter((v) => typeof v === 'string' && v.startsWith('storage:')).map((v) => v.slice(8))))];
  const urls: Record<string, string> = {};
  for (let i = 0; i < paths.length; i += 100) {
    const { data } = await supabase.storage.from('church-media').createSignedUrls(paths.slice(i, i + 100), 3600);
    data?.forEach((row) => { if (row.path && row.signedUrl) urls[row.path] = row.signedUrl; });
  }
  return items.map((item) => ({ ...item, data: Object.fromEntries(Object.entries(item.data).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('storage:') ? urls[v.slice(8)] ?? ((['bankDetailsImage', 'mobileDetailsImage', 'givingBackgroundImage'].includes(k) || /^givingAccount_.*_image$/.test(k)) ? '' : photos.group) : v])) }));
}
export function useChurchContent() {
  const query = useQuery({ queryKey: ['church-content'], queryFn: async () => {
    const { data, error } = await supabase.from('church_content').select('*').eq('published', true).order('position');
    if (error) throw error;
    return resolveContent(data as ContentItem[]);
  }, refetchInterval: 60000 });
  const items = query.data ?? defaults;
  const pageItem = query.data?.find((item) => item.kind === 'pagetext');
  useEffect(() => { setOverrides(pageItem?.data ?? {}); }, [pageItem]);
  const { lang: current } = useLang();
  const optional = ['job', 'promotion', 'newsection', 'album', 'photo', 'stream', 'leader', 'church', 'page', 'footerlink', 'departmentcategory', 'leadergroup', 'governance'];
  const byKind = (kind: string) => {
    let found = items.filter((item) => item.kind === kind);
    if (!found.length && !(query.data && optional.includes(kind))) found = defaults.filter((item) => item.kind === kind);
    if (kind === 'registrationfield') found = mergeRegistrationDefaults(found);
    const base = singletonKinds.includes(kind) ? defaults.find((item) => item.kind === kind) : undefined;
    return found.map((item) => ({ ...item, data: localize(base ? { ...base.data, ...item.data } : item.data, current) }));
  };
  return { items, byKind, loading: query.isLoading };
}