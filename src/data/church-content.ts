import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import group from '@/assets/DSC04263.jpg.asset.json';
import speaker from '@/assets/DSC04294.jpg.asset.json';
import meeting from '@/assets/DSC04274.jpg.asset.json';
import preacher from '@/assets/DSC04276.jpg.asset.json';
import discussion from '@/assets/DSC04228.jpg.asset.json';
import participant from '@/assets/DSC04277.jpg.asset.json';
import report from '@/assets/DSC04312.jpg.asset.json';

export const photos = { group: group.url, speaker: speaker.url, meeting: meeting.url, preacher: preacher.url, discussion: discussion.url, participant: participant.url, report: report.url };
export type ContentData = Record<string, string>;
export type ContentItem = { id: string; kind: string; data: ContentData; position: number; published: boolean };
export const defaults: ContentItem[] = [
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
  { id: 'home', kind: 'home', position: 0, published: true, data: { aboutTitle: 'Reflecting Christ in every coastal community.', aboutText: 'Together we worship on the Sabbath, care for our communities and prepare for the soon return of Jesus.', aboutImage: photos.participant, worshipImage: photos.preacher, faithImage: photos.group, faithTitle: 'Searching for something more?', faithText: 'Find Jesus in the Seventh-day Adventist Church.', givingTitle: 'Your giving carries hope further.', givingText: 'Faithful stewardship supports worship, ministry and community service.', searchTitle: 'What are you looking for?', spotlightEyebrow: 'FAITH IN ACTION', spotlightTitle: 'Spotlight from the Field', ministriesEyebrow: 'GROW · CONNECT · SERVE', ministriesTitle: 'Explore our ministries', ministriesText: 'A place for every generation to grow in faith and share their gifts. Together, we put the love of Christ into practice.', aboutEyebrow: 'ONE FAITH. ONE MISSION.', aboutButton: 'Who we are', latestTitle: 'The Latest from East-Coastal Tanzania Field', worshipTitle: 'Join Sabbath worship', worshipText: 'A time to pause, worship and grow together in God’s word.', givingButton: 'Explore stewardship', givingLink: 'https://www.adventist.org/stewardship/' } },
  ...[['About', '/about'], ['Ministries', '/ministries'], ['Team', '/team'], ['News', '/news'], ['Events', '/#events'], ['Churches', '/churches'], ['Give', '/#give']].map(([title, href], position) => ({ id: `nav-${position}`, kind: 'nav', position, published: true, data: { title, href } })),
  { id: 'footer', kind: 'footer', position: 0, published: true, data: { title: 'East-Coastal Tanzania Field', subtitle: 'Seventh-day Adventist Church', text: 'Sharing faith, hope and wholeness.', address: '', phone: '', email: '', facebook: '', youtube: '', instagram: '' } },
  { id: 'live', kind: 'live', position: 0, published: true, data: { title: 'Sabbath worship live', buttonLabel: 'Watch Live', streamLink: '', isLive: 'no', text: 'Join us for worship. When we are not live, the most recent service is shown here.' } },
  ...['Youth & Pathfinders', 'Children', 'Women', 'Health', 'Education', 'Sabbath School', 'Music', 'Evangelism'].map((title, position) => ({ id: `ministry-${position}`, kind: 'ministry', position, published: true, data: { title, text: 'Details for this ministry will be shared soon.', body: '', image: photos.meeting, leader: '', contact: '' } })),
  { id: 'brand', kind: 'brand', position: 0, published: true, data: { title: 'East-Coastal Tanzania Field', subtitle: 'Seventh-day Adventist Church', logoImage: '' } },
  { id: 'prayer', kind: 'prayer', position: 0, published: true, data: { title: 'A place to pray together', subtitle: 'Every voice, every need', text: 'Our Prayer Ministry unites members in interceding for one another, giving thanks for answered prayers, and inviting anyone to share a request or a testimony of God’s goodness.', promiseTitle: 'God is near to every heart that calls on Him.', verses: '"Fear not, for I am with you." | Isaiah 41:10\n"The Lord is near to all who call on him." | Psalm 145:18\n"Cast all your anxiety on him because he cares for you." | 1 Peter 5:7\n"God is our refuge and strength, an ever-present help in trouble." | Psalm 46:1', prayerHours: '04:30 | 13:00 | 19:00', image: photos.preacher, joinLink: '' } },
];

export const singletonKinds = ['home', 'about', 'brand', 'prayer', 'footer', 'live'];
export function safeLink(value: string) {
  return /^(\/(?!\/)|#|https:\/\/)/.test(value) ? value : '/';
}
export async function resolveContent(items: ContentItem[]) {
  return Promise.all(items.map(async (item) => {
    const data = { ...item.data };
    for (const [key, value] of Object.entries(data)) {
      if (value.startsWith('storage:')) {
        const { data: signed } = await supabase.storage.from('church-media').createSignedUrl(value.slice(8), 3600);
        data[key] = signed?.signedUrl ?? photos.group;
      }
    }
    return { ...item, data };
  }));
}
export function useChurchContent() {
  const query = useQuery({ queryKey: ['church-content'], queryFn: async () => {
    const { data, error } = await supabase.from('church_content').select('*').eq('published', true).order('position');
    if (error) throw error;
    return resolveContent(data as ContentItem[]);
  }, refetchInterval: 60000 });
  const items = query.data ?? defaults;
  const byKind = (kind: string) => {
    const found = items.filter((item) => item.kind === kind);
    if (!found.length) return defaults.filter((item) => item.kind === kind);
    const base = singletonKinds.includes(kind) ? defaults.find((item) => item.kind === kind) : undefined;
    return base ? found.map((item) => ({ ...item, data: { ...base.data, ...item.data } })) : found;
  };
  return { items, byKind, loading: query.isLoading };
}