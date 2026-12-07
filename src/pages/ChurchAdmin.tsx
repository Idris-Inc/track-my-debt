import { toast } from 'sonner';
import { Fragment } from 'react';
import { SocialLinksEditor, GivingAccountsEditor } from '@/components/church/FlexibleContentEditor';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Plus, Trash2, LogOut, Upload, ShieldCheck, ExternalLink, Eye, EyeOff, X, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GalleryPhotoQueue from '@/components/church/GalleryPhotoQueue';
import PromotionAnimationEditor from '@/components/church/PromotionAnimationEditor';
import JobApplicationsAdmin from '@/components/church/JobApplicationsAdmin';
import EventRegistrationsAdmin from '@/components/church/EventRegistrationsAdmin';
import { governanceDefaults } from '@/data/governance-defaults';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { defaults, photos, singletonKinds, textKey, pageTextLabels, type ContentItem, type ContentData } from '@/data/church-content';
import { departmentDirectory } from '@/data/department-directory';
import { cropImageToRatio, cropRatioOptions, recommendedPhotoRatio, photoSizeLabel, type CropRatio } from '@/lib/image-crop';
import type { Session } from '@supabase/supabase-js';

const kinds = ['applications', 'governance', 'registrations', 'registrationfield', 'history', 'contacts', 'privacy', 'cookies', 'careers', 'job', 'promotion', 'analytics', 'staff', 'pagetext', 'nav', 'page', 'shortcut', 'newsection', 'faithlink', 'live', 'stream', 'album', 'photo', 'partner', 'footer', 'slide', 'story', 'event', 'ministry', 'departmentcategory', 'department', 'footerlink', 'searchlink', 'leadergroup', 'leader', 'church', 'prayer', 'brand', 'about', 'home', 'requests'];
const kindLabels: Record<string, string> = { applications: 'Job applications', governance: 'Governance offices', registrations: 'Event registrations', registrationfield: 'Registration form fields', history: 'ECF history', contacts: 'Contacts page', privacy: 'Privacy policy', cookies: 'Cookies page', careers: 'Careers page', job: 'Job vacancies', promotion: 'Site promotions', pagetext: 'Page wording (all pages)', staff: 'Staff permissions', newsection: 'All Things New', shortcut: 'Quick links', faithlink: 'Faith links', stream: 'Broadcast schedule', album: 'Gallery albums', photo: 'Gallery photos', partner: 'Partner logos', analytics: 'Visitor analytics', nav: 'Menu links', page: 'Custom pages', live: 'Watch Live', footer: 'Footer', slide: 'Hero slides', story: 'News stories', event: 'Events', departmentcategory: 'Department categories', footerlink: 'Other useful links', department: 'Departments & ministries', searchlink: 'Search results', ministry: 'Ministries', leader: 'Governance / Uongozi', leadergroup: 'Leadership groups', church: 'Churches', prayer: 'Prayer section', brand: 'Logo & name', about: 'About page', home: 'Homepage', requests: 'Prayer requests' };
type PrayerRequest = { id: string; name: string | null; email: string | null; kind: string; message: string; keep_private: boolean; approved: boolean; created_at: string };
const templates: Record<string, ContentData> = {
  governance: { ...governanceDefaults[0], slug: '', title: '', title_en: '', text: '', text_en: '' },
  promotion: { title: '', text: '', eyebrow: '', image: '', href: 'https://', label: '', animation: 'slide', animationSteps: '' },
  slide: { title: '', text: '', eyebrow: '', image: photos.group, alt: '', label: 'Learn more', href: '/about', caption: '', detail: '' },
  story: { title: '', text: '', body: '', image: photos.group, category: 'Field life', date: '' },
  event: { title: '', day: '', month: '', date: '', time: '', place: '', image: '', text: '', body: '', href: '', label: '', registrationMode: 'none', registrationLink: '', registrationLabel: 'Jisajili', registrationLabel_en: 'Register', registrationText: '', registrationThanks: '' },
  ministry: { icon: 'users', category: 'ministries', parent: '', title: '', text: '', body: '', image: photos.meeting, leader: '', contact: '', phone: '', email: '', staff: '' },
  leadergroup: { slug: '', title: '' },
  leader: { office: '', featured: 'no', title: '', position: '', image: photos.speaker, image2: '', bio: '', email: '', phone: '', facebook: '', instagram: '', x: '', youtube: '' },
  church: { title: '', district: '', location: '', worshipTime: '', mapLink: '', image: photos.group, pastor: '', pastorImage: photos.preacher },
  nav: { title: '', href: '/', parent: '' },
  registrationfield: { title: '', field: '', type: 'text', required: 'no', options: '', placeholder: '' },
  departmentcategory: { title: '', title_en: '', slug: '' },
  footerlink: { title: '', href: 'https://', image: '' },
  job: { title: '', department: '', location: '', type: '', deadline: '', text: '', body: '', applyLink: '', applyLabel: 'Omba sasa', applyLabel_en: 'Apply now' },
  department: { category: 'ministries', parent: '', title: '', text: '', body: '', image: photos.meeting, leader: '', contact: '', phone: '', email: '', staff: '' },
  searchlink: { title: '', href: '/', terms: '' },
  shortcut: { title: '', href: '/', icon: 'map', image: '' },
  newsection: { ...defaults.find(d => d.kind === 'newsection')?.data },
  faithlink: { title: '', href: 'https://' },
  stream: { image: '', title: '', date: '', time: '', platform: '', place: '', link: '' },
  album: { title: '', text: '', date: '', image: '' },
  photo: { title: '', album: '', image: photos.group },
  partner: { title: '', image: '', href: '' },
  page: { title: '', slug: '', eyebrow: '', text: '', body: '', image: photos.group },
  live: { ...defaults.find(d => d.kind === 'live')?.data, image: '' },
  footer: { ...defaults.find(d => d.kind === 'footer')?.data },
  brand: { ...defaults.find(d => d.kind === 'brand')?.data },
  prayer: { ...defaults.find(d => d.kind === 'prayer')?.data },
};
for (const kind of singletonKinds) templates[kind] = { ...defaults.find(item => item.kind === kind)?.data };

