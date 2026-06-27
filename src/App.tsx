import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play, Pause, Music, Video, Star, Search, X, ChevronDown,
  Headphones, ShoppingCart, LogOut, ShieldCheck, Eye, EyeOff,
  User, Check, Monitor, Smartphone,
  ChevronLeft, ChevronRight, Globe
} from 'lucide-react';

/* ─── types ─── */
interface Product {
  id: number; title: string; artist?: string; category: string;
  kind: 'track-audio'|'track-video'|'software'|'template'|'freebie';
  os?: 'windows'|'macos'|'both'|null;
  price: number; cover: string; duration?: string;
  audioPreview?: string; videoPreview?: string;
  version?: string;
  fileUrl?: string;   // Downloadable installer file (software / plugin / driver / template)
  fileName?: string;  // Original filename
}
interface CartItem extends Product { qty: number }
interface Order {
  id: string; date: string;
  items: { id: number; title: string; price: number; qty: number }[];
  totalUSD: number; method: 'M-PESA'|'Sendwave'|'Skrill'|'Bank Transfer'|'PayPal'; status: 'Paid';
  customer: string; userEmail: string;
}
interface AuthUser { email: string; password: string; name?: string; isAdmin?: boolean }

interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

interface Mixtape {
  id: number;
  title: string;
  dj?: string;
  type: 'audio' | 'video';
  cover: string;
  fileUrl: string; // the actual mixtape file (mp3/mp4) - used for both preview & download
  duration?: string;
  uploadedAt: string;
}

/* ─── previews ─── */
const AP1='https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
const AP2='https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3';
const AP3='https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3';
const VP='https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

/* ─── default catalog ─── */
const DEFAULT_CATALOG: Product[] = [
  { id:101, title:'Mad Ting', artist:'Wakuu Music & Boutross', category:'DJ Audio', kind:'track-audio', price:1.49, cover:'https://picsum.photos/seed/a1/600/400', duration:'04:19', audioPreview:AP1 },
  { id:102, title:'4L', artist:'NSG & Bien', category:'DJ Audio', kind:'track-audio', price:1.75, cover:'https://picsum.photos/seed/a2/600/400', duration:'03:37', audioPreview:AP2 },
  { id:103, title:'No One', artist:'Xowie & Stonebwoy', category:'DJ Audio', kind:'track-audio', price:1.99, cover:'https://picsum.photos/seed/a3/600/400', duration:'03:15', audioPreview:AP3 },
  { id:104, title:'Bad Dreams', artist:'Konshens', category:'DJ Audio', kind:'track-audio', price:1.29, cover:'https://picsum.photos/seed/a4/600/400', duration:'02:58', audioPreview:AP1 },
  { id:111, title:'Like Magic', artist:'Conkarah', category:'DJ Video', kind:'track-video', price:2.99, cover:'https://picsum.photos/seed/v1/600/400', duration:'01:58', videoPreview:VP },
  { id:112, title:'WAW', artist:'Samba Peuzzi', category:'DJ Video', kind:'track-video', price:3.49, cover:'https://picsum.photos/seed/v2/600/400', duration:'03:23', videoPreview:VP },
  { id:113, title:'Living Free', artist:'Odi Wa Muranga', category:'DJ Video', kind:'track-video', price:2.49, cover:'https://picsum.photos/seed/v3/600/400', duration:'02:38', videoPreview:VP },
  { id:114, title:'Itisha', artist:'Wakuu Music', category:'DJ Video', kind:'track-video', price:3.99, cover:'https://picsum.photos/seed/v4/600/400', duration:'04:31', videoPreview:VP },
  { id:201, title:'FL Studio 21', artist:'Image-Line', category:'Audio Editing', kind:'software', os:'windows', price:49, cover:'https://picsum.photos/seed/sw1/600/400' },
  { id:202, title:'VirtualDJ Pro', artist:'Atomix', category:'DJ Softwares', kind:'software', os:'windows', price:28, cover:'https://picsum.photos/seed/sw2/600/400' },
  { id:203, title:'CorelDRAW 2024', artist:'Corel', category:'Graphic Design', kind:'software', os:'windows', price:32, cover:'https://picsum.photos/seed/sw3/600/400' },
  { id:211, title:'Logic Pro X', artist:'Apple', category:'Audio Editing', kind:'software', os:'macos', price:45, cover:'https://picsum.photos/seed/ms1/600/400' },
  { id:212, title:'Final Cut Pro', artist:'Apple', category:'Video Editing', kind:'software', os:'macos', price:59, cover:'https://picsum.photos/seed/ms2/600/400' },
  { id:301, title:'Ableton Live 12', artist:'Ableton', category:'Audio Editing', kind:'software', os:'both', price:59, cover:'https://picsum.photos/seed/cp1/600/400' },
  { id:302, title:'Serato DJ Pro', artist:'Serato', category:'DJ Softwares', kind:'software', os:'both', price:39, cover:'https://picsum.photos/seed/cp2/600/400' },
  { id:303, title:'Premiere Pro 2025', artist:'Adobe', category:'Video Editing', kind:'software', os:'both', price:34, cover:'https://picsum.photos/seed/cp3/600/400' },
  { id:401, title:'Club Flyer Pack', artist:'Tuff Vybz', category:'Templates', kind:'template', price:8.99, cover:'https://picsum.photos/seed/t1/600/400' },
  { id:402, title:'Lower Thirds 30 Pack', artist:'Tuff Vybz', category:'Templates', kind:'template', price:7.99, cover:'https://picsum.photos/seed/t2/600/400' },
  { id:411, title:'Urban Afrobeat Cued Playlist', artist:'DJ TUFF REAL', category:'Serato Cued Playlists', kind:'track-audio', price:11.99, cover:'https://picsum.photos/seed/s1/600/400', audioPreview:AP1, duration:'04:19' },
  { id:412, title:'Dancehall Party Starters (Cued)', artist:'DJ TUFF REAL', category:'Serato Cued Playlists', kind:'track-audio', price:9.99, cover:'https://picsum.photos/seed/s2/600/400', audioPreview:AP2, duration:'03:37' },
  { id:421, title:'Pioneer DJ DDJ-FLX4 Driver', artist:'Pioneer DJ', category:'Drivers & Plugins', kind:'software', os:'both', price:0, cover:'https://picsum.photos/seed/dr1/600/400', version:'v1.03' },
  { id:422, title:'Serato Pitch n Time DJ Plugin', artist:'Serato', category:'Drivers & Plugins', kind:'software', os:'both', price:19.99, cover:'https://picsum.photos/seed/dr2/600/400', version:'v3.2' },
  { id:423, title:'Rane Seventy-Two Windows Driver', artist:'Rane', category:'Drivers & Plugins', kind:'software', os:'windows', price:0, cover:'https://picsum.photos/seed/dr3/600/400', version:'v1.2.1' },
  { id:501, title:'DJ Intro Pack FREE', artist:'Tuff Vybz', category:'Freebies', kind:'freebie', price:0, cover:'https://picsum.photos/seed/f1/600/400', audioPreview:AP1 },
  { id:502, title:'SFX Bundle FREE', artist:'Tuff Vybz', category:'Freebies', kind:'freebie', price:0, cover:'https://picsum.photos/seed/f2/600/400', audioPreview:AP2 },
  { id:503, title:'Poster Template FREE', artist:'Tuff Vybz', category:'Freebies', kind:'freebie', price:0, cover:'https://picsum.photos/seed/f3/600/400' },
  { id:504, title:'DJ Crossfade Pack FREE', artist:'Tuff Vybz', category:'Freebies', kind:'freebie', price:0, cover:'https://picsum.photos/seed/f4/600/400', audioPreview:AP3 },
];

const CURRENCIES = [
  { code:'USD', name:'United States Dollar', symbol:'$', rate:1 },
  { code:'EUR', name:'Euro', symbol:'€', rate:0.92 },
  { code:'GBP', name:'British Pound', symbol:'£', rate:0.79 },
  { code:'KES', name:'Kenyan Shilling', symbol:'KSh ', rate:129.5 },
  { code:'UGX', name:'Ugandan Shilling', symbol:'USh ', rate:3710 },
  { code:'TZS', name:'Tanzanian Shilling', symbol:'TSh ', rate:2620 },
  { code:'NGN', name:'Nigerian Naira', symbol:'₦', rate:1550 },
  { code:'GHS', name:'Ghanaian Cedi', symbol:'GH₵ ', rate:15.5 },
  { code:'ZAR', name:'South African Rand', symbol:'R ', rate:18.2 },
  { code:'INR', name:'Indian Rupee', symbol:'₹', rate:84 },
  { code:'JPY', name:'Japanese Yen', symbol:'¥', rate:155 },
  { code:'CNY', name:'Chinese Yuan', symbol:'¥', rate:7.25 },
  { code:'CAD', name:'Canadian Dollar', symbol:'C$', rate:1.36 },
  { code:'AUD', name:'Australian Dollar', symbol:'A$', rate:1.52 },
];

/* ═══════════ MAIN COMPONENT ═══════════ */
export default function App() {
  /* ── persistent backend ── */
  const [catalog, setCatalog] = useState<Product[]>(() => {
    try { return JSON.parse(localStorage.getItem('tvd_cat')||'null') || DEFAULT_CATALOG; } catch { return DEFAULT_CATALOG; }
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    try { return JSON.parse(localStorage.getItem('tvd_ord')||'null') || []; } catch { return []; }
  });
  const DEFAULT_MIXTAPES: Mixtape[] = [
    { id:9001, title:'Tuff Vybz Summer Heat Vol.1', dj:'DJ TUFF REAL', type:'audio', cover:'https://picsum.photos/seed/mx1/600/400', fileUrl:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', duration:'45:20', uploadedAt:'2026-01-15' },
    { id:9002, title:'Afro Reggae Mix 2026', dj:'DJ TUFF REAL', type:'audio', cover:'https://picsum.photos/seed/mx2/600/400', fileUrl:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', duration:'52:10', uploadedAt:'2026-02-02' },
    { id:9003, title:'Club Night Video Mix', dj:'DJ TUFF REAL', type:'video', cover:'https://picsum.photos/seed/mx3/600/400', fileUrl:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', duration:'38:00', uploadedAt:'2026-02-10' },
    { id:9004, title:'Dancehall VJ Set', dj:'DJ TUFF REAL', type:'video', cover:'https://picsum.photos/seed/mx4/600/400', fileUrl:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', duration:'41:30', uploadedAt:'2026-02-12' },
  ];
  const [mixtapes, setMixtapes] = useState<Mixtape[]>(() => {
    try { return JSON.parse(localStorage.getItem('tvd_mix')||'null') || DEFAULT_MIXTAPES; } catch { return DEFAULT_MIXTAPES; }
  });
  const DEMO_USER: AuthUser = { email:'demo@tuffvybz.com', password:'demo1026', name:'Demo Buyer', isAdmin:false };
  const [allUsers, setAllUsers] = useState<AuthUser[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('tvd_usr')||'null');
      const base: AuthUser[] = Array.isArray(stored) ? stored : [];
      // ensure demo buyer always exists with correct password
      const withoutDemo = base.filter(u => u.email.toLowerCase() !== 'demo@tuffvybz.com');
      return [DEMO_USER, ...withoutDemo];
    } catch { return [DEMO_USER]; }
  });

  // Admin is hardcoded + stored users
  const adminUser: AuthUser = { email:'admin', password:'admin1026', name:'Admin', isAdmin:true };
  const allUsersWithAdmin = [adminUser, ...allUsers];

  const [paymentSettings, setPaymentSettings] = useState(() => {
    try {
      const s = localStorage.getItem('tvd_pay_settings');
      return s ? JSON.parse(s) : {
        mpesaTill: '732784',
        stkPhone: '254732784153',
        sendwavePhone: '+254 732 784 153',
        skrillEmail: 'victech70@gmail.com',
        bankName: 'Equity Bank Kenya',
        bankAccName: 'TUFF VYBZ DJ POOL',
        bankAccNum: '1234567890123',
        bankBranch: 'Nairobi Corporate'
      };
    } catch {
      return {
        mpesaTill: '732784',
        stkPhone: '254732784153',
        sendwavePhone: '+254 732 784 153',
        skrillEmail: 'victech70@gmail.com',
        bankName: 'Equity Bank Kenya',
        bankAccName: 'TUFF VYBZ DJ POOL',
        bankAccNum: '1234567890123',
        bankBranch: 'Nairobi Corporate'
      };
    }
  });

  const [currentUser, setCurrentUser] = useState<AuthUser|null>(() => {
    try {
      const s = localStorage.getItem('tvd_me');
      if(!s) return null;
      const u = JSON.parse(s);
      if(u.email === 'admin') return adminUser;
      return u;
    } catch { return null; }
  });

  /* ── store state ── */
  const [page, setPage] = useState<'store'|'about'>('store');
  const [cur, setCur] = useState(CURRENCIES[0]);
  const [curOpen, setCurOpen] = useState(false);
  const [cat, setCat] = useState('All');
  const [osF, setOsF] = useState<'all'|'windows'|'macos'>('all');
  const [q, setQ] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [coOpen, setCoOpen] = useState(false);
  const [stkPhone, setStkPhone] = useState('254732784153');
  const [coPayMethod, setCoPayMethod] = useState<'M-PESA'|'Sendwave'|'Skrill'|'Bank Transfer'>('M-PESA');
  const [stk, setStk] = useState<'idle'|'sending'|'awaiting'|'ok'|'fail'>('idle');
  const [stkMsg, setStkMsg] = useState('');

  /* ── user reviews ── */
  const DEFAULT_REVIEWS: Review[] = [
    { id: '1', name: 'DJ Caleb', rating: 5, comment: 'Tuff Vybz has the cleanest Serato Cued Playlists on the market. Cut my set prep time in half!', date: '2026-02-12', verified: true },
    { id: '2', name: 'DJ Slick', rating: 5, comment: 'Ableton Live 12 and FL Studio 21 work flawlessly on my Windows rig. Great customer service too.', date: '2026-02-10', verified: true },
    { id: '3', name: 'VJ Afro', rating: 4, comment: 'The video mixtapes are absolutely fire. High quality and smooth transitions.', date: '2026-02-08', verified: true },
    { id: '4', name: 'DJ Mo', rating: 5, comment: 'Uncapped download speeds and very helpful floating WhatsApp bubble for enquiries. 10/10.', date: '2026-02-05', verified: true }
  ];
  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const s = localStorage.getItem('tvd_reviews');
      return s ? JSON.parse(s) : DEFAULT_REVIEWS;
    } catch { return DEFAULT_REVIEWS; }
  });
  // new review form input states
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  /* ── media ── */
  const audioRef = useRef<HTMLAudioElement|null>(null);
  const [now, setNow] = useState<Product|null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioPos, setAudioPos] = useState({c:0, t:0});
  const [videoModal, setVideoModal] = useState<Product|null>(null);

  /* ── mixtape UI ── */
  const [mixTab, setMixTab] = useState<'audio'|'video'>('audio');
  const [playingMix, setPlayingMix] = useState<Mixtape|null>(null);
  const [mixVideoModal, setMixVideoModal] = useState<Mixtape|null>(null);
  const [showDlGate, setShowDlGate] = useState(false);
  const [editMix, setEditMix] = useState<Partial<Mixtape>|null>(null);
  const mixAudioRef = useRef<HTMLAudioElement|null>(null);

  /* ── slideshow ── */
  const [slide, setSlide] = useState(0);
  const slideshow = useMemo(() => catalog.filter(p=>p.price>0).slice(0,10), [catalog]);

  /* ── auth modal ── */
  const [authShow, setAuthShow] = useState(false);
  const [authTab, setAuthTab] = useState<'login'|'signup'>('login');
  const [aEmail, setAEmail] = useState('');
  const [aPass, setAPass] = useState('');
  const [aName, setAName] = useState('');
  const [aShowPw, setAShowPw] = useState(false);
  const [aErr, setAErr] = useState('');

  /* ── admin ── */
  const [editP, setEditP] = useState<Partial<Product>|null>(null);
  const [adminTab, setAdminTab] = useState<'dash'|'catalog'|'mixtapes'|'payments'|'orders'|'users'>('catalog');

  /* ── persist everything ── */
  useEffect(() => { try { localStorage.setItem('tvd_cat', JSON.stringify(catalog)); } catch {} }, [catalog]);
  useEffect (() => { try { localStorage.setItem('tvd_ord', JSON.stringify(orders)); } catch {} }, [orders]);
  useEffect (() => { try { localStorage.setItem('tvd_usr', JSON.stringify(allUsers)); } catch {} }, [allUsers]);
  useEffect (() => { try { localStorage.setItem('tvd_mix', JSON.stringify(mixtapes)); } catch {} }, [mixtapes]);
  useEffect (() => { try { localStorage.setItem('tvd_pay_settings', JSON.stringify(paymentSettings)); } catch {} }, [paymentSettings]);
  useEffect (() => { try { localStorage.setItem('tvd_reviews', JSON.stringify(reviews)); } catch {} }, [reviews]);
  useEffect (() => {
    if(currentUser) try { localStorage.setItem('tvd_me', JSON.stringify(currentUser)); } catch {}
    else try { localStorage.removeItem('tvd_me'); } catch {}
  }, [currentUser]);

  /* ── audio time update ── */
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const up = () => {
      // 15 seconds limit for Serato Cued Playlists category
      if (now?.category === 'Serato Cued Playlists' && a.currentTime >= 15) {
        a.pause();
        a.currentTime = 0;
        setPlaying(false);
        alert('15-Second Preview Limit Reached! Purchase / Download this Serato Cued Playlist to listen to full tracks.');
        return;
      }
      setAudioPos({ c: a.currentTime, t: a.duration || 0 });
    };
    const end = () => setPlaying(false);
    a.addEventListener('timeupdate', up);
    a.addEventListener('ended', end);
    return () => { a.removeEventListener('timeupdate', up); a.removeEventListener('ended', end); };
  }, [now]);

  /* ── slideshow auto-advance ── */
  useEffect(() => {
    if (!slideshow.length) return;
    const i = setInterval(() => setSlide(s => (s + 1) % slideshow.length), 4500);
    return () => clearInterval(i);
  }, [slideshow.length]);

  /* ═══════ HELPERS ═══════ */
  const fmt = (usd: number) => {
    const v = usd * cur.rate;
    return ['KES','UGX'].includes(cur.code) ? `${cur.symbol}${Math.round(v).toLocaleString()}` : `${cur.symbol}${v.toFixed(2)}`;
  };

  const filtered = useMemo(() => catalog.filter(p => {
    if (cat !== 'All' && p.category !== cat) return false;
    if (osF !== 'all' && p.kind === 'software' && p.os !== osF && p.os !== 'both') return false;
    if (q && !((p.title + ' ' + (p.artist || '')).toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  }), [catalog, cat, osF, q]);

  const cartUSD = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);
  const cartN = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  /* ═══════ AUTH ═══════ */
  const handleAuth = () => {
    setAErr('');
    if (authTab === 'login') {
      const u = allUsersWithAdmin.find(x => (x.email.toLowerCase() === aEmail.toLowerCase() || x.email === aEmail) && x.password === aPass);
      if (u) {
        setCurrentUser(u);
        setAuthShow(false);
        setAEmail(''); setAPass('');
        if (u.isAdmin) {
          setPage('store'); // admin opens admin view via the route below
        }
      } else {
        setAErr('Invalid email or password');
      }
    } else {
      if (allUsers.some(x => x.email.toLowerCase() === aEmail.toLowerCase())) { setAErr('Email already exists'); return; }
      const nu: AuthUser = { email: aEmail, password: aPass, name: aName || aEmail.split('@')[0], isAdmin: false };
      setAllUsers(p => [...p, nu]);
      setCurrentUser(nu);
      setAuthShow(false);
      setAEmail(''); setAPass(''); setAName('');
    }
  };

  const logout = () => { setCurrentUser(null); setCart([]); };

  /* ── file upload → base64 (works offline, persists in backend) ── */
  const handleUpload = (file: File | undefined, field: 'cover'|'audioPreview'|'videoPreview'|'fileUrl') => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (field === 'fileUrl') {
        setEditP(prev => ({ ...(prev||{}), fileUrl: reader.result as string, fileName: file.name }));
      } else {
        setEditP(prev => ({ ...(prev||{}), [field]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  /* ── mixtape upload ── */
  const handleMixUpload = (file: File | undefined, field: 'cover'|'fileUrl') => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setEditMix(prev => ({ ...(prev||{}), [field]: reader.result as string }));
    reader.readAsDataURL(file);
  };

  /* ── mixtape download ── gates non-signed-in users */
  const handleMixDownload = (m: Mixtape) => {
    if (!currentUser) {
      setShowDlGate(true);
      return;
    }
    // signed in - trigger download
    const a = document.createElement('a');
    a.href = m.fileUrl;
    a.download = `${m.title.replace(/[^a-z0-9]+/gi,'_')}.${m.type==='audio'?'mp3':'mp4'}`;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  /* ── mixtape audio toggle ── */
  const toggleMixAudio = (m: Mixtape) => {
    if (playingMix?.id === m.id) {
      mixAudioRef.current?.pause();
      setPlayingMix(null);
      return;
    }
    setPlayingMix(m);
    setTimeout(() => {
      if (mixAudioRef.current) {
        mixAudioRef.current.src = m.fileUrl;
        mixAudioRef.current.play().catch(()=>{});
      }
    }, 10);
  };

  /* ── submit review ── */
  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthShow(true);
      setAuthTab('login');
      return;
    }
    if (!newComment.trim()) return;
    const nr: Review = {
      id: String(Date.now()),
      name: currentUser.name || currentUser.email.split('@')[0],
      rating: newRating,
      comment: newComment,
      date: new Date().toISOString().slice(0, 10),
      verified: true
    };
    setReviews(prev => [nr, ...prev]);
    setNewComment('');
    setNewRating(5);
    alert('Thank you! Your review has been published.');
  };

  /* ═══════ CART & CHECKOUT ═══════ */
  const addToCart = (p: Product) => {
    if (!currentUser) { setAuthShow(true); setAuthTab('login'); return; }
    setCart(c => {
      const f = c.find(x => x.id === p.id);
      if (f) return c.map(x => x.id === p.id ? { ...x, qty: x.qty + 1 } : x);
      return [...c, { ...p, qty: 1 }];
    });
    setCartOpen(true);
  };

  const toggleAudio = (p: Product) => {
    if (!p.audioPreview) return;
    if (now?.id === p.id && playing) { audioRef.current?.pause(); setPlaying(false); return; }
    setNow(p);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.src = p.audioPreview!;
        audioRef.current.play().then(() => setPlaying(true));
      }
    }, 10);
  };

  const sendStk = async () => {
    if (!stkPhone.match(/^254\d{9}$/)) { setStk('fail'); setStkMsg('Enter valid number: 2547...'); return; }
    setStk('sending'); setStkMsg('Requesting access token...');
    await new Promise(r => setTimeout(r, 800));
    setStk('awaiting'); setStkMsg('STK Push sent to ' + stkPhone + ' — check your phone');
    await new Promise(r => setTimeout(r, 2200));
    if (Math.random() > 0.08) { setStk('ok'); setStkMsg('Payment received ✓ M-PESA Confirmed'); }
    else { setStk('fail'); setStkMsg('Payment cancelled / timeout. Try again.'); }
  };

  const completeCheckout = (m: 'M-PESA'|'Sendwave'|'Skrill'|'Bank Transfer') => {
    if (!currentUser) return;
    const o: Order = {
      id: 'TVDP-' + Math.floor(4000 + Math.random() * 9999),
      date: new Date().toISOString().slice(0, 10),
      items: cart.map(i => ({ id: i.id, title: (i.artist ? i.artist + ' - ' : '') + i.title, price: i.price, qty: i.qty })),
      totalUSD: cartUSD, method: m, status: 'Paid',
      customer: m === 'M-PESA' ? stkPhone : currentUser.email,
      userEmail: currentUser.email,
    };
    setOrders(p => [o, ...p]);
    setCart([]); setCoOpen(false); setCartOpen(false); setStk('idle'); setStkMsg('');
    alert('Order ' + o.id + ' complete! Downloads unlocked.');
  };

  /* ═══════════════════════════════════════════════════ */
  /* ═══════════════ ADMIN VIEW ═══════════════════════ */
  /* ═══════════════════════════════════════════════════ */
  if (currentUser?.isAdmin) {
    return (
      <div className="min-h-screen bg-[#0d0f16] text-neutral-200" style={{ fontFamily: 'Inter,system-ui,sans-serif' }}>
        <header className="h-[48px] border-b border-neutral-800 bg-[#12151f] flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Headphones className="text-rose-500 h-4 w-4" />
            <span className="font-bold text-sm tracking-tight">TUFF VYBZ ADMIN</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-neutral-400">admin</span>
            <button onClick={logout} className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white"><LogOut className="h-3 w-3" /> Sign Out</button>
          </div>
        </header>
        <div className="flex">
          <aside className="w-[170px] border-r border-neutral-800 bg-[#101219] hidden md:flex md:flex-col py-4 px-2 gap-0.5">
            {([['dash','Dashboard','📊'],['catalog','Catalog','🎵'],['mixtapes','Mixtapes','🎧'],['payments','Payments','💳'],['orders','Orders','📦'],['users','Users','👤']] as const).map(([id,label,emoji])=>(
              <button key={id} onClick={()=>setAdminTab(id)} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] font-semibold transition ${adminTab===id?'bg-rose-600 text-white':'text-neutral-300 hover:bg-neutral-800'}`}>{emoji} {label}</button>
            ))}
          </aside>
          <main className="flex-1 p-5 max-w-5xl">
            {adminTab === 'dash' && (
              <div className="space-y-4">
                <h1 className="text-xl font-black">Dashboard</h1>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    ['Revenue','$'+orders.filter(o=>o.status==='Paid').reduce((s,o)=>s+o.totalUSD,0).toFixed(2)],
                    ['Orders',String(orders.length)],
                    ['Products',String(catalog.length)],
                    ['Users',String(allUsers.length+1)],
                  ].map(([l,v])=>(
                    <div key={String(l)} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4"><div className="text-[11px] text-neutral-400">{l}</div><div className="text-lg font-black mt-1">{v}</div></div>
                  ))}
                </div>
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                  <div className="text-sm font-bold mb-2">Recent Orders</div>
                  <table className="w-full text-[11px]">
                    <thead className="text-neutral-400"><tr><th className="text-left py-1">ID</th><th>Customer</th><th>Method</th><th>Total</th><th>Status</th></tr></thead>
                    <tbody>{orders.slice(0,6).map(o=>(
                      <tr key={o.id} className="border-t border-neutral-800"><td className="py-2">{o.id}</td><td>{o.customer}</td><td>{o.method}</td><td>${o.totalUSD.toFixed(2)}</td><td className="text-emerald-400">{o.status}</td></tr>
                    ))}{!orders.length && <tr><td colSpan={5} className="py-6 text-center text-neutral-500">No orders yet</td></tr>}</tbody>
                  </table>
                </div>
              </div>
            )}
            {adminTab === 'catalog' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <h1 className="text-xl font-black">Catalog & Files</h1>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Upload new files, or edit / delete existing ones below</p>
                  </div>
                  <button onClick={()=>setEditP({id:Date.now(),title:'',artist:'',category:'Audio Editing',kind:'software',os:'both',price:0,cover:''})} className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>
                    Upload New File
                  </button>
                </div>
                {editP && (
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                    <div className="text-sm font-bold mb-3">{catalog.find(t=>t.id===editP.id)?'Edit':'Add'} Product</div>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-neutral-400 font-bold uppercase">Title</label>
                        <input value={editP.title||''} onChange={e=>setEditP({...editP,title:e.target.value})} placeholder="Title" className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-rose-500 outline-none w-full"/>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-neutral-400 font-bold uppercase">Artist / Brand</label>
                        <input value={editP.artist||''} onChange={e=>setEditP({...editP,artist:e.target.value})} placeholder="Artist" className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-rose-500 outline-none w-full"/>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-neutral-400 font-bold uppercase">Category</label>
                        <input value={editP.category||''} onChange={e=>setEditP({...editP,category:e.target.value})} placeholder="Category" className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-rose-500 outline-none w-full"/>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-neutral-400 font-bold uppercase">Kind</label>
                        <select value={editP.kind||'software'} onChange={e=>setEditP({...editP,kind:e.target.value as any})} className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-rose-500 outline-none w-full">
                          <option value="track-audio">track-audio</option><option value="track-video">track-video</option><option value="software">software</option><option value="template">template</option><option value="freebie">freebie</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-neutral-400 font-bold uppercase">OS Compatibility</label>
                        <select value={editP.os||'both'} onChange={e=>setEditP({...editP,os:e.target.value as any})} className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-rose-500 outline-none w-full">
                          <option value="both">both</option><option value="windows">windows</option><option value="macos">macos</option><option value="">none</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-neutral-400 font-bold uppercase">Price (USD)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={editP.price !== undefined ? editP.price : ''}
                          onChange={e => setEditP({ ...editP, price: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
                          placeholder="Price USD"
                          className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-rose-500 outline-none w-full"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-neutral-400 font-bold uppercase">Version (Optional)</label>
                        <input
                          type="text"
                          value={editP.version || ''}
                          onChange={e => setEditP({ ...editP, version: e.target.value })}
                          placeholder="e.g. v1.2"
                          className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:border-rose-500 outline-none w-full"
                        />
                      </div>
                    </div>

                    {/* ── UPLOAD ZONE ── */}
                    <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                      {/* Cover upload */}
                      <div className="bg-[#080a10] border border-neutral-700 rounded-lg p-3">
                        <div className="text-[11px] font-bold text-neutral-300 mb-2">Cover Image</div>
                        {editP.cover && <img src={editP.cover} className="w-full h-20 object-cover rounded mb-2"/>}
                        <label className="block w-full text-center cursor-pointer bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold py-1.5 rounded">
                          Upload Image
                          <input type="file" accept="image/*" className="hidden" onChange={e=>handleUpload(e.target.files?.[0], 'cover')}/>
                        </label>
                        <input value={(editP.cover||'').startsWith('data:')?'':editP.cover||''} onChange={e=>setEditP({...editP,cover:e.target.value})} placeholder="or paste URL" className="w-full mt-2 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-[10px]"/>
                      </div>
                      {/* Audio upload */}
                      <div className="bg-[#080a10] border border-neutral-700 rounded-lg p-3">
                        <div className="text-[11px] font-bold text-neutral-300 mb-2">Audio File</div>
                        {editP.audioPreview && <audio src={editP.audioPreview} controls className="w-full h-8 mb-2"/>}
                        <label className="block w-full text-center cursor-pointer bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold py-1.5 rounded">
                          Upload Audio
                          <input type="file" accept="audio/*" className="hidden" onChange={e=>handleUpload(e.target.files?.[0], 'audioPreview')}/>
                        </label>
                        <input value={(editP.audioPreview||'').startsWith('data:')?'':editP.audioPreview||''} onChange={e=>setEditP({...editP,audioPreview:e.target.value})} placeholder="or paste URL" className="w-full mt-2 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-[10px]"/>
                      </div>
                      {/* Video upload */}
                      <div className="bg-[#080a10] border border-neutral-700 rounded-lg p-3">
                        <div className="text-[11px] font-bold text-neutral-300 mb-2">Video File</div>
                        {editP.videoPreview && <video src={editP.videoPreview} className="w-full h-20 object-cover rounded mb-2"/>}
                        <label className="block w-full text-center cursor-pointer bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold py-1.5 rounded">
                          Upload Video
                          <input type="file" accept="video/*" className="hidden" onChange={e=>handleUpload(e.target.files?.[0], 'videoPreview')}/>
                        </label>
                        <input value={(editP.videoPreview||'').startsWith('data:')?'':editP.videoPreview||''} onChange={e=>setEditP({...editP,videoPreview:e.target.value})} placeholder="or paste URL" className="w-full mt-2 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-[10px]"/>
                      </div>
                      {/* Software / Installer / Plugin upload */}
                      <div className="bg-[#080a10] border border-emerald-700/50 rounded-lg p-3">
                        <div className="text-[11px] font-bold text-emerald-300 mb-2">📦 Software / Installer / Plugin File</div>
                        {editP.fileUrl && (
                          <div className="bg-neutral-950 border border-neutral-800 rounded px-2 py-1.5 mb-2 text-[10px] text-neutral-300 truncate">
                            ✓ {editP.fileName || 'File ready'}
                          </div>
                        )}
                        <label className="block w-full text-center cursor-pointer bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold py-1.5 rounded">
                          Upload Software / .zip / .exe / .dmg / .pkg
                          <input
                            type="file"
                            accept=".exe,.dmg,.pkg,.zip,.rar,.msi,.app,.deb,.appimage,.7z,application/*"
                            className="hidden"
                            onChange={e=>handleUpload(e.target.files?.[0], 'fileUrl')}
                          />
                        </label>
                        <input value={(editP.fileUrl||'').startsWith('data:')?'':editP.fileUrl||''} onChange={e=>setEditP({...editP,fileUrl:e.target.value})} placeholder="or paste file URL" className="w-full mt-2 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-[10px]"/>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <button onClick={()=>{
                        if(!editP?.title) return;
                        const t = { ...editP, cover: editP.cover || 'https://picsum.photos/seed/x/600/400' } as Product;
                        setCatalog(ts => ts.find(x=>x.id===t.id) ? ts.map(x=>x.id===t.id?t:x) : [t,...ts]);
                        setEditP(null);
                      }} className="bg-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"><Check className="w-3 h-3"/> Save Product</button>
                      <button onClick={()=>setEditP(null)} className="bg-neutral-800 px-3 py-1.5 rounded-lg text-xs">Cancel</button>
                    </div>
                  </div>
                )}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-auto">
                  <table className="w-full text-[11px]">
                    <thead className="bg-[#080a10] text-neutral-400"><tr><th className="text-left px-3 py-2">Product</th><th>Category</th><th>OS</th><th>Price</th><th>Actions</th></tr></thead>
                    <tbody>{catalog.map(p=>(
                      <tr key={p.id} className="border-t border-neutral-800">
                        <td className="px-3 py-2 flex items-center gap-2"><img src={p.cover} className="w-8 h-6 object-cover rounded bg-neutral-800"/> <span className="font-semibold max-w-[160px] truncate">{p.title}</span></td>
                        <td className="text-neutral-300">{p.category}</td>
                        <td>{p.os||'-'}</td>
                        <td className="font-bold">${p.price.toFixed(2)}</td>
                        <td className="py-2">
                          <div className="flex gap-1">
                            <button onClick={()=>setEditP(p)} className="bg-sky-600/80 hover:bg-sky-600 text-white px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>
                              Edit
                            </button>
                            <button onClick={()=>{if(confirm('Delete "'+p.title+'"?'))setCatalog(ts=>ts.filter(x=>x.id!==p.id));}} className="bg-red-600/80 hover:bg-red-600 text-white px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </div>
            )}
            {adminTab === 'mixtapes' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <h1 className="text-xl font-black">Mixtapes</h1>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Upload audio or video mixtapes — free for signed-in users</p>
                  </div>
                  <button onClick={()=>setEditMix({id:Date.now(),title:'',dj:'DJ TUFF REAL',type:'audio',cover:'',fileUrl:'',duration:'',uploadedAt:new Date().toISOString().slice(0,10)})} className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>
                    Upload Mixtape
                  </button>
                </div>

                {editMix && (
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                    <div className="text-sm font-bold mb-3">{mixtapes.find(m=>m.id===editMix.id)?'Edit':'Upload'} Mixtape</div>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                      <input value={editMix.title||''} onChange={e=>setEditMix({...editMix,title:e.target.value})} placeholder="Mixtape title" className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2"/>
                      <input value={editMix.dj||''} onChange={e=>setEditMix({...editMix,dj:e.target.value})} placeholder="DJ name" className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2"/>
                      <select value={editMix.type||'audio'} onChange={e=>setEditMix({...editMix,type:e.target.value as any})} className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2">
                        <option value="audio">audio</option><option value="video">video</option>
                      </select>
                      <input value={editMix.duration||''} onChange={e=>setEditMix({...editMix,duration:e.target.value})} placeholder="Duration e.g. 45:20" className="bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2"/>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 mt-3">
                      <div className="bg-[#080a10] border border-neutral-700 rounded-lg p-3">
                        <div className="text-[11px] font-bold text-neutral-300 mb-2">Cover Image</div>
                        {editMix.cover && <img src={editMix.cover} className="w-full h-20 object-cover rounded mb-2"/>}
                        <label className="block w-full text-center cursor-pointer bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold py-1.5 rounded">
                          Upload Cover
                          <input type="file" accept="image/*" className="hidden" onChange={e=>handleMixUpload(e.target.files?.[0],'cover')}/>
                        </label>
                        <input value={(editMix.cover||'').startsWith('data:')?'':editMix.cover||''} onChange={e=>setEditMix({...editMix,cover:e.target.value})} placeholder="or paste URL" className="w-full mt-2 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-[10px]"/>
                      </div>
                      <div className="bg-[#080a10] border border-neutral-700 rounded-lg p-3">
                        <div className="text-[11px] font-bold text-neutral-300 mb-2">Mixtape File ({editMix.type||'audio'})</div>
                        {editMix.fileUrl && (editMix.type==='video' ? <video src={editMix.fileUrl} className="w-full h-20 object-cover rounded mb-2"/> : <audio src={editMix.fileUrl} controls className="w-full h-8 mb-2"/>)}
                        <label className="block w-full text-center cursor-pointer bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold py-1.5 rounded">
                          Upload {editMix.type==='video'?'Video':'Audio'} File
                          <input type="file" accept={editMix.type==='video'?'video/*':'audio/*'} className="hidden" onChange={e=>handleMixUpload(e.target.files?.[0],'fileUrl')}/>
                        </label>
                        <input value={(editMix.fileUrl||'').startsWith('data:')?'':editMix.fileUrl||''} onChange={e=>setEditMix({...editMix,fileUrl:e.target.value})} placeholder="or paste URL" className="w-full mt-2 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-[10px]"/>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <button onClick={()=>{
                        if(!editMix.title || !editMix.fileUrl){alert('Please add a title and upload the mixtape file');return;}
                        const m = {...editMix, cover: editMix.cover || 'https://picsum.photos/seed/mx/600/400', uploadedAt: editMix.uploadedAt || new Date().toISOString().slice(0,10)} as Mixtape;
                        setMixtapes(ms => ms.find(x=>x.id===m.id) ? ms.map(x=>x.id===m.id?m:x) : [m,...ms]);
                        setEditMix(null);
                      }} className="bg-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"><Check className="w-3 h-3"/> Save Mixtape</button>
                      <button onClick={()=>setEditMix(null)} className="bg-neutral-800 px-3 py-1.5 rounded-lg text-xs">Cancel</button>
                    </div>
                  </div>
                )}

                <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-auto">
                  <table className="w-full text-[11px]">
                    <thead className="bg-[#080a10] text-neutral-400"><tr><th className="text-left px-3 py-2">Mixtape</th><th>Type</th><th>DJ</th><th>Duration</th><th>Uploaded</th><th>Actions</th></tr></thead>
                    <tbody>{mixtapes.map(m=>(
                      <tr key={m.id} className="border-t border-neutral-800">
                        <td className="px-3 py-2 flex items-center gap-2"><img src={m.cover} className="w-8 h-6 object-cover rounded bg-neutral-800"/> <span className="font-semibold max-w-[180px] truncate">{m.title}</span></td>
                        <td className={m.type==='video'?'text-rose-400':'text-emerald-400'}>{m.type}</td>
                        <td className="text-neutral-300">{m.dj||'-'}</td>
                        <td>{m.duration||'-'}</td>
                        <td className="text-neutral-400">{m.uploadedAt}</td>
                        <td className="py-2">
                          <div className="flex gap-1">
                            <button onClick={()=>setEditMix(m)} className="bg-sky-600/80 hover:bg-sky-600 text-white px-2.5 py-1 rounded text-[10px] font-bold">Edit</button>
                            <button onClick={()=>{if(confirm('Delete "'+m.title+'"?'))setMixtapes(ms=>ms.filter(x=>x.id!==m.id));}} className="bg-red-600/80 hover:bg-red-600 text-white px-2.5 py-1 rounded text-[10px] font-bold">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}{!mixtapes.length && <tr><td colSpan={6} className="py-6 text-center text-neutral-500">No mixtapes yet — upload your first one!</td></tr>}</tbody>
                  </table>
                </div>
              </div>
            )}
            {adminTab === 'payments' && (
              <div className="space-y-4 max-w-2xl">
                <div>
                  <h1 className="text-xl font-black">Payment Gateway Settings</h1>
                  <p className="text-[11px] text-neutral-400 mt-0.5">Modify receiver numbers, email addresses, and bank accounts instantly</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 text-xs text-neutral-300">
                  {/* M-PESA */}
                  <div>
                    <h3 className="font-extrabold text-sm text-emerald-400 mb-2 border-b border-neutral-800 pb-1 flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4"/> M-PESA STK Push
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">M-PESA Till / Account Number (Display)</label>
                        <input value={paymentSettings.mpesaTill} onChange={e=>setPaymentSettings({...paymentSettings, mpesaTill:e.target.value})} className="w-full bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-rose-500 text-white"/>
                      </div>
                      <div>
                        <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">STK Test Receiver Phone</label>
                        <input value={paymentSettings.stkPhone} onChange={e=>setPaymentSettings({...paymentSettings, stkPhone:e.target.value})} className="w-full bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-rose-500 text-white"/>
                      </div>
                    </div>
                  </div>

                  {/* Sendwave */}
                  <div className="pt-2">
                    <h3 className="font-extrabold text-sm text-sky-400 mb-2 border-b border-neutral-800 pb-1">
                      Sendwave Settings
                    </h3>
                    <div>
                      <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">Sendwave Phone / Account</label>
                      <input value={paymentSettings.sendwavePhone} onChange={e=>setPaymentSettings({...paymentSettings, sendwavePhone:e.target.value})} className="w-full bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-rose-500 text-white"/>
                    </div>
                  </div>

                  {/* Skrill */}
                  <div className="pt-2">
                    <h3 className="font-extrabold text-sm text-purple-400 mb-2 border-b border-neutral-800 pb-1">
                      Skrill Settings
                    </h3>
                    <div>
                      <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">Skrill Email Receiver</label>
                      <input value={paymentSettings.skrillEmail} onChange={e=>setPaymentSettings({...paymentSettings, skrillEmail:e.target.value})} className="w-full bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-rose-500 text-white"/>
                    </div>
                  </div>

                  {/* Bank Transfer */}
                  <div className="pt-2">
                    <h3 className="font-extrabold text-sm text-amber-400 mb-2 border-b border-neutral-800 pb-1">
                      Bank Transfer Settings
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">Bank Name</label>
                        <input value={paymentSettings.bankName} onChange={e=>setPaymentSettings({...paymentSettings, bankName:e.target.value})} className="w-full bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-rose-500 text-white"/>
                      </div>
                      <div>
                        <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">Account Name</label>
                        <input value={paymentSettings.bankAccName} onChange={e=>setPaymentSettings({...paymentSettings, bankAccName:e.target.value})} className="w-full bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-rose-500 text-white"/>
                      </div>
                      <div>
                        <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">Account Number</label>
                        <input value={paymentSettings.bankAccNum} onChange={e=>setPaymentSettings({...paymentSettings, bankAccNum:e.target.value})} className="w-full bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-rose-500 text-white"/>
                      </div>
                      <div>
                        <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">Branch Name</label>
                        <input value={paymentSettings.bankBranch} onChange={e=>setPaymentSettings({...paymentSettings, bankBranch:e.target.value})} className="w-full bg-[#080a10] border border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-rose-500 text-white"/>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button onClick={()=>{alert('Payment settings saved and updated live!');}} className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2 rounded-lg font-bold">
                      Save & Apply Live
                    </button>
                  </div>
                </div>
              </div>
            )}
            {adminTab === 'orders' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h1 className="text-xl font-black">Orders</h1>
                  {orders.length>0 && <button onClick={()=>{if(confirm('Clear ALL orders?'))setOrders([]);}} className="bg-neutral-800 hover:bg-red-900/40 px-3 py-1.5 rounded-lg text-[11px] font-bold">Clear All</button>}
                </div>
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-auto">
                  <table className="w-full text-[11px]">
                    <thead className="bg-[#080a10] text-neutral-400"><tr><th className="text-left px-3 py-2">Order</th><th>Date</th><th>Customer</th><th>Method</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>{orders.map(o=>(
                      <tr key={o.id} className="border-t border-neutral-800"><td className="px-3 py-2">{o.id}</td><td>{o.date}</td><td>{o.customer}</td><td>{o.method}</td><td>${o.totalUSD.toFixed(2)}</td><td className="text-emerald-400">{o.status}</td>
                      <td><button onClick={()=>setOrders(os=>os.filter(x=>x.id!==o.id))} className="bg-neutral-800 hover:bg-red-900/40 px-2 py-1 rounded text-[10px]">Del</button></td></tr>
                    ))}{!orders.length && <tr><td colSpan={7} className="py-6 text-center text-neutral-500">No orders</td></tr>}</tbody>
                  </table>
                </div>
              </div>
            )}
            {adminTab === 'users' && (
              <div className="space-y-4">
                <h1 className="text-xl font-black">Users</h1>
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-auto">
                  <table className="w-full text-[11px]">
                    <thead className="bg-[#080a10] text-neutral-400"><tr><th className="text-left px-3 py-2">Email</th><th>Name</th><th>Role</th><th>Actions</th></tr></thead>
                    <tbody>
                      <tr className="border-t border-neutral-800"><td className="px-3 py-2 font-bold text-rose-400">admin</td><td>Admin</td><td className="text-rose-400">Admin</td><td className="text-neutral-600 text-[10px]">protected</td></tr>
                      {allUsers.map((u,i)=>(
                        <tr key={i} className="border-t border-neutral-800">
                          <td className="px-3 py-2">{u.email}</td>
                          <td>{u.name||'-'}</td>
                          <td className={u.isAdmin?'text-rose-400':'text-neutral-400'}>{u.isAdmin?'Admin':'User'}</td>
                          <td className="flex gap-1">
                            <button onClick={()=>setAllUsers(us=>us.map(x=>x.email===u.email?{...x,isAdmin:!x.isAdmin}:x))} className="bg-neutral-800 hover:bg-neutral-700 px-2 py-1 rounded text-[10px]">{u.isAdmin?'Demote':'Make Admin'}</button>
                            <button onClick={()=>{if(confirm('Delete user '+u.email+'?'))setAllUsers(us=>us.filter(x=>x.email!==u.email));}} className="bg-neutral-800 hover:bg-red-900/40 px-2 py-1 rounded text-[10px]">Del</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════ */
  /* ═══════════════ STORE VIEW ═══════════════════════ */
  /* ═══════════════════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-neutral-950 text-white" style={{ fontFamily: 'Inter,system-ui,sans-serif' }}>
      <audio ref={audioRef} preload="metadata" />
      <audio ref={mixAudioRef} preload="metadata" onEnded={()=>setPlayingMix(null)} />

      {/* ─── HEADER ─── */}
      <header className="fixed top-0 inset-x-0 z-50 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-[52px] flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={()=>{setPage('store');window.scrollTo({top:0,behavior:'smooth'});}}>
            <Headphones className="text-rose-500 h-4 w-4"/>
            <span className="font-extrabold text-[13px] tracking-tight uppercase">TUFF VYBZ <span className="text-rose-500">DJ POOL</span></span>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-[11px] font-semibold text-neutral-400">
            <button onClick={()=>setPage('store')} className={`hover:text-white transition ${page==='store'?'text-white':''}`}>Store</button>
            <button onClick={()=>{setPage('store');setTimeout(()=>document.getElementById('mixtapes-section')?.scrollIntoView({behavior:'smooth'}),60);}} className="hover:text-white transition">Mixtapes</button>
            <button onClick={()=>{setPage('store');setTimeout(()=>document.getElementById('about-bottom')?.scrollIntoView({behavior:'smooth'}),60);}} className="hover:text-white transition">About Us</button>
          </nav>

          <div className="flex items-center gap-2">
            {/* Currency dropdown — Option A (header) */}
            <div className="relative">
              <button onClick={()=>setCurOpen(!curOpen)} title={cur.code + ' – ' + cur.name} className="flex items-center gap-1 text-[12px] font-bold bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-rose-500/60 transition px-2.5 py-1.5 rounded-md">
                <span className="text-white">{cur.code}</span>
                <ChevronDown className="h-3 w-3 text-neutral-500"/>
              </button>
              {curOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-neutral-950 border border-neutral-800 rounded-xl shadow-2xl z-[60] overflow-hidden">
                  <div className="px-3 py-2 text-[10px] text-neutral-500 uppercase tracking-wider border-b border-neutral-800 bg-neutral-900">Select Currency</div>
                  <div className="max-h-80 overflow-y-auto py-1">
                  {CURRENCIES.map(c=>(
                    <button key={c.code} onClick={()=>{setCur(c);setCurOpen(false);}} className={`w-full flex items-center justify-between px-3 py-2 text-[11px] transition ${c.code===cur.code?'bg-rose-600 text-white font-bold':'text-neutral-300 hover:bg-neutral-800'}`}>
                      <div className="text-left">
                        <div className="font-semibold">{c.code}</div>
                        <div className={`text-[10px] ${c.code===cur.code?'text-rose-100':'text-neutral-500'}`}>{c.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono">{c.symbol}</div>
                        <div className={`text-[10px] ${c.code===cur.code?'text-rose-200':'text-neutral-500'}`}>{c.code==='USD'?'1.00':c.rate<10?c.rate.toFixed(2):c.rate<1000?c.rate.toFixed(1):Math.round(c.rate).toLocaleString()}</div>
                      </div>
                    </button>
                  ))}
                  </div>
                </div>
              )}
            </div>

            <button onClick={()=>{if(currentUser)setCartOpen(true);else setAuthShow(true);}} className="relative p-1 text-neutral-300 hover:text-white">
              <ShoppingCart className="h-[18px] w-[18px]"/>
              {cartN>0 && <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[9px] font-bold h-4 min-w-[16px] px-0.5 rounded-full flex items-center justify-center">{cartN}</span>}
            </button>
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-neutral-400 hidden lg:block max-w-[100px] truncate">{currentUser.email}</span>
                <button onClick={logout} className="flex items-center gap-1 text-[11px] bg-neutral-900 border border-neutral-800 px-2 py-1 rounded-md hover:border-rose-500">
                  <LogOut className="h-[14px] w-[14px]"/> Out
                </button>
              </div>
            ) : (
              <button onClick={()=>{setAuthShow(true);setAuthTab('login');setAErr('');}} className="flex items-center gap-1 bg-neutral-900 border border-neutral-800 px-2.5 py-1 rounded-md text-[12px] font-bold hover:border-rose-500">
                <User className="h-[14px] w-[14px]"/> Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ─── AUTH MODAL (Unified: Sign In / Sign Up) ─── */}
      {authShow && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="flex border-b border-neutral-800">
              <button onClick={()=>{setAuthTab('login');setAErr('')}} className={`flex-1 py-3 text-[13px] font-semibold ${authTab==='login'?'text-white border-b-2 border-rose-500':'text-neutral-500'}`}>Sign In</button>
              <button onClick={()=>{setAuthTab('signup');setAErr('')}} className={`flex-1 py-3 text-[13px] font-semibold ${authTab==='signup'?'text-white border-b-2 border-rose-500':'text-neutral-500'}`}>Sign Up</button>
            </div>
            <div className="p-6">
              {authTab==='login' && (
                <div className="flex items-center gap-2 mb-4 text-neutral-500 text-[11px]">
                  <ShieldCheck className="h-4 w-4 text-rose-500"/>
                  <span>Admins: sign in with admin credentials. Visitors: use your email.</span>
                </div>
              )}
              {aErr && <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-[11px] px-3 py-2 rounded-lg mb-3">{aErr}</div>}
              {authTab==='signup' && (
                <div className="mb-3"><label className="text-[11px] text-neutral-400">Name</label>
                <input value={aName} onChange={e=>setAName(e.target.value)} className="w-full mt-1 bg-[#0a0c12] border border-neutral-800 rounded-lg px-3 py-2.5 text-sm outline-none" placeholder="Your name"/></div>
              )}
              <div className="mb-3"><label className="text-[11px] text-neutral-400">{authTab==='login'?'Email or Username':'Email'}</label>
              <input type="email" value={aEmail} onChange={e=>setAEmail(e.target.value)} className="w-full mt-1 bg-[#0a0c12] border border-neutral-800 rounded-lg px-3 py-2.5 text-sm outline-none" placeholder={authTab==='login'?'admin or you@email.com':'you@email.com'}/></div>
              <div className="mb-4 relative"><label className="text-[11px] text-neutral-400">Password</label>
              <input type={aShowPw?'text':'password'} value={aPass} onChange={e=>setAPass(e.target.value)} className="w-full mt-1 bg-[#0a0c12] border border-neutral-800 rounded-lg px-3 py-2.5 text-sm outline-none" placeholder="••••••••"/>
              <button onClick={()=>setAShowPw(!aShowPw)} className="absolute right-3 top-9 text-neutral-500">{aShowPw?<EyeOff className="w-4 h-4"/>:<Eye className="w-4 h-4"/>}</button></div>
              <button onClick={handleAuth} className="w-full bg-rose-600 hover:bg-rose-500 py-2.5 rounded-xl font-bold text-sm transition">
                {authTab==='login'?'Sign In':'Create Account'}
              </button>
              <p className="text-[10px] text-neutral-500 mt-4 text-center leading-relaxed">
                Secure access to your TUFF VYBZ DJ POOL account
              </p>
            </div>
            <button onClick={()=>{setAuthShow(false);setAErr('')}} className="w-full py-3 border-t border-neutral-800 text-[12px] text-neutral-400 hover:text-white">Close</button>
          </div>
        </div>
      )}

      {/* ─── HERO ─── */}
      {page==='store' && (
        <section className="pt-[52px]" style={{background:'linear-gradient(to bottom, rgba(10,10,15,0.5), rgba(10,10,15,1)), url("http://bandbarracks.com/wp-content/uploads/2022/01/gVO3ZkCf1aTjRFwruIpjoeSvAE5ZFHW41640181849.jpg") center/cover'}}>
          <div className="max-w-7xl mx-auto px-4 py-8 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-900/80 border border-neutral-800 mb-4"><Star className="h-3 w-3 text-rose-500 fill-rose-500"/> <span className="text-[11px] font-semibold text-neutral-300">Curated by DJ TUFF REAL</span></div>
            <h1 className="text-[32px] md:text-[48px] font-black leading-[0.95] tracking-tight">TUFF VYBZ DJ POOL</h1>
            <p className="text-neutral-400 mt-2 text-sm max-w-lg mx-auto">DJ tracks, pro software for Mac &amp; Windows, templates &amp; freebies. Sign in to download.</p>
          </div>
        </section>
      )}

      {/* ─── SLIDESHOW ─── */}
      {page==='store' && (
        <section className="max-w-7xl mx-auto px-4 py-4">
          <h2 className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-3">Featured Products</h2>
          <div className="relative rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800">
            {slideshow[slide] && (
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/2 relative">
                  <img src={slideshow[slide].cover} className="w-full aspect-video md:aspect-auto object-cover"/>
                  {slideshow[slide].kind==='track-audio' && slideshow[slide].audioPreview && (
                    <button onClick={()=>toggleAudio(slideshow[slide])} className="absolute inset-0 m-auto h-12 w-12 rounded-full bg-rose-600/90 text-white flex items-center justify-center">
                      {now?.id===slideshow[slide].id&&playing?<Pause className="w-5 h-5"/>:<Play className="w-5 h-5 ml-0.5"/>}
                    </button>
                  )}
                  {slideshow[slide].kind==='track-video' && (
                    <button onClick={()=>setVideoModal(slideshow[slide])} className="absolute inset-0 m-auto h-12 w-12 rounded-full bg-rose-600/90 text-white flex items-center justify-center">
                      <Play className="w-5 h-5 ml-0.5"/>
                    </button>
                  )}
                </div>
                <div className="md:w-1/2 p-5 flex flex-col justify-center">
                  <span className="text-[10px] text-neutral-500">{slideshow[slide].artist||''} · {slideshow[slide].category}</span>
                  <h3 className="text-lg font-extrabold mt-1">{slideshow[slide].title}</h3>
                  <div className="text-2xl font-black text-rose-500 mt-2">{slideshow[slide].price===0?'FREE':fmt(slideshow[slide].price)}</div>
                  <button onClick={()=>addToCart(slideshow[slide])} className="mt-3 self-start bg-rose-600 hover:bg-rose-500 px-4 py-2 rounded-lg text-[12px] font-bold">{slideshow[slide].price===0?'Download Free':'Add to Cart'}</button>
                </div>
              </div>
            )}
            <button onClick={()=>setSlide(s=>(s-1+slideshow.length)%slideshow.length)} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 rounded-full p-1.5 hover:bg-black/70"><ChevronLeft className="w-4 h-4"/></button>
            <button onClick={()=>setSlide(s=>(s+1)%slideshow.length)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 rounded-full p-1.5 hover:bg-black/70"><ChevronRight className="w-4 h-4"/></button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {slideshow.map((_,i)=><button key={i} onClick={()=>setSlide(i)} className={`h-1.5 rounded-full transition-all ${i===slide?'w-5 bg-rose-500':'w-1.5 bg-neutral-600'}`}/>)}
            </div>
          </div>
        </section>
      )}

      {/* ─── ABOUT US ─── */}
      {page==='about' && (
        <section className="pt-[52px] max-w-4xl mx-auto px-4 py-12">
          <h1 className="text-[28px] font-black mb-6">About Us</h1>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 space-y-4 text-sm text-neutral-300 leading-relaxed">
            <p>TUFF VYBZ DJ POOL is the premier destination for professional DJs, content creators, and media producers across Africa and beyond. Founded and curated by <b className="text-white">DJ TUFF REAL</b>, we provide premium DJ tracks, professional software, design templates, and free resources to help you dominate every set.</p>
            <p>Our catalog includes exclusive audio and video DJ edits mapped for Serato, Rekordbox, Traktor, and VirtualDJ. We offer professional software for <b className="text-white">macOS</b> and <b className="text-white">Windows</b> platforms, along with poster templates and lower third motion graphics.</p>
            <p>We believe every DJ deserves access to quality content — that's why we provide <b className="text-rose-400">freebies</b> regularly. Sign up and take your DJ game to the next level.</p>
            <div className="pt-4 border-t border-neutral-800">
              <div className="font-bold text-white mb-2">Payments</div>
              <div className="flex flex-wrap gap-2">
                <div className="bg-[#4caf50] text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2"><Smartphone className="w-4 h-4"/> M-PESA</div>
                <div className="bg-[#00a2e8] text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2">Sendwave</div>
                <div className="bg-[#800020] text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2">Skrill</div>
                <div className="bg-[#cca43b] text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2">Bank Transfer</div>
              </div>
            </div>
            <div className="pt-4 border-t border-neutral-800">
              <div className="font-bold text-white mb-2 text-sm">Get in Touch</div>
              <div className="flex flex-wrap gap-3">
                <a href="mailto:victech70@gmail.com" className="inline-flex items-center gap-2 bg-neutral-800 hover:bg-rose-600 transition px-4 py-2 rounded-xl text-sm font-semibold">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/></svg>
                  victech70@gmail.com
                </a>
                <a href="https://wa.me/254732784153?text=Hi%20DJ%20TUFF%20REAL%2C%20I'm%20interested%20in%20your%20DJ%20Pool" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1da851] transition px-4 py-2 rounded-xl text-sm font-semibold text-white">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.738-.981 1.349-.726zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.078 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/></svg>
                  +254 732 784 153
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── STORE CATALOG ─── */}
      {page==='store' && (
        <section className="max-w-7xl mx-auto px-4 py-6 pb-24">
          {/* Category chips */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {['All','DJ Audio','DJ Video','Serato Cued Playlists','Drivers & Plugins','Audio Editing','Video Editing','DJ Softwares','Graphic Design','Templates','Freebies','Windows','macOS'].map(c=>{
              const isActive = cat===c;
              return (
                <button key={c} onClick={()=>{setCat(c);setOsF(c==='Windows'?'windows':c==='macOS'?'macos':'all');}}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${isActive?'bg-rose-600 border-rose-600 text-white':'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-600'}`}>
                  {c}
                </button>
              );
            })}
          </div>

          {/* Search + OS filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2"/>
              <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search…" className="w-full bg-neutral-900 border border-neutral-800 rounded-full pl-8 pr-3 py-2 text-[12px] outline-none focus:border-rose-500"/>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 rounded-full p-0.5 flex">
              {(['all','windows','macos'] as const).map(os=>(
                <button key={os} onClick={()=>setOsF(os)} className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${osF===os?'bg-white text-neutral-900':'text-neutral-400'}`}>
                  {os==='all'?'All':os==='windows'?'Windows':'macOS'}
                </button>
              ))}
            </div>
          </div>

          {/* Product grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filtered.map(p=>{
              const inCart = cart.some(c=>c.id===p.id);
              const isAudio = p.kind==='track-audio' && p.audioPreview;
              const isVideo = p.kind==='track-video';
              const isP = now?.id===p.id && playing;

              return (
                <div key={p.id} className="group bg-neutral-900 rounded-xl overflow-hidden border border-neutral-800 hover:border-rose-500/40 transition flex flex-col">
                  <div className="relative aspect-[4/3] bg-neutral-800">
                    <img src={p.cover} className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>
                    {isAudio && (
                      <button onClick={(e)=>{e.stopPropagation();toggleAudio(p);}} className="absolute inset-0 m-auto h-9 w-9 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition">
                        {isP?<Pause className="w-4 h-4"/>:<Play className="w-4 h-4 ml-0.5"/>}
                      </button>
                    )}
                    {isVideo && (
                      <button onClick={(e)=>{e.stopPropagation();setVideoModal(p);}} className="absolute inset-0 m-auto h-9 w-9 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition">
                        <Play className="w-4 h-4 ml-0.5"/>
                      </button>
                    )}
                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-neutral-950/85 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                      {p.kind==='freebie' ? <span className="text-emerald-400">FREE</span> :
                       p.kind==='track-video' ? <Video className="w-2.5 h-2.5 text-rose-400"/> :
                       p.kind==='track-audio' ? <Music className="w-2.5 h-2.5 text-rose-400"/> :
                       p.os==='macos' ? <span className="text-neutral-200">Mac</span> :
                       p.os==='windows' ? <span className="text-sky-300">Win</span> :
                       <Monitor className="w-2.5 h-2.5 text-emerald-400"/>}
                      {p.kind==='freebie'?'Free':p.os?`${p.os==='macos'?'Mac':p.os==='windows'?'Win':'Win/Mac'}`:p.category.split(' ')[0]}
                    </div>
                    {p.duration && <div className="absolute bottom-1 right-1 bg-neutral-950/85 px-1.5 py-0.5 rounded text-[9px] font-bold">{p.duration}</div>}
                  </div>
                  <div className="p-2.5 flex flex-col flex-grow">
                    <div className="text-[10px] text-neutral-400 truncate">{p.artist||''}</div>
                    <div className="font-bold text-[12px] leading-tight mt-0.5 truncate">{p.title}</div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-800">
                      <span className="text-sm font-black">{p.price===0?fmt(0):fmt(p.price)}</span>
                      <button onClick={(e)=>{e.stopPropagation();addToCart(p);}}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition ${inCart?'bg-emerald-600 text-white':p.price===0?'bg-emerald-600/80 text-white':'bg-white text-neutral-900 hover:bg-neutral-200'}`}>
                        {inCart?'In Cart':p.price===0?'Get Free':'Add'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {!filtered.length && <div className="text-neutral-500 text-center py-12 text-sm">No products match your filter.</div>}
        </section>
      )}

      {/* ─── MIXTAPES SECTION ─── */}
      {page==='store' && (
        <section id="mixtapes-section" className="max-w-7xl mx-auto px-4 py-12 border-t border-neutral-900">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 mb-3">
              <span className="text-[11px] font-semibold text-emerald-400">🎧 FREE for Members</span>
            </div>
            <h2 className="text-[26px] md:text-[32px] font-black tracking-tight">DJ TUFF REAL Mixtapes</h2>
            <p className="text-neutral-500 text-sm mt-1">Stream free • Sign up to download</p>
          </div>

          {/* Audio/Video Tabs */}
          <div className="flex justify-center gap-2 mb-6">
            <button onClick={()=>setMixTab('audio')} className={`px-5 py-2 rounded-full text-[12px] font-bold transition ${mixTab==='audio'?'bg-rose-600 text-white':'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'}`}>
              🎵 Audio Mixtapes ({mixtapes.filter(m=>m.type==='audio').length})
            </button>
            <button onClick={()=>setMixTab('video')} className={`px-5 py-2 rounded-full text-[12px] font-bold transition ${mixTab==='video'?'bg-rose-600 text-white':'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'}`}>
              🎬 Video Mixtapes ({mixtapes.filter(m=>m.type==='video').length})
            </button>
          </div>

          {/* Mixtape Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mixtapes.filter(m=>m.type===mixTab).map(m=>{
              const isP = playingMix?.id === m.id;
              return (
                <div key={m.id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden hover:border-rose-500/40 transition">
                  <div className="relative aspect-video bg-neutral-800">
                    <img src={m.cover} className="w-full h-full object-cover"/>
                    {m.type === 'audio' ? (
                      <button onClick={()=>toggleMixAudio(m)} className="absolute inset-0 m-auto h-12 w-12 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg hover:bg-rose-500">
                        {isP ? <Pause className="w-5 h-5"/> : <Play className="w-5 h-5 ml-0.5"/>}
                      </button>
                    ) : (
                      <button onClick={()=>setMixVideoModal(m)} className="absolute inset-0 m-auto h-12 w-12 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg hover:bg-rose-500">
                        <Play className="w-5 h-5 ml-0.5"/>
                      </button>
                    )}
                    <div className="absolute top-2 left-2 bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px] font-bold">FREE</div>
                    {m.duration && <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-0.5 rounded text-[10px] font-bold">{m.duration}</div>}
                  </div>
                  <div className="p-3">
                    <div className="text-[10px] text-neutral-400 uppercase tracking-wide">{m.dj||'DJ TUFF REAL'}</div>
                    <div className="font-extrabold text-sm mt-0.5 truncate">{m.title}</div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-800">
                      <span className="text-[10px] text-neutral-500">{m.uploadedAt}</span>
                      <button onClick={()=>handleMixDownload(m)} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition ${currentUser?'bg-emerald-600 hover:bg-emerald-500 text-white':'bg-neutral-800 text-neutral-300 hover:bg-rose-600 hover:text-white'}`}>
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {mixtapes.filter(m=>m.type===mixTab).length===0 && (
              <div className="col-span-full text-center py-12 text-neutral-500 text-sm">No {mixTab} mixtapes yet</div>
            )}
          </div>
        </section>
      )}

      {/* ─── ABOUT US (bottom of site) ─── */}
      {page==='store' && (
        <section id="about-bottom" className="max-w-5xl mx-auto px-4 py-14 border-t border-neutral-900">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 mb-3">
              <Star className="h-3 w-3 text-rose-500 fill-rose-500"/>
              <span className="text-[11px] font-semibold text-neutral-300">About Us</span>
            </div>
            <h2 className="text-[26px] md:text-[32px] font-black tracking-tight">TUFF VYBZ DJ POOL</h2>
            <p className="text-neutral-500 text-sm mt-1">Curated by DJ TUFF REAL</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-7 space-y-4 text-sm text-neutral-300 leading-relaxed">
            <p>TUFF VYBZ DJ POOL is the premier destination for professional DJs, content creators, and media producers across Africa and beyond. Founded and curated by <b className="text-white">DJ TUFF REAL</b>, we provide premium DJ tracks, professional software, design templates, and free resources to help you dominate every set.</p>
            <p>Our catalog includes exclusive audio and video DJ edits mapped for Serato, Rekordbox, Traktor, and VirtualDJ. We offer professional software for <b className="text-white">macOS</b> and <b className="text-white">Windows</b>, along with poster templates and lower third motion graphics.</p>
            <p>We believe every DJ deserves access to quality content — that's why we provide <b className="text-rose-400">freebies</b> regularly. Sign up and take your DJ game to the next level.</p>
            <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-neutral-800">
              <div><div className="text-2xl font-black text-rose-500">500+</div><div className="text-[11px] text-neutral-400 uppercase tracking-wide">Products</div></div>
              <div><div className="text-2xl font-black text-rose-500">10K+</div><div className="text-[11px] text-neutral-400 uppercase tracking-wide">Happy DJs</div></div>
              <div><div className="text-2xl font-black text-rose-500">24/7</div><div className="text-[11px] text-neutral-400 uppercase tracking-wide">Support</div></div>
            </div>
            <div className="pt-4 border-t border-neutral-800">
              <div className="font-bold text-white mb-2">Get in Touch</div>
              <div className="flex flex-wrap gap-3">
                <a href="mailto:victech70@gmail.com" className="inline-flex items-center gap-2 bg-neutral-800 hover:bg-rose-600 transition px-4 py-2 rounded-xl text-sm font-semibold">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/></svg>
                  victech70@gmail.com
                </a>
                <a href="https://wa.me/254732784153?text=Hi%20DJ%20TUFF%20REAL%2C%20I'm%20interested%20in%20your%20DJ%20Pool" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1da851] transition px-4 py-2 rounded-xl text-sm font-semibold text-white">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.738-.981 1.349-.726zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.078 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/></svg>
                  +254 732 784 153
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── USER REVIEWS AND RATINGS SECTION ─── */}
      {page==='store' && (
        <section id="reviews-section" className="max-w-5xl mx-auto px-4 py-12 border-t border-neutral-900">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 mb-3">
              <Star className="h-3 w-3 text-rose-500 fill-rose-500"/>
              <span className="text-[11px] font-semibold text-neutral-300">Ratings & Reviews</span>
            </div>
            <h2 className="text-[26px] md:text-[32px] font-black tracking-tight">DJ Reviews & Feedback</h2>
            <p className="text-neutral-500 text-sm mt-1">See what other DJs say about TUFF VYBZ DJ POOL</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Overview & Breakdown */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 h-fit flex flex-col items-center text-center">
              <div className="text-5xl font-black text-white">4.9</div>
              <div className="flex gap-0.5 mt-2 mb-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400"/>
                ))}
              </div>
              <div className="text-xs text-neutral-400 font-semibold mb-6">Based on {reviews.length} verified reviews</div>

              {/* star bars */}
              <div className="w-full space-y-2">
                {[
                  { stars: 5, pct: '92%' },
                  { stars: 4, pct: '8%' },
                  { stars: 3, pct: '0%' },
                  { stars: 2, pct: '0%' },
                  { stars: 1, pct: '0%' }
                ].map(r => (
                  <div key={r.stars} className="flex items-center gap-2 text-xs">
                    <span className="w-3 text-neutral-400 font-bold">{r.stars}</span>
                    <Star className="w-3 h-3 text-neutral-500 fill-neutral-500"/>
                    <div className="flex-1 bg-neutral-950 h-2 rounded-full overflow-hidden">
                      <div className="bg-rose-600 h-full rounded-full" style={{ width: r.pct }}></div>
                    </div>
                    <span className="w-8 text-right text-neutral-400 font-mono">{r.pct}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* List of reviews */}
            <div className="md:col-span-2 space-y-4">
              {/* Write a review form */}
              <div className="bg-[#11131c] border border-neutral-800 rounded-2xl p-5">
                <h4 className="font-extrabold text-sm mb-3 text-neutral-200">Share Your DJ Experience</h4>
                <form onSubmit={submitReview} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-neutral-400 uppercase font-bold">Your Rating:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="focus:outline-none transition-transform active:scale-95"
                        >
                          <Star className={`w-6 h-6 ${star <= newRating ? 'text-amber-400 fill-amber-400' : 'text-neutral-700'}`}/>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="relative">
                    <textarea
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      placeholder={currentUser ? "Write your feedback about our tracks, mixtapes or software..." : "Please Sign In to write a review"}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:border-rose-500 outline-none h-24 resize-none"
                      disabled={!currentUser}
                      required
                    />
                    {!currentUser && (
                      <div className="absolute inset-0 bg-neutral-950/40 backdrop-blur-[1px] rounded-xl flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => { setAuthShow(true); setAuthTab('login'); }}
                          className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-lg"
                        >
                          Sign In to Review
                        </button>
                      </div>
                    )}
                  </div>
                  {currentUser && (
                    <div className="flex justify-end">
                      <button type="submit" className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-md transition-colors">
                        Post Verified Review
                      </button>
                    </div>
                  )}
                </form>
              </div>

              {/* Reviews stream */}
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {reviews.map(r => (
                  <div key={r.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-extrabold text-xs text-white">{r.name}</span>
                        {r.verified && (
                          <span className="ml-2 text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                            Verified DJ
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-neutral-500 font-mono">{r.date}</span>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'text-amber-400 fill-amber-400' : 'text-neutral-800'}`}/>
                      ))}
                    </div>
                    <p className="text-neutral-300 text-xs leading-relaxed">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

{/* ─── FOOTER ─── */}
      <footer className="bg-neutral-950 border-t border-neutral-900 py-10 text-[12px]">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-3"><Headphones className="h-4 w-4 text-rose-500"/><span className="font-extrabold text-xs tracking-tight">TUFF VYBZ DJ POOL</span></div>
            <p className="text-neutral-500 text-[11px] leading-relaxed">Curated by DJ TUFF REAL. Pay-per-item, instant download.</p>
            <div className="mt-4">
              <div className="text-[10px] text-neutral-500 uppercase tracking-wider mb-2">Payments</div>
              <div className="flex flex-wrap gap-1.5">
                <div className="bg-[#4caf50] text-white px-2 py-1 rounded font-bold text-[10px] flex items-center gap-1"><Smartphone className="w-2.5 h-2.5"/> M-PESA</div>
                <div className="bg-[#00a2e8] text-white px-2 py-1 rounded font-bold text-[10px]">Sendwave</div>
                <div className="bg-[#800020] text-white px-2 py-1 rounded font-bold text-[10px]">Skrill</div>
                <div className="bg-[#cca43b] text-white px-2 py-1 rounded font-bold text-[10px]">Bank</div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-4 h-4 text-rose-500"/>
              <div className="font-bold text-sm">Currency</div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"/> live</div>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg bg-rose-600 flex items-center justify-center text-white font-extrabold text-xs">{cur.symbol.trim()}</div>
                <div className="flex-1">
                  <select
                    value={cur.code}
                    onChange={e => { const found = CURRENCIES.find(c => c.code === e.target.value); if(found) setCur(found); }}
                    className="w-full bg-[#0b0d14] border border-neutral-800 rounded-lg px-3 py-2 text-sm font-semibold outline-none focus:border-rose-500 text-white"
                  >
                    {CURRENCIES.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name} ({c.symbol})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="text-[10px] text-neutral-500 grid grid-cols-2 gap-x-3 gap-y-1 max-h-28 overflow-y-auto pr-1">
                {CURRENCIES.filter(c=>c.code!==cur.code).slice(0,8).map(c=>(
                  <div key={c.code} className="flex justify-between">
                    <span className="text-neutral-400">{c.code}</span>
                    <span className="font-mono text-neutral-300">{c.symbol}{c.rate < 100 ? c.rate.toFixed(2) : Math.round(c.rate).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="font-bold mb-2 text-[11px] text-neutral-400">Contact</div>
            <div className="flex flex-col gap-2">
              <a href="mailto:victech70@gmail.com" className="inline-flex items-center gap-2 text-neutral-300 hover:text-rose-400 transition text-[11px] group">
                <span className="h-7 w-7 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center group-hover:bg-rose-600 group-hover:border-rose-600 transition">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/></svg>
                </span>
                victech70@gmail.com
              </a>
              <a href="https://wa.me/254732784153?text=Hi%20DJ%20TUFF%20REAL%2C%20I'm%20interested%20in%20your%20DJ%20Pool" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-neutral-300 hover:text-emerald-400 transition text-[11px] group">
                <span className="h-7 w-7 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center group-hover:bg-[#25D366] group-hover:border-[#25D366] transition">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.738-.981 1.349-.726zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.078 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/></svg>
                </span>
                +254 732 784 153
              </a>
            </div>
          </div>
        </div>

        {/* ── FOREX & STOCK TICKER (left → right, below exchange rate in footer) ── */}
        {/* ── MARKETS TICKER (scrolls RIGHT → LEFT, visible) ── */}
        <div className="relative mt-8 border border-neutral-700 rounded-xl bg-gradient-to-r from-neutral-900 via-[#0b0c12] to-neutral-900 overflow-hidden shadow-[0_0_25px_rgba(225,29,72,0.08)]">
          <style>{`
            @keyframes tvdp-rtl { 0% { transform: translateX(0%)} 100% { transform: translateX(-50%)} }
            .tvdp-rtl-inner { display:flex; width:max-content; animation: tvdp-rtl 80s linear infinite; will-change: transform; }
            .tvdp-rtl-inner:hover { animation-play-state: paused; }
            .tvdp-ticker-item { white-space: nowrap; }
          `}</style>
          <div className="flex items-center h-[54px] text-[14px] font-semibold text-neutral-100">
            <div className="flex-shrink-0 bg-gradient-to-r from-rose-600 to-orange-500 text-white px-4 h-[54px] flex items-center gap-2.5 font-extrabold tracking-wider text-[12px] z-10 shadow-lg">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
              </span>
              MARKETS
            </div>
            <div className="flex overflow-hidden flex-1">
              <div className="tvdp-rtl-inner">
                {[...Array(2)].map((_,rep)=>(
                  <div key={rep} className="flex items-center gap-7 pr-7 tvdp-ticker-item">
                    {/* forex */}
                    <span className="text-rose-400 text-[11px] font-bold tracking-wider">FOREX</span>
                    <span>EUR/USD <b className="text-white">1.0842</b> <span className="text-emerald-400 text-[11px]">▲ 0.21%</span></span>
                    <span>GBP/USD <b className="text-white">1.2688</b> <span className="text-emerald-400 text-[11px]">▲ 0.12%</span></span>
                    <span>USD/JPY <b className="text-white">155.42</b> <span className="text-rose-400 text-[11px]">▼ 0.35%</span></span>
                    <span>USD/KES <b className="text-white">129.50</b> <span className="text-emerald-400 text-[11px]">▲ 0.04%</span></span>
                    <span>USD/UGX <b className="text-white">3,710</b> <span className="text-neutral-400 text-[11px]">0.00%</span></span>
                    <span>USD/NGN <b className="text-white">1,550.20</b> <span className="text-rose-400 text-[11px]">▼ 0.18%</span></span>
                    <span>USD/ZAR <b className="text-white">18.24</b> <span className="text-emerald-400 text-[11px]">▲ 0.44%</span></span>
                    <span>USD/INR <b className="text-white">84.05</b> <span className="text-neutral-300 text-[11px]">+0.02%</span></span>
                    <span className="text-neutral-700 text-[11px]">|</span>
                    <span className="text-rose-400 text-[11px] font-bold tracking-wider">STOCKS</span>
                    <span>NASDAQ <b className="text-white">18,247.31</b> <span className="text-emerald-400 text-[11px]">+1.24%</span></span>
                    <span>S&amp;P 500 <b className="text-white">5,321.41</b> <span className="text-emerald-400 text-[11px]">+0.87%</span></span>
                    <span>DOW <b className="text-white">38,154.12</b> <span className="text-rose-400 text-[11px]">−0.33%</span></span>
                    <span>FTSE 100 <b className="text-white">8,245.30</b> <span className="text-emerald-400 text-[11px]">+0.52%</span></span>
                    <span>NIKKEI <b className="text-white">38,442.00</b> <span className="text-rose-400 text-[11px]">−0.19%</span></span>
                    <span>NSE 20 <b className="text-white">1,842.15</b> <span className="text-emerald-400 text-[11px]">+0.68%</span></span>
                    <span className="text-neutral-600">●</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 mt-6 pt-4 border-t border-neutral-900 text-[11px] text-neutral-600 text-center">
          © {new Date().getFullYear()} TUFF VYBZ DJ POOL — DJ TUFF REAL
        </div>
      </footer>

      {/* ─── AUDIO BAR ─── */}
      {now && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-neutral-950/95 backdrop-blur border-t border-neutral-800">
          <div className="max-w-7xl mx-auto px-3 py-2 flex items-center gap-3">
            <img src={now.cover} className="w-10 h-10 rounded-lg object-cover"/>
            <div className="flex-1 min-w-0 text-[11px]"><div className="font-bold truncate">{now.artist} – {now.title}</div><div className="text-neutral-400">{Math.floor(audioPos.c/60)}:{String(Math.floor(audioPos.c%60)).padStart(2,'0')}</div></div>
            <button onClick={()=>{playing?audioRef.current?.pause()&&setPlaying(false):audioRef.current?.play()&&setPlaying(true)}} className="bg-white text-black rounded-full w-8 h-8 flex items-center justify-center">
              {playing?<Pause className="w-3 h-3"/>:<Play className="w-3 h-3 ml-0.5"/>}
            </button>
            <button onClick={()=>addToCart(now)} className="px-3 py-1.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">{now.price===0?'Download Free':fmt(now.price)}</button>
          </div>
        </div>
      )}

      {/* ─── VIDEO MODAL ─── */}
      {videoModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80">
          <div className="relative w-full max-w-2xl bg-black rounded-2xl overflow-hidden border border-neutral-800">
            <button onClick={()=>setVideoModal(null)} className="absolute top-2 right-2 z-10 bg-black/60 rounded-full p-1.5"><X className="w-4 h-4"/></button>
            <video src={videoModal.videoPreview||VP} controls autoPlay className="w-full aspect-video"/>
          </div>
        </div>
      )}

      {/* ─── CART DRAWER ─── */}
      {cartOpen && currentUser && !currentUser.isAdmin && (
        <div className="fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-black/60" onClick={()=>setCartOpen(false)}/>
          <div className="absolute right-0 top-0 h-full w-full sm:w-[380px] bg-[#11131c] border-l border-neutral-800 shadow-2xl flex flex-col">
            <div className="p-4 border-b border-neutral-800 flex items-center justify-between"><span className="font-bold text-sm">Cart ({cartN})</span><button onClick={()=>setCartOpen(false)}><X className="w-4 h-4 text-neutral-400"/></button></div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {cart.map(i=>(
                <div key={i.id} className="flex gap-2 bg-neutral-900 border border-neutral-800 rounded-lg p-2.5">
                  <img src={i.cover} className="w-12 h-9 object-cover rounded"/>
                  <div className="flex-1 min-w-0"><div className="text-[11px] font-bold truncate">{i.title}</div><div className="text-[10px] text-neutral-400">{fmt(i.price)} × {i.qty}</div></div>
                  <button onClick={()=>setCart(c=>c.filter(x=>x.id!==i.id))} className="text-neutral-500 hover:text-rose-400"><X className="w-3.5 h-3.5"/></button>
                </div>
              ))}
              {!cart.length && <div className="text-neutral-500 text-[12px]">Cart empty</div>}
            </div>
            <div className="p-4 border-t border-neutral-800">
              <div className="flex justify-between font-black mb-3"><span>Total</span><span>{fmt(cartUSD)}</span></div>
              <button onClick={()=>{setCoOpen(true);setStk('idle');setStkMsg('');}} className="w-full bg-rose-600 hover:bg-rose-500 py-2.5 rounded-xl font-bold text-sm">Checkout</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── CHECKOUT ─── */}
      {coOpen && currentUser && !currentUser.isAdmin && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={()=>setCoOpen(false)}/>
          <div className="relative bg-[#131620] border border-neutral-800 rounded-2xl w-full max-w-md p-5 shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-neutral-800">
              <span className="font-extrabold text-base">Checkout</span>
              <span className="font-black text-rose-500 text-lg">{fmt(cartUSD)}</span>
            </div>

            {/* payment tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-4 bg-neutral-950 p-1.5 rounded-xl border border-neutral-800">
              {(['M-PESA', 'Sendwave', 'Skrill', 'Bank Transfer'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setCoPayMethod(m)}
                  className={`py-1.5 px-2 rounded-lg font-bold text-[10px] uppercase transition text-center whitespace-nowrap ${coPayMethod === m ? 'bg-rose-600 text-white' : 'text-neutral-400 hover:text-neutral-200'}`}
                >
                  {m === 'Bank Transfer' ? 'Bank' : m}
                </button>
              ))}
            </div>

            {coPayMethod === 'M-PESA' && (
              <div className="space-y-3">
                <div className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5 mb-1">
                  <Smartphone className="w-3.5 h-3.5"/> Send M-PESA STK Push
                </div>
                <input value={stkPhone} onChange={e=>setStkPhone(e.target.value.replace(/[^0-9]/g,''))} placeholder="2547XXXXXXXX" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm font-mono outline-none focus:border-rose-500"/>
                {stk!=='idle' && <div className={`text-xs rounded-lg px-3 py-2 ${stk==='ok'?'bg-emerald-500/10 text-emerald-300':stk==='fail'?'bg-red-500/10 text-red-300':'text-neutral-300'}`}>{stkMsg}</div>}
                {stk==='idle' && <button onClick={sendStk} className="w-full bg-emerald-600 py-2.5 rounded-xl font-bold text-sm">Send STK Push</button>}
                {stk==='awaiting' && <button disabled className="w-full bg-neutral-800 py-2.5 rounded-xl text-sm text-neutral-400">Waiting…</button>}
                {stk==='ok' && <button onClick={()=>completeCheckout('M-PESA')} className="w-full bg-rose-600 py-2.5 rounded-xl font-bold text-sm">Complete Order</button>}
                {stk==='fail' && <button onClick={sendStk} className="w-full bg-emerald-600 py-2.5 rounded-xl font-bold text-sm">Resend STK Push</button>}
              </div>
            )}

            {coPayMethod === 'Sendwave' && (
              <div className="space-y-3">
                <div className="text-xs text-sky-400 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-400"></span> Sendwave Transfer
                </div>
                <p className="text-neutral-400 text-[11px] leading-relaxed">
                  Send <b>{fmt(cartUSD)}</b> to our Sendwave account <b>{paymentSettings.sendwavePhone}</b>. 
                  After payment, enter your Reference/Transaction Code below to unlock instant downloads.
                </p>
                <input placeholder="Transaction Code / Ref" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-rose-500"/>
                <button onClick={()=>completeCheckout('Sendwave')} className="w-full bg-rose-600 hover:bg-rose-500 py-2.5 rounded-xl font-bold text-sm">Submit & Complete</button>
              </div>
            )}

            {coPayMethod === 'Skrill' && (
              <div className="space-y-3">
                <div className="text-xs text-purple-400 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span> Skrill Transfer
                </div>
                <p className="text-neutral-400 text-[11px] leading-relaxed">
                  Send <b>{cartUSD.toFixed(2)} USD</b> to our Skrill email <b>{paymentSettings.skrillEmail}</b>. 
                  Enter your Skrill Email or Transaction ID below to verify and complete.
                </p>
                <input placeholder="Skrill Email or TXID" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-rose-500"/>
                <button onClick={()=>completeCheckout('Skrill')} className="w-full bg-rose-600 hover:bg-rose-500 py-2.5 rounded-xl font-bold text-sm">Verify & Complete</button>
              </div>
            )}

            {coPayMethod === 'Bank Transfer' && (
              <div className="space-y-3">
                <div className="text-xs text-amber-400 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span> Bank Account Details
                </div>
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-[11px] text-neutral-300 space-y-1">
                  <div>Bank Name: <b>{paymentSettings.bankName}</b></div>
                  <div>Account Name: <b>{paymentSettings.bankAccName}</b></div>
                  <div>Account Number: <b>{paymentSettings.bankAccNum}</b></div>
                  <div>Branch: <b>{paymentSettings.bankBranch}</b></div>
                </div>
                <p className="text-neutral-400 text-[10px] leading-relaxed">
                  Transfer <b>{fmt(cartUSD)}</b>. Enter your Bank Transaction Reference/Name below to complete.
                </p>
                <input placeholder="Bank Reference No." className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-rose-500"/>
                <button onClick={()=>completeCheckout('Bank Transfer')} className="w-full bg-rose-600 hover:bg-rose-500 py-2.5 rounded-xl font-bold text-sm">Submit Reference</button>
              </div>
            )}

            <button onClick={()=>setCoOpen(false)} className="w-full mt-4 text-[11px] text-neutral-400 hover:text-white">Cancel</button>
          </div>
        </div>
      )}

      {/* ─── LOGIN REQUIRED OVERLAY ─── */}
      {cartOpen && !currentUser && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl p-6 max-w-xs text-center">
            <User className="mx-auto mb-3 text-rose-500 w-10 h-10"/>
            <h3 className="font-bold text-sm mb-1">Sign in Required</h3>
            <p className="text-neutral-400 text-[11px] mb-4">Login or create an account to add items and checkout.</p>
            <button onClick={()=>{setCartOpen(false);setAuthShow(true);setAuthTab('login');}} className="w-full bg-rose-600 py-2.5 rounded-xl font-bold text-sm">Sign In</button>
          </div>
        </div>
      )}

      {/* ─── MIXTAPE AUDIO PLAYER BAR ─── */}
      {playingMix && playingMix.type === 'audio' && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-gradient-to-r from-rose-900/90 to-neutral-950/95 backdrop-blur border-t border-rose-500/40">
          <div className="max-w-7xl mx-auto px-3 py-2 flex items-center gap-3">
            <img src={playingMix.cover} className="w-10 h-10 rounded-lg object-cover"/>
            <div className="flex-1 min-w-0 text-[11px]">
              <div className="font-bold truncate">🎧 {playingMix.title}</div>
              <div className="text-rose-300">{playingMix.dj} · {playingMix.duration||''}</div>
            </div>
            <button onClick={()=>{mixAudioRef.current?.pause();setPlayingMix(null);}} className="bg-white text-black rounded-full w-8 h-8 flex items-center justify-center">
              <Pause className="w-3 h-3"/>
            </button>
            <button onClick={()=>handleMixDownload(playingMix)} className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
              {currentUser?'Download':'Sign Up'}
            </button>
            <button onClick={()=>{mixAudioRef.current?.pause();setPlayingMix(null);}} className="text-neutral-400 hover:text-white"><X className="w-4 h-4"/></button>
          </div>
        </div>
      )}

      {/* ─── MIXTAPE VIDEO MODAL ─── */}
      {mixVideoModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85">
          <div className="relative w-full max-w-3xl bg-black rounded-2xl overflow-hidden border border-neutral-800">
            <button onClick={()=>setMixVideoModal(null)} className="absolute top-2 right-2 z-10 bg-black/70 rounded-full p-2"><X className="w-4 h-4"/></button>
            <video src={mixVideoModal.fileUrl} controls autoPlay className="w-full aspect-video"/>
            <div className="bg-neutral-950 p-3 flex items-center justify-between border-t border-neutral-800">
              <div>
                <div className="text-xs text-neutral-400">{mixVideoModal.dj}</div>
                <div className="font-bold text-sm">{mixVideoModal.title}</div>
              </div>
              <button onClick={()=>handleMixDownload(mixVideoModal)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
                {currentUser?'Download Free':'Sign Up to Download'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── DOWNLOAD GATE (non-signed-in users) ─── */}
      {showDlGate && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4">
          <div className="bg-neutral-900 border border-rose-500/40 rounded-2xl p-7 max-w-sm text-center shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-rose-600/20 border border-rose-500/40 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-rose-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
            </div>
            <h3 className="font-black text-lg mb-2">Sign up to download</h3>
            <p className="text-neutral-300 text-sm mb-5 leading-relaxed">Sign up to download the mixtape from this website</p>
            <div className="space-y-2">
              <button onClick={()=>{setShowDlGate(false);setAuthShow(true);setAuthTab('signup');setAErr('');}} className="w-full bg-rose-600 hover:bg-rose-500 py-2.5 rounded-xl font-bold text-sm">Sign Up — It's Free</button>
              <button onClick={()=>{setShowDlGate(false);setAuthShow(true);setAuthTab('login');setAErr('');}} className="w-full bg-neutral-800 hover:bg-neutral-700 py-2.5 rounded-xl font-bold text-sm">I already have an account</button>
              <button onClick={()=>setShowDlGate(false)} className="w-full text-[11px] text-neutral-500 hover:text-white pt-1">Not now</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── FLOATING WHATSAPP BUBBLE ─── */}
      <a
        href="https://wa.me/254732784153?text=Hi%20DJ%20TUFF%20REAL%2C%20I'm%20interested%20in%20your%20DJ%20Pool"
        target="_blank"
        rel="noopener noreferrer"
        className={`fixed ${(now || playingMix) ? 'bottom-[72px]' : 'bottom-5'} right-5 z-[60] group flex items-center gap-2`}
        aria-label="Chat on WhatsApp"
      >
        <span className="hidden group-hover:block bg-neutral-900 text-white text-[12px] font-semibold px-3 py-1.5 rounded-full shadow-lg border border-neutral-700 whitespace-nowrap">
          Chat with us
        </span>
        <span className="relative h-14 w-14 rounded-full bg-[#25D366] hover:bg-[#1da851] shadow-[0_4px_20px_rgba(37,211,102,0.5)] flex items-center justify-center transition-transform hover:scale-110">
          <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30"></span>
          <svg className="w-7 h-7 fill-white relative" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.738-.981 1.349-.726zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.078 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/></svg>
        </span>
      </a>
    </div>
  );
}