const fieldNames: Record<string, string> = { careersOpen: 'Careers page switch', applyLink: 'Apply link (https:// or mailto:)', closedText: 'Message when page is off', emptyText: 'Message when no vacancies', givingBackgroundImage: 'Give section background photo', staff: 'Staff (one per line: Name | Role | phone or email)', bankDetailsImage: 'Bank account details image', mobileDetailsImage: 'Mobile payment details image', bankDetailsTitle: 'Bank accounts heading', bankDetailsText: 'Bank accounts (bank, account name, account number, branch; one detail per line)', mobileDetailsTitle: 'Mobile money heading', mobileDetailsText: 'Mobile money (provider, recipient name, payment number; one detail per line)', givingInstructionsText: 'Giving instructions / payment reference', givingContactText: 'Giving contact details', field: 'Field key (full_name, email, phone, church, notes, or your own lowercase-word)', type: 'Field type', required: 'Required? (yes / no)', options: 'Choices for a list field (separate with |)', placeholder: 'Placeholder text', registrationMode: 'Event registration', registrationLink: 'External registration form link', registrationText: 'Registration introduction', registrationThanks: 'Registration confirmation message', registrationLabel: 'Registration button label', office: 'Governance office (profiles appear on this office page)', text: 'Summary', body: 'Full story', image: 'Photo', href: 'Button link', label: 'Button label', eyebrow: 'Small heading', alt: 'Photo description', secondaryImage: 'Second photo', aboutImage: 'Mission photo', faithImage: 'Faith invitation photo', worshipImage: 'Worship photo', title: 'Title / name', logoImage: 'Logo', pastorImage: 'District pastor photo', image2: 'Second photo (shown on the flipped card)', pastor: 'District pastor name', mapLink: 'Map link (https://…)', verses: 'Verses (one per line: quote | reference)', prayerHours: 'Prayer hours (separate with |)', joinLink: 'Join prayer link', bio: 'Full profile', facebook: 'Facebook link', instagram: 'Instagram link', x: 'X link', youtube: 'YouTube link', slug: 'Page address (lowercase-words, shown at /p/…)', streamLink: 'Stream link (YouTube or Facebook https://…)', isLive: 'Live now? (yes / no)', buttonLabel: 'Button label', icon: 'Icon (map, play, calendar, heart, book, users, music, globe)', date: 'Date (YYYY-MM-DD)', time: 'Time (e.g. 09:00 EAT)', platform: 'Platform (YouTube, Facebook, Radio…)', place: 'Location / connected church', link: 'Watch link (https://…)', album: 'Album', whatsapp: 'WhatsApp link', scheduleTitle: 'Schedule heading', address: 'ECF address', category: 'Category', group: 'Legacy category', terms: 'Search words (separated by spaces)', parent: 'Parent in tree (leave empty for top level)' };
const groups: [string, string[]][] = [['Reports & inbox', ['analytics', 'requests', 'registrations', 'applications']], ['Home page', ['slide', 'home', 'shortcut', 'newsection', 'faithlink', 'prayer', 'partner', 'searchlink']], ['News & Events', ['story', 'event', 'registrationfield']], ['About & Governance', ['about', 'history', 'governance', 'leader', 'leadergroup']], ['Ministries & Departments', ['department', 'departmentcategory']], ['Churches, Gallery & Live', ['church', 'album', 'photo', 'live', 'stream']], ['Other pages', ['contacts', 'privacy', 'cookies', 'careers', 'job', 'page']], ['Menus, footer & settings', ['nav', 'footer', 'footerlink', 'brand', 'promotion', 'pagetext', 'staff']]];
const fieldGroup = (k: string) => /image|alt$/i.test(k) ? 'Photos' : /href|link|url|label|facebook|instagram|youtube|whatsapp|^x$|slug|parent|icon/i.test(k) ? 'Links & buttons' : /(text|body|bio|mission|verses|title|eyebrow|caption|detail)/i.test(k) ? 'Words' : 'Details';
const fieldOrder = ['Words', 'Photos', 'Links & buttons', 'Details'];
const kindHints: Record<string, string> = { applications: 'Read and review vacancy applications', analytics: 'Visitors and most-viewed pages', requests: 'Approve or delete prayer requests', registrations: 'See and print event sign-ups', slide: 'Big rotating photos at the top', home: 'Welcome, worship, give & other home text', shortcut: 'Four links under the slideshow', newsection: 'All Things New flip panel', faithlink: '"Searching for something more?" links', prayer: 'Prayer section on the home page', partner: 'Moving logos above the footer', searchlink: 'Results in the home search box', story: 'News articles', event: 'Upcoming events and registration', registrationfield: 'Questions on the event sign-up form', about: 'About page text and photos', history: 'ECF history page', governance: 'Presidential, Secretariat, Treasury pages', leader: 'Leaders, photos and profiles', leadergroup: 'Rename or add leadership groups', department: 'Each department or ministry page', departmentcategory: 'Headings that group departments', church: 'Churches, pastors and locations', album: 'Gallery albums', photo: 'Photos inside albums', live: 'Watch Live page', stream: 'Scheduled broadcasts', contacts: 'Contacts page', privacy: 'Privacy policy page', cookies: 'Cookies page', careers: 'Turn the careers page on or off, and its text', job: 'Open positions on the careers page', page: 'Extra pages you create', nav: 'Top menu and dropdowns', footer: 'Address, phone and social links', footerlink: 'Other useful links in the footer', brand: 'Logo and site name', promotion: 'Floating ads in the corner', pagetext: 'Fixed words used on all pages', staff: 'Staff accounts and permissions' };
const viewUrl = (item: ContentItem) => ({ governance: `/about/leadership/${item.data.slug}`, story: `/news/${item.id}`, event: `/events/${item.id}`, ministry: `/ministries/${item.id}`, department: `/departments/${item.id}`, departmentcategory: '/departments', leader: '/team', leadergroup: '/team', church: '/churches', album: `/gallery/${item.id}`, photo: `/gallery/${item.data.album || ''}`, page: `/p/${item.data.slug || ''}`, live: '/live', stream: '/live', history: '/history', contacts: '/contacts', privacy: '/privacy-policy', cookies: '/cookies', careers: '/careers', job: '/careers', about: '/about' } as Record<string, string>)[item.kind] ?? '/';
const thumb = (item: ContentItem) => Object.entries(item.data).find(([k, v]) => /image/i.test(k) && !k.endsWith('_en') && typeof v === 'string' && /^(https?:|\/|data:)/.test(v))?.[1] as string | undefined;
const withDefaults = (item: ContentItem): ContentItem => { if (['governance', 'nav', 'leader', 'church', 'album', 'page', 'promotion', 'event', 'shortcut', 'footerlink', 'registrationfield', 'job'].includes(item.kind)) return { ...item, data: { ...templates[item.kind], ...item.data } }; if (['department', 'ministry'].includes(item.kind)) return { ...item, data: { ...templates[item.kind], category: '', parent: '', ...item.data } }; if (item.kind === 'leader') return { ...item, data: { featured: 'no', ...item.data } }; const base = defaults.find(d => d.kind === item.kind && singletonKinds.includes(d.kind)); return base ? { ...item, data: { ...base.data, ...item.data } } : item; };

export default function ChurchAdmin() {
  const client = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [kind, setKind] = useState('overview');
  const [find, setFind] = useState('');
  const [itemFind, setItemFind] = useState('');
  const [snapshot, setSnapshot] = useState('');
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saveError, setSaveError] = useState('');
  const matches = (k: string) => !find.trim() || `${kindLabels[k]} ${kindHints[k] ?? ''}`.toLowerCase().includes(find.trim().toLowerCase());
  const [selected, setSelected] = useState<ContentItem | null>(null);
  const dirty = !!selected && JSON.stringify(selected) !== snapshot;
  const leave = (go: () => void) => { if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) return; go(); };
  useEffect(() => { if (!dirty) return; const h = (e: BeforeUnloadEvent) => { e.preventDefault(); }; window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h); }, [dirty]);
  const [pendingPhotos, setPendingPhotos] = useState<File[]>([]);
  useEffect(() => { setPendingPhotos([]); }, [selected?.id, kind]);
  const [requests, setRequests] = useState<PrayerRequest[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [permitted, setPermitted] = useState<string[]>([]);
  const [editLang, setEditLang] = useState<'sw' | 'en'>('sw');
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [preview, setPreview] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffKinds, setStaffKinds] = useState<string[]>([]);
  const visibleKinds = isAdmin ? kinds.filter(k => k !== 'ministry') : kinds.filter(k => !['registrations', 'applications'].includes(k) && (permitted.includes(k) || k === 'department' && permitted.includes('ministry')));
  const loadStaff = () => supabase.from('church_staff').select('user_id,email,allowed_kinds,active,full_name').order('email').then(({ data }) => setStaff(data ?? []));
  useEffect(() => { if (isAdmin && kind === 'staff') loadStaff(); }, [isAdmin, kind]);
  async function saveStaff(email: string, list: string[]) {
    setBusy(true); const { data, error } = await supabase.rpc('set_church_staff', { _email: email, _kinds: list }); setBusy(false);
    if (error) { setMessage(error.message); toast.error(error.message); } else if (data === 'not_found') setMessage('No account with that email yet. Ask them to create an account on this page first.'); else { setMessage(data === 'removed' ? 'Access removed.' : 'Permissions saved.'); setStaffEmail(''); setStaffKinds([]); loadStaff(); }
  }
  async function staffAction(body: Record<string, unknown>, done: string) {
    setBusy(true); const { data, error } = await supabase.functions.invoke('manage-staff', { body }); setBusy(false);
    if (error || data?.error) { const t = data?.error || 'Action failed. Try again.'; setMessage(t); toast.error(t); return false; }
    setMessage(done); toast.success(done); loadStaff(); return true;
  }
  async function toggleNav(item: ContentItem) {
    const { data, error } = await supabase.from('church_content').update({ published: !item.published }).eq('id', item.id).select('id');
    if (error || !data?.length) { const t = error?.message ?? 'You do not have permission to change this menu link. Nothing changed.'; setMessage(t); toast.error(t); return; }
    toast.success(item.published ? 'Removed from the menu.' : 'Added to the menu.');
    setItems(all => all.map(i => i.id === item.id ? { ...i, published: !i.published } : i)); client.invalidateQueries({ queryKey: ['church-content'] });
    setMessage(item.published ? 'Removed from the menu.' : 'Added to the menu.');
  }
  async function translate() {
    if (!selected) return;
    const toEn = editLang === 'en';
    const fields = Object.fromEntries(Object.keys(selected.data).filter(k => textKey(k) && (toEn ? selected.data[k] : selected.data[`${k}_en`])).map(k => [k, toEn ? selected.data[k] : selected.data[`${k}_en`]]));
    if (!Object.keys(fields).length) { setMessage('Nothing to translate yet.'); return; }
    setBusy(true); setMessage('Translating…');
    const { data, error } = await supabase.functions.invoke('translate-content', { body: { to: toEn ? 'en' : 'sw', fields } });
    setBusy(false);
    if (error || !data?.fields) { setMessage('Translation failed. Please try again.'); return; }
    const next = { ...selected.data };
    for (const [k, v] of Object.entries(data.fields as Record<string, string>)) next[toEn ? `${k}_en` : k] = v;
    setSelected({ ...selected, data: next }); setMessage('Translated. Review, then save.');
  }
  async function savePhotos(albumId: string, data: ContentData, published: boolean) {
    const paths: string[] = [];
    try {
      for (const file of pendingPhotos) {
        const path = `${crypto.randomUUID()}.${file.type.split('/')[1]}`;
        const { error } = await supabase.storage.from('church-media').upload(path, file, { contentType: file.type });
        if (error) throw error;
        paths.push(path);
      }
      const position = Math.max(-1, ...items.filter(i => i.kind === 'photo').map(i => i.position)) + 1;
      const { data: saved, error } = await supabase.from('church_content').insert(paths.map((path, index) => ({
        kind: 'photo', published, position: position + index,
        data: { ...data, album: albumId, title: data.title || pendingPhotos[index].name.replace(/\.[^.]+$/, ''), image: `storage:${path}` },
      }))).select();
      if (error) throw error;
      setItems(all => [...all, ...(saved as ContentItem[])]);
      setPendingPhotos([]);
      client.invalidateQueries({ queryKey: ['church-content'] });
      return paths.length;
    } catch (error) {
      if (paths.length) await supabase.storage.from('church-media').remove(paths);
      throw error;
    }
  }
  const [cropChoice, setCropChoice] = useState<CropRatio | 'auto'>('auto');
  const [views, setViews] = useState<{ path: string; visitor_id: string; device: string | null; referrer: string | null; created_at: string }[]>([]);
  useEffect(() => { if (allowed && kind === 'analytics') supabase.from('page_views').select('path,visitor_id,device,referrer,created_at').gte('created_at', new Date(Date.now() - 30 * 864e5).toISOString()).order('created_at', { ascending: false }).limit(5000).then(({ data, error }) => { if (error) setMessage(error.message); else setViews(data ?? []); }); }, [allowed, kind]);
  useEffect(() => { if (allowed && kind === 'requests') supabase.from('prayer_requests').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { if (error) setMessage(error.message); else setRequests(data as PrayerRequest[]); }); }, [allowed, kind]);
  async function moderate(id: string, approve: boolean | null) {
    const { data, error } = approve === null ? await supabase.from('prayer_requests').delete().eq('id', id).select('id') : await supabase.from('prayer_requests').update({ approved: approve }).eq('id', id).select('id');
    if (error || !data?.length) { const t = error?.message ?? 'Not changed: you do not have permission or the request no longer exists.'; setMessage(t); toast.error(t); return; }
    toast.success(approve === null ? 'Request deleted.' : approve ? 'Approved for the wall.' : 'Hidden from the wall.');
    setRequests(r => approve === null ? r.filter(x => x.id !== id) : r.map(x => x.id === id ? { ...x, approved: approve } : x)); client.invalidateQueries({ queryKey: ['prayer-wall'] });
  }
  useEffect(() => {
    let live = true;
    const check = async (current: Session | null) => {
      if (!live) return;
      setSession(current); setChecking(true); setAllowed(false);
      if (current) {
        const { data, error } = await supabase.rpc('is_church_admin');
        const { data: own } = await supabase.from('church_staff').select('allowed_kinds,active').eq('user_id', current.user.id).maybeSingle();
        if (!live) return;
        const kindsAllowed = own?.active === false ? [] : own?.allowed_kinds ?? [];
        setIsAdmin(data === true); setPermitted(kindsAllowed);
        setAllowed(data === true || kindsAllowed.length > 0);
        if (!data && kindsAllowed[0]) setKind(kindsAllowed[0] === 'ministry' ? 'department' : kindsAllowed[0]);
        if (error) setMessage(error.message);
      }
      if (live) setChecking(false);
    };
    supabase.auth.getSession().then(({ data }) => check(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => { window.setTimeout(() => check(current), 0); });
    return () => { live = false; listener.subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!allowed) return;
    supabase.from('church_content').select('*').order('position').then(({ data, error }) => {
      if (error) setMessage(error.message);
      else setItems(data as ContentItem[]);
    });
  }, [allowed]);
  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setPassword(''); setBusy(false); if (error) setMessage(error.message);
  }
  async function initialise() {
    setBusy(true);
    const { data, error } = await supabase.from('church_content').insert(defaults.map(({ id: _id, ...item }) => item)).select();
    if (error) setMessage(error.message); else { setItems(data as ContentItem[]); setMessage('Website content is ready to edit.'); client.invalidateQueries({ queryKey: ['church-content'] }); }
    setBusy(false);
  }
  async function editItem(item: ContentItem) {
    try {
      const categories = items.filter(i => i.kind === 'departmentcategory');
      let editable = withDefaults(item);
      if (['department', 'ministry'].includes(item.kind)) {
        const directory = departmentDirectory(categories, item.kind === 'department' ? [item] : [], item.kind === 'ministry' ? [item] : [], 'Other');
        const match = directory.find(group => group.entries.length && categories.some(c => c.id === group.id));
        editable = { ...editable, data: { ...editable.data, category: match?.id ?? editable.data.category } };
      }
      setSelected(editable); setSnapshot(JSON.stringify(editable)); setSavedAt(null); setSaveError('');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Categories could not be loaded.'); }
  }
  function failSave(text: string) { setMessage(text); setSaveError(text); toast.error(`Not saved: ${text}`); }
  async function save(event: FormEvent) {
    event.preventDefault(); if (!selected) return;
    const data: ContentData = { ...selected.data };
    const others = (k: string) => items.filter(i => i.kind === k && i.id !== selected.id);
    const slugify = (v: string) => (v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!data.title && !['home', 'photo', 'pagetext'].includes(selected.kind)) return failSave('A title is required.');
    if (['page', 'governance'].includes(selected.kind)) { data.slug = slugify(data.slug); if (!data.slug) return failSave('A page address is required.'); }
    if (['promotion', 'nav', 'footerlink'].includes(selected.kind) && !/^(\/(?!\/)|#|https:\/\/)/.test(data.href || '')) return failSave('Link must start with /, # or https://');
    if (['department', 'ministry'].includes(selected.kind) && !data.category) return failSave('Choose a category first.');
    if (selected.kind === 'departmentcategory') { data.slug = slugify(data.slug || data.title); if (others('departmentcategory').some(i => i.data.slug === data.slug)) return failSave('Choose a unique category address.'); }
    if (selected.kind === 'governance' && others('governance').some(i => i.data.slug === data.slug)) return failSave('Choose a unique office address.');
    if (selected.kind === 'event' && data.registrationMode === 'external' && !/^https:\/\//.test(data.registrationLink || '')) return failSave('Registration link must start with https://');
    if (selected.kind === 'registrationfield') {
      data.field = (data.field || '').trim().toLowerCase();
      if (!/^[a-z][a-z0-9_]{0,30}$/.test(data.field)) return failSave('Field key must be lowercase letters, numbers or underscores (e.g. full_name).');
      if (others('registrationfield').some(i => i.data.field === data.field)) return failSave('A field with that key already exists.');
    }
    if (selected.kind === 'photo' && !data.album) return failSave('Choose an album first.');
    setBusy(true); setMessage(''); setSaveError('');
    const label = kindLabels[selected.kind] ?? 'Content';
    try {
      if (selected.kind === 'photo' && !selected.id && pendingPhotos.length) {
        const count = await savePhotos(data.album, data, selected.published);
        const done = `${count} photos saved${selected.published ? ' and published' : ' as drafts'}.`;
        setMessage(done); toast.success(done); setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })); setSnapshot(JSON.stringify(selected));
        return;
      }
      const payload = { kind: selected.kind, data, position: Number(selected.position) || 0, published: selected.published };
      const result = selected.id
        ? await supabase.from('church_content').update(payload).eq('id', selected.id).select().maybeSingle()
        : await supabase.from('church_content').insert(payload).select().maybeSingle();
      if (result.error) return failSave(result.error.message);
      if (!result.data) return failSave('You do not have permission to change this section, or it was deleted. Nothing was saved.');
      const saved = result.data as ContentItem;
      // Read the row back so the status reflects what is really stored.
      const check = await supabase.from('church_content').select('*').eq('id', saved.id).maybeSingle();
      const stored = (check.data as ContentItem | null) ?? saved;
      const mismatch = Object.keys(data).filter(k => (stored.data?.[k] ?? '') !== (data[k] ?? ''));
      if (check.error || mismatch.length) return failSave(check.error?.message ?? `Some fields did not save (${mismatch.slice(0, 3).join(', ')}).`);
      setSnapshot(JSON.stringify(stored)); setSelected(stored);
      setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setItems(all => [...all.filter(i => i.id !== stored.id), stored].sort((x, y) => x.position - y.position));
      client.invalidateQueries({ queryKey: ['church-content'] });
      let done = `${label} saved${stored.published ? ' and published' : ' as draft'}.`;
      if (stored.kind === 'album' && pendingPhotos.length) {
        try { const count = await savePhotos(stored.id, {}, stored.published); done = `Album and ${count} photos saved.`; }
        catch (error) { return failSave(`Album saved, but photos were not saved. ${error instanceof Error ? error.message : ''}`); }
      }
      setMessage(done); toast.success(done);
    } catch (error) {
      failSave(error instanceof Error ? error.message : 'Connection problem. Check your internet and try again.');
    } finally { setBusy(false); }
  }
  async function upload(file: File | undefined, key: string) {
    if (!file || !selected) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) { setMessage('Choose a JPG, PNG or WebP photo under 20 MB.'); return; }
    setBusy(true);
    const preserveDetails = ['bankDetailsImage', 'mobileDetailsImage'].includes(key) || /^givingAccount_.*_image$/.test(key);
    const ratio = preserveDetails ? 'none' : cropChoice === 'auto' ? recommendedPhotoRatio(selected.kind, key) : cropChoice;
    try {
    const processed = await cropImageToRatio(file, ratio);
    const extension = processed.type.split('/')[1]; const path = `${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('church-media').upload(path, processed, { contentType: processed.type });
    if (error) setMessage(error.message); else { setSelected((item) => item ? { ...item, data: { ...item.data, [key]: `storage:${path}` } } : item); setMessage(ratio === 'none' ? 'Photo uploaded. Save to apply it.' : 'Photo cropped to the card shape and uploaded. Save to apply it.'); }
    } catch { setMessage('Photo could not be uploaded. Please try a different JPG, PNG or WebP file.'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!selected?.id || !window.confirm('Delete this content permanently?')) return;
    setBusy(true); const { data: gone, error } = await supabase.from('church_content').delete().eq('id', selected.id).select('id');
    if (error || !gone?.length) { const t = error?.message ?? 'Not deleted: you do not have permission to delete this.'; setMessage(t); toast.error(t); } else { toast.success('Content deleted.'); setSnapshot('');  setItems(items.filter((item) => item.id !== selected.id)); setSelected(null); client.invalidateQueries({ queryKey: ['church-content'] }); setMessage('Content deleted.'); } setBusy(false);
  }
  const inputClass = 'w-full rounded-sm border border-border bg-background text-foreground px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring';
  return <div className="ectf min-h-screen bg-secondary">
    <header className="bg-ocean text-primary-foreground"><div className="max-w-7xl mx-auto p-5 flex flex-wrap items-center justify-between gap-4"><Link to="/" className="flex items-center gap-2 text-sm"><ArrowLeft className="w-4 h-4" />ECF website</Link><p className="font-semibold flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-accent" />Content administration</p>{session && <Button variant="secondary" onClick={() => supabase.auth.signOut()}><LogOut />Sign out</Button>}</div></header>
    {checking ? <p className="p-12 text-center">Checking access…</p> : !session ? <main className="max-w-md mx-auto px-6 py-16"><h1 className="text-3xl font-semibold mb-8">Administrator sign in</h1><form onSubmit={login} className="space-y-5"><label className="block text-sm font-semibold">Email<input required type="email" autoComplete="username" className={`${inputClass} mt-2`} value={email} onChange={e=>setEmail(e.target.value)} /></label><label className="block text-sm font-semibold">Password<input required type="password" autoComplete="current-password" className={`${inputClass} mt-2`} value={password} onChange={e=>setPassword(e.target.value)} /></label><Button disabled={busy} className="w-full">Sign in</Button></form><Button variant="outline" className="w-full mt-4" disabled={busy} onClick={async()=>{setBusy(true); const result=await lovable.auth.signInWithOAuth('google',{redirect_uri:`${window.location.origin}/admin`}); if(result.error) setMessage(result.error.message);setBusy(false);}}>Continue with Google</Button><Button variant="link" className="mt-3 px-0" disabled={busy || !email} onClick={async()=>{setBusy(true);const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:`${window.location.origin}/admin`}});setMessage(error?.message ?? 'Check your email for a sign-in link.');setBusy(false);}}>Email me a sign-in link</Button><Button variant="link" className="mt-1 px-0 block" disabled={busy || !email} onClick={async()=>{setBusy(true);const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});setMessage(error?.message ?? 'Check your email for a password reset link.');setBusy(false);}}>Forgot password? Email me a reset link</Button><Button variant="link" className="mt-1 px-0 block" disabled={busy || !email || password.length < 8} onClick={async()=>{setBusy(true);const {error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:`${window.location.origin}/admin`}});setPassword('');setMessage(error?.message ?? 'Account created. Confirm your email, then ask the administrator to grant access.');setBusy(false);}}>New staff? Create an account (password 8+ characters)</Button><p role="status" className="text-sm mt-5">{message}</p></main> : !allowed ? <main className="max-w-xl mx-auto p-12"><h1 className="text-3xl font-semibold">Administrator access required</h1><p className="mt-4">This account is not authorised to manage the church website.</p><p role="status">{message}</p></main> : <main className="max-w-7xl mx-auto p-5 md:p-8"><div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-3xl font-semibold">ECF Admin Dashboard</h1><p className="text-sm text-muted-foreground mt-1">Choose a section, edit it, save, then use “View on website” to check it.</p></div><Button variant="outline" onClick={()=>setPreview('/')}><Eye />Preview website</Button></div><p role="status" className={`my-4 text-sm ${message ? 'rounded-md border border-primary/30 bg-primary/10 px-4 py-2 font-semibold text-primary' : 'min-h-6'}`}>{message}</p>{!items.length && isAdmin ? <Button disabled={busy} onClick={initialise}><Plus />Set up current website content</Button> : <><div className="grid lg:grid-cols-[220px_1fr] gap-8"><nav aria-label="Admin sections" className="bg-background border border-border rounded-lg shadow-sm p-3 h-fit lg:sticky lg:top-4 space-y-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto"><button aria-current={kind==='overview'} onClick={()=>leave(()=>{setKind('overview');setSelected(null);})} className={`w-full text-left text-sm px-2 py-2 rounded-sm font-semibold ${kind==='overview'?'bg-primary text-primary-foreground':'hover:bg-secondary'}`}>Dashboard</button><input type="search" aria-label="Find a section" placeholder="Find a section…" value={find} onChange={e=>setFind(e.target.value)} className={`${inputClass} text-sm`} />{groups.map(([g, list]) => { const shown = list.filter(k => visibleKinds.includes(k) && matches(k)); return shown.length ? <div key={g}><p className="px-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{g}</p>{shown.map(value=><button key={value} aria-current={kind===value} onClick={()=>leave(()=>{setKind(value);setSelected(null);setItemFind('');})} className={`w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${kind===value?'bg-primary text-primary-foreground font-semibold':'hover:bg-secondary'}`}>{kindLabels[value]}</button>)}</div> : null; })}</nav><section className="min-w-0"><h2 className="text-2xl font-semibold">{kind==='overview'?'Dashboard':kindLabels[kind]}</h2><p className="text-sm text-muted-foreground mb-5">{kind==='overview' ? '' : kindHints[kind]}</p>{kind === 'overview' ? <div className="space-y-4"><p className="text-sm text-muted-foreground -mt-3">Type what you want to change (e.g. a title, "slide", "footer"), or click a box below.</p><input type="search" aria-label="Search all content" placeholder="Search all sections and items…" value={find} onChange={e=>setFind(e.target.value)} className={`${inputClass} max-w-xl text-base`} />{find.trim().length > 1 && (()=>{ const q=find.trim().toLowerCase(); const hits=items.filter(i=>visibleKinds.includes(i.kind==='ministry'?'department':i.kind) && JSON.stringify(i.data).toLowerCase().includes(q)).slice(0,12); return <div className="bg-background border border-border rounded-lg shadow-sm p-4"><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Matching items ({hits.length})</p>{hits.length ? <ul className="divide-y divide-border">{hits.map(i=><li key={i.id}><button type="button" onClick={()=>leave(()=>{setKind(i.kind==='ministry'?'department':i.kind);editItem(i);})} className="w-full text-left py-2 flex justify-between gap-3 hover:text-primary"><span className="text-sm font-semibold truncate">{i.data.title || kindLabels[i.kind]}</span><span className="text-xs text-muted-foreground whitespace-nowrap">{kindLabels[i.kind]} · Edit →</span></button></li>)}</ul> : <p className="text-sm text-muted-foreground">No items match. Try the section boxes below.</p>}</div>; })()}<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{groups.map(([g, list]) => { const shown = list.filter(k => visibleKinds.includes(k) && matches(k)); return shown.length ? <div key={g} className="bg-background border border-border rounded-lg shadow-sm p-5"><h3 className="text-lg font-semibold mb-3">{g}</h3><ul className="divide-y divide-border">{shown.map(k => { const n = items.filter(i => i.kind === k || (k==='department' && i.kind==='ministry')).length; return <li key={k}><button type="button" onClick={()=>leave(()=>{setKind(k);setSelected(null);})} className="w-full text-left py-2.5 flex items-center justify-between gap-3 hover:text-primary"><span><span className="block text-sm font-semibold">{kindLabels[k]}</span><span className="block text-xs text-muted-foreground">{kindHints[k]}</span></span><span className="text-xs font-semibold text-primary whitespace-nowrap">{['analytics','requests','registrations','staff'].includes(k) ? 'Open →' : `${n} →`}</span></button></li>; })}</ul></div> : null; })}</div></div> : kind === 'staff' && isAdmin ? <StaffPanel staff={staff} email={staffEmail} setEmail={setStaffEmail} picked={staffKinds} setPicked={setStaffKinds} busy={busy} onSave={saveStaff} onAction={staffAction} /> : kind === 'applications' && isAdmin ? <JobApplicationsAdmin jobs={items.filter(i => i.kind === 'job')} /> : kind === 'registrations' && isAdmin ? <EventRegistrationsAdmin events={items.filter(i => i.kind === 'event')} /> : kind === 'analytics' ? <Analytics views={views} /> : kind === 'requests' ? <div className="space-y-3 max-w-4xl">{!requests.length && <p className="text-muted-foreground">No prayer requests yet.</p>}{requests.map(r => <article key={r.id} className="bg-background border border-border rounded-md p-4"><p className="text-xs text-muted-foreground">{r.kind} · {new Date(r.created_at).toLocaleString()} · {r.name || 'Anonymous'}{r.email ? ` · ${r.email}` : ''}{r.keep_private ? ' · name private' : ''}</p><p className="mt-2 whitespace-pre-line">{r.message}</p><div className="flex gap-2 mt-3"><Button size="sm" variant={r.approved ? 'outline' : 'default'} onClick={() => moderate(r.id, !r.approved)}>{r.approved ? 'Hide from wall' : 'Approve for wall'}</Button><Button size="sm" variant="destructive" onClick={() => window.confirm('Delete this request?') && moderate(r.id, null)}><Trash2 />Delete</Button></div></article>)}</div> : <div className="space-y-6">{!selected && <aside><input type="search" aria-label="Search items" placeholder="Search by title…" value={itemFind} onChange={e=>setItemFind(e.target.value)} className={`${inputClass} mb-4 max-w-md`} /><div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{items.filter(item=>(item.kind===kind || kind==='department' && item.kind==='ministry') && (!itemFind.trim() || JSON.stringify(item.data).toLowerCase().includes(itemFind.trim().toLowerCase()))).map(item=><div key={item.id} className="bg-background border border-border rounded-lg overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col">{thumb(item) && <img src={thumb(item)} alt="" loading="lazy" className="h-32 w-full object-cover bg-secondary" />}<button type="button" className="text-left p-4 flex-1" onClick={()=>editItem(item)}><span className={`text-[11px] font-bold uppercase tracking-wider ${item.published?'text-primary':'text-muted-foreground'}`}>{item.published?'Published':'Draft'} · #{item.position}</span><span className="block font-semibold mt-1 line-clamp-2">{item.data.title || kindLabels[item.kind]}</span>{item.kind==='registrationfield' && <span className="block text-xs text-muted-foreground mt-1">{item.data.field} · {item.data.type}{item.data.required==='yes'?' · required':''}</span>}{item.data.text && item.kind!=='registrationfield' && <span className="block text-sm text-muted-foreground mt-1 line-clamp-2">{item.data.text}</span>}</button><span className="flex items-center gap-4 px-4 py-3 border-t border-border"><button type="button" onClick={()=>editItem(item)} className="text-xs font-semibold text-primary hover:underline">Edit</button><button type="button" onClick={()=>setPreview(viewUrl(item))} aria-label="Preview" className="text-xs text-primary inline-flex items-center gap-1 hover:underline"><Eye className="w-3 h-3" />View</button>{item.kind==='nav' && <button type="button" onClick={()=>toggleNav(item)} className="text-xs text-primary inline-flex items-center gap-1 hover:underline">{item.published ? <><EyeOff className="w-3 h-3" />Remove from menu</> : <><Plus className="w-3 h-3" />Show in menu</>}</button>}</span></div>)}</div>{templates[kind] && (isAdmin || permitted.includes(kind)) && (!singletonKinds.includes(kind) || !items.some(item => item.kind === kind)) && <Button className="mt-4" variant="outline" onClick={()=>editItem({id:'',kind,data:{...templates[kind]},position:items.filter(i=>i.kind===kind).length,published:false})}><Plus />Add {kindLabels[kind].toLowerCase()}</Button>}</aside>}{selected ? <form onSubmit={save} className="space-y-5 max-w-4xl bg-background border border-border rounded-lg p-5 md:p-8 shadow-sm"><Button type="button" variant="ghost" size="sm" onClick={()=>leave(()=>setSelected(null))}><ArrowLeft />Back to all {kindLabels[kind].toLowerCase()}</Button><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-xl font-semibold">{selected.id?'Edit':'New'}: {kindLabels[kind]}</h2>{selected.id && <Button type="button" size="sm" variant="outline" onClick={()=>setPreview(viewUrl(selected))}><Eye />View on website</Button>}<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selected.published} onChange={e=>setSelected({...selected,published:e.target.checked})} />Published</label></div><div className="flex flex-wrap items-center gap-2 p-3 bg-background border border-border rounded-md"><span className="text-sm font-semibold">Editing language:</span>{(['sw','en'] as const).map(l=><Button key={l} type="button" size="sm" variant={editLang===l?'default':'outline'} onClick={()=>setEditLang(l)}>{l==='sw'?'Kiswahili (default)':'English'}</Button>)}<Button type="button" size="sm" variant="secondary" disabled={busy} onClick={translate}>Auto-translate to {editLang==='en'?'English':'Kiswahili'}</Button></div>{Object.entries(selected.data).filter(([k])=>!k.endsWith('_en') && k !== 'socialLinks' && !k.startsWith('givingAccount_') && !(selected.kind==='promotion' && ['animation', 'animationSteps'].includes(k)) && !(selected.kind==='photo' && !selected.id && k==='image') && !(['department', 'ministry'].includes(selected.kind) && ['group', 'legacyGroup'].includes(k))).sort(([x],[y])=>fieldOrder.indexOf(fieldGroup(x))-fieldOrder.indexOf(fieldGroup(y))).map(([key],idx,arr)=>{ const head = !idx || fieldGroup(arr[idx-1][0])!==fieldGroup(key); const ek = editLang==='en' && textKey(key) ? `${key}_en` : key; const value = selected.data[ek] ?? ''; return <Fragment key={key}>{head && <h3 className="pt-4 mt-2 border-t border-border text-xs font-bold uppercase tracking-widest text-primary first:border-0">{fieldGroup(key)}</h3>}<label className="block text-sm font-semibold">{(key==='featured' ? 'Leadership group' : pageTextLabels[key] ?? fieldNames[key]) || key.replace(/([A-Z])/g,' $1').replace(/^./,v=>v.toUpperCase())}{key==='office' && selected.kind==='leader' ? <><select aria-label="Governance office" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,office:e.target.value}})}><option value="">Not linked to an office page</option>{items.filter(i=>i.kind==='governance').map(o=><option key={o.id} value={o.data.slug || o.id}>{o.data.title} ({o.data.slug})</option>)}{value && !items.some(i=>i.kind==='governance' && (i.data.slug || i.id)===value) && <option value={value}>{value}</option>}</select><span className="block text-xs font-normal text-muted-foreground mt-1">The leader's photo and profile appear at the top of the chosen office page.</span></> : key==='careersOpen' ? <select aria-label="Careers page switch" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,careersOpen:e.target.value}})}><option value="yes">On — page is visible to visitors</option><option value="no">Off — page is hidden</option></select> : key==='registrationMode' ? <select aria-label="Event registration" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,registrationMode:e.target.value}})}><option value="none">No registration</option><option value="internal">Register on this website</option><option value="external">External registration link</option></select> : key==='field' && selected.kind==='registrationfield' ? <><input list="registration-core-fields" className={`${inputClass} mt-2`} placeholder="full_name" value={value} onChange={e=>setSelected({...selected,data:{...selected.data,field:e.target.value}})} /><datalist id="registration-core-fields">{['full_name','email','phone','church','notes'].map(k=><option key={k} value={k} />)}</datalist><span className="block text-xs font-normal text-muted-foreground mt-1">Use full_name, email, phone, church or notes to fill the standard columns; any other key appears under Additional details.</span></> : key==='type' && selected.kind==='registrationfield' ? <select aria-label="Field type" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,type:e.target.value}})}><option value="text">Short text</option><option value="email">Email</option><option value="tel">Phone number</option><option value="textarea">Long text</option><option value="list">Choice list</option></select> : key==='required' && selected.kind==='registrationfield' ? <select aria-label="Required" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,required:e.target.value}})}><option value="no">Optional</option><option value="yes">Required</option></select> : key==='office' ? <select aria-label="Governance office" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,office:e.target.value}})}><option value="">No office</option>{items.filter(i=>i.kind==='governance').map(o=><option key={o.id} value={o.id}>{o.data.title}</option>)}</select> : key==='animation' ? <select aria-label="Promotion animation" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,animation:e.target.value}})}><option value="slide">Slide in & gentle movement</option><option value="none">None</option></select> : key==='featured' ? <select aria-label="Leadership group" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,featured:e.target.value}})}>{(items.some(i=>i.kind==='leadergroup') ? items.filter(i=>i.kind==='leadergroup') : defaults.filter(d=>d.kind==='leadergroup')).sort((x,y)=>x.position-y.position).map(g=><option key={g.id} value={g.data.slug || g.id}>{g.data.title_en || g.data.title}</option>)}</select> : key==='category' && ['department', 'ministry'].includes(selected.kind) ? <select aria-label="Category" className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,category:e.target.value,parent:''}})}><option value="">Choose category</option>{items.filter(i=>i.kind==='departmentcategory').map(a=><option key={a.id} value={a.id}>{(editLang==='en' ? a.data.title_en : a.data.title) || a.data.title}{a.published ? '' : ' (draft)'}</option>)}</select> : key==='parent' && selected.kind==='nav' ? <select className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,parent:e.target.value}})}><option value="">Main menu</option>{[...new Map([{ id: '/about', title: 'About' }, { id: '/team', title: 'Governance' }, { id: '/departments', title: 'Ministries' }, ...items.filter(i=>i.kind==='nav' && i.id!==selected.id).map(i=>({ id: i.id, title: i.data.title }))].map(i=>[i.id,i])).values()].map(i=><option key={i.id} value={i.id}>{i.title} dropdown</option>)}{value && !['/about','/team','/departments',...items.filter(i=>i.kind==='nav').map(i=>i.id)].includes(value) && <option value={value}>{items.find(i=>i.kind==='nav' && i.data.href===value)?.data.title || value} dropdown</option>}</select> : key==='parent' ? <select className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,parent:e.target.value}})}><option value="">Top level (under its group)</option>{items.filter(i=>['department', 'ministry'].includes(i.kind) && i.id!==selected.id && i.data.category===selected.data.category).map(a=><option key={a.id} value={a.id}>{a.data.title}</option>)}</select> : key==='album' ? <select className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,album:e.target.value}})}><option value="">Choose album</option>{items.filter(i=>i.kind==='album').map(a=><option key={a.id} value={a.id}>{a.data.title}</option>)}</select> : key.toLowerCase().includes('image') ? <div className="mt-2 space-y-3"><select aria-label={fieldNames[key] || key} className={inputClass} value={value.startsWith('storage:')?'uploaded':value} onChange={e=>setSelected({...selected,data:{...selected.data,[ek]:e.target.value}})}>{value.startsWith('storage:') && <option value="uploaded">Uploaded photo</option>}<option value="">No photo</option>{Object.entries(photos).map(([name,url])=><option key={name} value={url}>{name}</option>)}</select><label className="block text-xs font-semibold">Photo shape when uploading<select aria-label="Photo shape when uploading" className={`${inputClass} mt-1`} value={cropChoice} onChange={e=>setCropChoice(e.target.value as CropRatio | 'auto')}><option value="auto">Match this card automatically</option>{cropRatioOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span className="block text-xs font-normal text-muted-foreground mt-1">{photoSizeLabel(cropChoice === 'auto' ? recommendedPhotoRatio(selected.kind, key) : cropChoice)}. Photos are trimmed from the centre to fill the frame; keep faces inside the centre. Logos and account details are kept whole.</span></label><span className="flex items-center gap-2 font-normal"><Upload className="w-4 h-4" /><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files?.[0],key)} /></span></div> : (/(text|body|bio|mission|verses)/i.test(key)) ? <textarea className={`${inputClass} mt-2`} rows={['body','bio'].includes(key)?8:3} placeholder={ek!==key ? selected.data[key] : undefined} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,[ek]:e.target.value}})} /> : <input className={`${inputClass} mt-2`} placeholder={ek!==key ? selected.data[key] : undefined} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,[ek]:e.target.value}})} />}</label></Fragment>; })}{['footer','leader','department','ministry'].includes(selected.kind) && <SocialLinksEditor data={selected.data} onChange={data=>setSelected({...selected,data})} />}{selected.kind==='home' && <GivingAccountsEditor data={selected.data} onChange={data=>setSelected({...selected,data})} upload={upload} busy={busy} />}{selected.kind==='promotion' && <PromotionAnimationEditor data={selected.data} onChange={animationSteps=>setSelected({...selected,data:{...selected.data,animationSteps}})} />}{(selected.kind==='album' || (selected.kind==='photo' && !selected.id)) && <GalleryPhotoQueue files={pendingPhotos} onChange={setPendingPhotos} busy={busy} />}<label className="block text-sm font-semibold">Order<input type="number" min="0" className={`${inputClass} mt-2`} value={selected.position} onChange={e=>setSelected({...selected,position:Number(e.target.value)})} /></label><div className="sticky bottom-0 -mx-5 md:-mx-8 -mb-5 md:-mb-8 px-5 md:px-8 py-4 bg-background/95 border-t border-border flex flex-wrap items-center justify-between gap-3"><span role="status" className={`text-sm font-semibold px-3 py-1 rounded-full ${saveError ? 'bg-destructive/10 text-destructive' : busy ? 'bg-secondary text-foreground' : dirty ? 'bg-accent/20 text-foreground' : savedAt ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>{saveError ? 'Not saved — try again' : busy ? 'Saving…' : dirty ? '● Unsaved changes' : savedAt ? `✓ Saved at ${savedAt}` : selected.id ? 'No changes yet' : 'New — not saved yet'}</span><Button disabled={busy || (!dirty && !pendingPhotos.length && !!selected.id)} type="submit"><Save />{busy?'Saving…':pendingPhotos.length ? `Save content & ${pendingPhotos.length} photos` : 'Save content'}</Button>{selected.id && <Button type="button" variant="destructive" disabled={busy} onClick={remove}><Trash2 />Delete</Button>}</div></form>   : null}</div>}</section></div></>}</main>}
    {preview && <div role="dialog" aria-modal="true" aria-label="Website preview" className="fixed inset-0 z-50 bg-foreground/60 p-3 md:p-8 flex"><div className="flex-1 flex flex-col bg-background rounded-md overflow-hidden border border-border"><div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-border bg-secondary"><p className="text-sm font-semibold truncate">Preview: {preview}</p><div className="flex gap-2"><Button size="sm" variant="ghost" asChild><a href={preview} target="_blank" rel="noreferrer"><ExternalLink />New tab</a></Button><Button size="sm" onClick={()=>setPreview('')}><X />Close</Button></div></div><iframe key={preview} src={preview} title="Website preview" className="flex-1 w-full bg-background" /></div></div>}
  </div>;
}
type StaffRow = { user_id: string; email: string; allowed_kinds: string[]; active: boolean; full_name: string };
function Analytics({ views }: { views: { path: string; visitor_id: string; device: string | null; referrer: string | null; created_at: string }[] }) {
  const count = (key: (v: typeof views[number]) => string) => Object.entries(views.reduce<Record<string, number>>((a, v) => { const k = key(v); a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
  const today = new Date().toISOString().slice(0, 10);
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10));
  const perDay = days.map(d => views.filter(v => v.created_at.startsWith(d)).length); const max = Math.max(1, ...perDay);
  const visitors = new Set(views.map(v => v.visitor_id)).size;
  const stats = [['Page views (30 days)', views.length], ['Unique visitors', visitors], ['Views today', views.filter(v => v.created_at.startsWith(today)).length], ['Pages per visitor', visitors ? (views.length / visitors).toFixed(1) : '0']];
  const List = ({ title, rows }: { title: string; rows: [string, number][] }) => <div className="bg-background border border-border rounded-md p-5"><h3 className="font-semibold mb-3">{title}</h3>{rows.length ? rows.slice(0, 8).map(([k, n]) => <div key={k} className="flex justify-between text-sm py-1.5 border-b border-border last:border-0"><span className="truncate pr-3">{k}</span><span className="font-semibold">{n}</span></div>) : <p className="text-sm text-muted-foreground">No data yet.</p>}</div>;
  return <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{stats.map(([l, v]) => <div key={l} className="bg-background border border-border rounded-md p-5"><p className="text-xs text-muted-foreground">{l}</p><p className="text-3xl font-semibold mt-1 text-primary">{v}</p></div>)}</div>
    <div className="bg-background border border-border rounded-md p-5"><h3 className="font-semibold mb-4">Daily views (last 14 days)</h3><div className="flex items-end gap-1.5 h-40">{perDay.map((n, i) => <div key={days[i]} className="flex-1 flex flex-col items-center gap-1" title={`${days[i]}: ${n}`}><span className="text-[10px] text-muted-foreground">{n || ''}</span><div className="w-full bg-primary rounded-t-sm" style={{ height: `${(n / max) * 100}%`, minHeight: 2 }} /><span className="text-[10px] text-muted-foreground">{days[i].slice(8)}</span></div>)}</div></div>
    <div className="grid md:grid-cols-3 gap-4"><List title="Top pages" rows={count(v => v.path)} /><List title="Devices" rows={count(v => v.device || 'unknown')} /><List title="Coming from" rows={count(v => { try { return v.referrer ? new URL(v.referrer).hostname : 'Direct / search'; } catch { return 'Other'; } })} /></div>
  </div>;
}

function StaffPanel({ staff, email, setEmail, picked, setPicked, busy, onSave, onAction }: { staff: StaffRow[]; email: string; setEmail: (v: string) => void; picked: string[]; setPicked: (v: string[]) => void; busy: boolean; onSave: (email: string, kinds: string[]) => void; onAction: (body: Record<string, unknown>, done: string) => Promise<boolean> }) {
  const options = kinds.filter(k => !['staff','registrations','applications'].includes(k));
  const [mode, setMode] = useState<'new' | 'existing'>('new');
  const [name, setName] = useState(''); const [pw, setPw] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const ticks = <div className="grid grid-cols-2 gap-2">{options.map(k => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={picked.includes(k)} onChange={e => setPicked(e.target.checked ? [...picked, k] : picked.filter(x => x !== k))} />{kindLabels[k]}</label>)}</div>;
  const input = 'w-full rounded-sm border border-border bg-background px-3 py-2';
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (editing) { if (await onAction({ action: 'permissions', userId: editing, kinds: picked }, 'Permissions saved.')) { setEditing(null); setEmail(''); setPicked([]); } return; }
    if (mode === 'existing') { onSave(email, picked); return; }
    if (await onAction({ action: 'create', email, password: pw, fullName: name, kinds: picked }, 'Staff account created. Share the email and password with them privately.')) { setName(''); setPw(''); setEmail(''); setPicked([]); }
  }
  return <div className="grid lg:grid-cols-2 gap-8 max-w-6xl">
    <form className="bg-background border border-border rounded-md p-5 space-y-4 h-fit" onSubmit={submit}>
      <h3 className="font-semibold flex items-center gap-2"><UserPlus className="w-4 h-4 text-primary" />{editing ? `Edit permissions: ${email}` : 'Add staff / user'}</h3>
      {!editing && <div className="flex gap-2"><Button type="button" size="sm" variant={mode === 'new' ? 'default' : 'outline'} onClick={() => setMode('new')}>Create new account</Button><Button type="button" size="sm" variant={mode === 'existing' ? 'default' : 'outline'} onClick={() => setMode('existing')}>Existing account</Button></div>}
      {!editing && mode === 'new' && <input placeholder="Full name" className={input} value={name} onChange={e => setName(e.target.value)} />}
      {!editing && <input required type="email" placeholder="staff@example.com" className={input} value={email} onChange={e => setEmail(e.target.value)} />}
      {!editing && mode === 'new' && <input required type="password" minLength={8} autoComplete="new-password" placeholder="Starting password (8+ characters)" className={input} value={pw} onChange={e => setPw(e.target.value)} />}
      {!editing && mode === 'existing' && <p className="text-sm text-muted-foreground">For someone who already created an account on the sign-in page.</p>}
      <p className="text-sm font-semibold">Sections they may edit</p>{ticks}
      <div className="flex gap-2"><Button disabled={busy}>{editing ? 'Save permissions' : mode === 'new' ? 'Create account' : 'Give access'}</Button>{editing && <Button type="button" variant="ghost" onClick={() => { setEditing(null); setEmail(''); setPicked([]); }}>Cancel</Button>}</div>
    </form>
    <div className="space-y-3"><h3 className="font-semibold">Staff accounts ({staff.length})</h3>{!staff.length && <p className="text-sm text-muted-foreground">No staff yet.</p>}{staff.map(s => <div key={s.user_id} className={`bg-background border border-border rounded-md p-4 ${s.active ? '' : 'opacity-70'}`}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold text-sm truncate">{s.full_name || s.email}</p>{s.full_name && <p className="text-xs text-muted-foreground truncate">{s.email}</p>}</div><span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${s.active ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>{s.active ? 'Active' : 'Disabled'}</span></div><p className="text-xs text-muted-foreground mt-2">{s.allowed_kinds.map(k => kindLabels[k] || k).join(', ') || 'No sections'}</p><div className="flex flex-wrap gap-2 mt-3"><Button size="sm" variant="outline" onClick={() => { setEditing(s.user_id); setEmail(s.email); setPicked(s.allowed_kinds); }}>Edit permissions</Button><Button size="sm" variant="secondary" disabled={busy} onClick={() => onAction({ action: s.active ? 'disable' : 'enable', userId: s.user_id }, s.active ? 'Account disabled — they can no longer sign in.' : 'Account enabled.')}>{s.active ? 'Disable account' : 'Enable account'}</Button><Button size="sm" variant="destructive" disabled={busy} onClick={() => window.confirm('Remove all website access for this person?') && onAction({ action: 'delete', userId: s.user_id }, 'Access removed.')}>Remove</Button></div></div>)}</div>
  </div>;
}
