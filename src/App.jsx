import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  HandCoins,
  CalendarClock,
  PieChart,
  Briefcase,
  Car,
  Building2,
  Trees,
  Store,
  MapPin,
  BookOpen,
  IdCard,
  ShieldCheck,
  BadgeCheck,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Search,
  Cloud,
  WifiOff,
  Lock,
  LogOut,
  UserPlus,
  Sun,
  Moon,
  Camera,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Map,
  CalendarDays,
  Scale,
  Heart,
  TrendingUp,
  TrendingDown,
  Coins,
  Globe,
  List,
  Share2
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot
} from 'firebase/firestore';

// ============================================================================
// FIREBASE & CLOUD SYNC SETUP (KENDİ FIREBASE CONFIG BİLGİNİ BURAYA GİREBİLİRSİN)
// ============================================================================
const MANUAL_FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};

let db = null;
let auth = null;
let appId = 'paytrack-clean-v3';

try {
  let firebaseConfig = null;
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    firebaseConfig =
      typeof __firebase_config === 'string' ? JSON.parse(__firebase_config) : __firebase_config;
  } else if (MANUAL_FIREBASE_CONFIG.apiKey && MANUAL_FIREBASE_CONFIG.projectId) {
    firebaseConfig = MANUAL_FIREBASE_CONFIG;
  }

  if (firebaseConfig) {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
  if (typeof __app_id !== 'undefined' && __app_id) {
    appId = `${String(__app_id).replace(/[^a-zA-Z0-9_-]/g, '_')}_v3`;
  }
} catch (err) {
  console.warn('Bulut başlatma uyarısı:', err);
}

const VAULT_COLLECTION = 'paytrack_vaults_v3';
const LOCAL_REGISTRY_KEY = 'paytrack_accounts_registry_v3';
const LOCAL_SESSION_KEY = 'paytrack_active_session_v3';

// ============================================================================
// FORMATTERS & CONSTANTS
// ============================================================================
const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 2
  }).format(num);
};

const formatDateTR = (dateStr) => {
  if (!dateStr) return '-';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
};

const createEmptyVault = () => ({
  portfolio: [],
  debts: [],
  payments: [],
  vehicles: [],
  properties: [],
  lands: [],
  businesses: [],
  visitedCities: [],
  calendarEvents: [],
  legalCases: [],
  relationships: [],
  booksAndMedia: [],
  documents: [],
  socialAccounts: []
});

const WORLD_CITIES = [
  { country: 'Türkiye', city: 'Şanlıurfa', lat: 37.1674, lng: 38.7955 },
  { country: 'Türkiye', city: 'İstanbul', lat: 41.0082, lng: 28.9784 },
  { country: 'Türkiye', city: 'Ankara', lat: 39.9334, lng: 32.8597 },
  { country: 'Türkiye', city: 'İzmir', lat: 38.4237, lng: 27.1428 },
  { country: 'Türkiye', city: 'Antalya', lat: 36.8969, lng: 30.7133 },
  { country: 'Türkiye', city: 'Gaziantep', lat: 37.0662, lng: 37.3833 },
  { country: 'Türkiye', city: 'Mardin', lat: 37.3212, lng: 40.7245 },
  { country: 'Türkiye', city: 'Diyarbakır', lat: 37.9144, lng: 40.2306 },
  { country: 'Türkiye', city: 'Trabzon', lat: 41.0027, lng: 39.7168 },
  { country: 'Türkiye', city: 'Bursa', lat: 40.1885, lng: 29.061 },
  { country: 'Türkiye', city: 'Nevşehir (Kapadokya)', lat: 38.6244, lng: 34.7239 },
  { country: 'Türkiye', city: 'Muğla (Bodrum)', lat: 37.0344, lng: 27.4305 },
  { country: 'Almanya', city: 'Berlin', lat: 52.52, lng: 13.405 },
  { country: 'Almanya', city: 'Münih', lat: 48.1351, lng: 11.582 },
  { country: 'Fransa', city: 'Paris', lat: 48.8566, lng: 2.3522 },
  { country: 'İtalya', city: 'Roma', lat: 41.9028, lng: 12.4964 },
  { country: 'İtalya', city: 'Milano', lat: 45.4642, lng: 9.19 },
  { country: 'İspanya', city: 'Madrid', lat: 40.4168, lng: -3.7038 },
  { country: 'İspanya', city: 'Barselona', lat: 41.3874, lng: 2.1686 },
  { country: 'İngiltere', city: 'Londra', lat: 51.5072, lng: -0.1276 },
  { country: 'Hollanda', city: 'Amsterdam', lat: 52.3676, lng: 4.9041 },
  { country: 'ABD', city: 'New York', lat: 40.7128, lng: -74.006 },
  { country: 'ABD', city: 'Los Angeles', lat: 34.0522, lng: -118.2437 },
  { country: 'BAE', city: 'Dubai', lat: 25.2048, lng: 55.2708 },
  { country: 'Suudi Arabistan', city: 'Mekke', lat: 21.3891, lng: 39.8579 },
  { country: 'Suudi Arabistan', city: 'Medine', lat: 24.5247, lng: 39.5692 },
  { country: 'Japonya', city: 'Tokyo', lat: 35.6762, lng: 139.6503 },
  { country: 'Güney Kore', city: 'Seul', lat: 37.5665, lng: 126.978 },
  { country: 'Rusya', city: 'Moskova', lat: 55.7558, lng: 37.6173 },
  { country: 'Azerbaycan', city: 'Bakü', lat: 40.4093, lng: 49.8671 },
  { country: 'Gürcistan', city: 'Tiflis', lat: 41.7151, lng: 44.8271 },
  { country: 'Yunanistan', city: 'Atina', lat: 37.9838, lng: 23.7275 },
  { country: 'Mısır', city: 'Kahire', lat: 30.0444, lng: 31.2357 },
  { country: 'Katar', city: 'Doha', lat: 25.2854, lng: 51.531 }
];

const hashSecret = (str) => {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
};

const makeAccountKey = (email) =>
  email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_');

// ============================================================================
// TOAST NOTIFICATION BANNER
// ============================================================================
function ToastBanner({ toast, onClose }) {
  if (!toast) return null;
  const styles =
    toast.type === 'error'
      ? 'bg-rose-950/95 border-rose-500/50 text-rose-200'
      : toast.type === 'warning'
      ? 'bg-amber-950/95 border-amber-500/50 text-amber-200'
      : 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div className={`px-4 py-3 rounded-2xl border shadow-xl flex items-center gap-3 ${styles}`}>
        {toast.type === 'error' ? (
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}
        <span className="text-xs leading-relaxed">{toast.message}</span>
        <button onClick={onClose} className="opacity-70 hover:opacity-100 ml-1">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// AUTH SCREEN
// ============================================================================
function AuthScreen({ onAuthenticated, darkMode, setDarkMode, showToast }) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      showToast('Lütfen e-posta ve şifre girin.', 'error');
      return;
    }
    if (isRegister && !fullName.trim()) {
      showToast('Lütfen ad soyad girin.', 'error');
      return;
    }

    setLoading(true);
    const accountKey = makeAccountKey(cleanEmail);
    const passHash = hashSecret(password.trim());
    const localRegistry = JSON.parse(localStorage.getItem(LOCAL_REGISTRY_KEY) || '{}');

    try {
      if (db) {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', VAULT_COLLECTION, accountKey);
        const snap = await getDoc(docRef);

        if (isRegister) {
          if (snap.exists() || localRegistry[accountKey]) {
            showToast('Bu e-posta adresi ile zaten bir hesap mevcut.', 'error');
            setLoading(false);
            return;
          }
          const initialPayload = {
            ownerEmail: cleanEmail,
            ownerName: fullName.trim(),
            passHash,
            updatedAt: Date.now(),
            vault: createEmptyVault()
          };
          await setDoc(docRef, initialPayload);
          localRegistry[accountKey] = {
            email: cleanEmail,
            name: fullName.trim(),
            passHash
          };
          localStorage.setItem(LOCAL_REGISTRY_KEY, JSON.stringify(localRegistry));
          onAuthenticated({
            accountKey,
            email: cleanEmail,
            name: fullName.trim(),
            initialVault: initialPayload.vault
          });
          showToast('Yeni hesabınız oluşturuldu ve buluta bağlandı.');
        } else {
          if (snap.exists()) {
            const remote = snap.data();
            if (remote.passHash && remote.passHash !== passHash) {
              showToast('E-posta veya şifre hatalı.', 'error');
              setLoading(false);
              return;
            }
            onAuthenticated({
              accountKey,
              email: cleanEmail,
              name: remote.ownerName || cleanEmail.split('@')[0],
              initialVault: { ...createEmptyVault(), ...(remote.vault || {}) }
            });
            showToast('Bulut hesabınıza giriş yapıldı.');
          } else if (localRegistry[accountKey]) {
            if (localRegistry[accountKey].passHash !== passHash) {
              showToast('E-posta veya şifre hatalı.', 'error');
              setLoading(false);
              return;
            }
            const cachedVault = JSON.parse(
              localStorage.getItem(`paytrack_vault_v3_${accountKey}`) || 'null'
            );
            onAuthenticated({
              accountKey,
              email: cleanEmail,
              name: localRegistry[accountKey].name,
              initialVault: { ...createEmptyVault(), ...(cachedVault || {}) }
            });
            showToast('Hesabınıza giriş yapıldı.');
          } else {
            showToast('Hesap bulunamadı. Lütfen önce yeni hesap oluşturun.', 'error');
          }
        }
      } else {
        if (isRegister) {
          if (localRegistry[accountKey]) {
            showToast('Bu e-posta ile kayıtlı hesap zaten var.', 'error');
            setLoading(false);
            return;
          }
          localRegistry[accountKey] = {
            email: cleanEmail,
            name: fullName.trim(),
            passHash
          };
          localStorage.setItem(LOCAL_REGISTRY_KEY, JSON.stringify(localRegistry));
          const empty = createEmptyVault();
          localStorage.setItem(`paytrack_vault_v3_${accountKey}`, JSON.stringify(empty));
          onAuthenticated({
            accountKey,
            email: cleanEmail,
            name: fullName.trim(),
            initialVault: empty
          });
          showToast('Hesabınız oluşturuldu.');
        } else {
          const acc = localRegistry[accountKey];
          if (!acc || acc.passHash !== passHash) {
            showToast('E-posta veya şifre hatalı.', 'error');
            setLoading(false);
            return;
          }
          const saved = JSON.parse(
            localStorage.getItem(`paytrack_vault_v3_${accountKey}`) || 'null'
          );
          onAuthenticated({
            accountKey,
            email: cleanEmail,
            name: acc.name,
            initialVault: { ...createEmptyVault(), ...(saved || {}) }
          });
          showToast('Giriş başarılı.');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Bağlantı sırasında bir sorun oluştu.', 'warning');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ fontFamily: "'Poppins', sans-serif" }}
      className={`min-h-screen flex items-center justify-center p-4 transition-colors ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      <div
        className={`w-full max-w-md p-7 rounded-3xl border space-y-6 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xl'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl tracking-tight">PayTrackX</div>
              <div className="text-xs opacity-65">Bulut Korumalı Kişisel Kasa</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-xl border border-slate-800/60 hover:bg-slate-800/40"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950/50 border border-slate-800/60">
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            className={`py-2 rounded-xl text-xs transition ${
              !isRegister ? 'bg-emerald-500 text-slate-950' : 'opacity-70 hover:opacity-100'
            }`}
          >
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            className={`py-2 rounded-xl text-xs transition ${
              isRegister ? 'bg-emerald-500 text-slate-950' : 'opacity-70 hover:opacity-100'
            }`}
          >
            Yeni Hesap Aç
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs mb-1 opacity-75">Ad Soyad</label>
              <input
                type="text"
                placeholder="Örn: Ahmet Yılmaz"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none ${
                  darkMode
                    ? 'bg-slate-950 border-slate-800 text-white'
                    : 'bg-slate-50 border-slate-200'
                }`}
              />
            </div>
          )}

          <div>
            <label className="block text-xs mb-1 opacity-75">E-posta Adresi</label>
            <input
              type="email"
              placeholder="ornek@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm outline-none ${
                darkMode
                  ? 'bg-slate-950 border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs mb-1 opacity-75">Şifre</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm outline-none ${
                darkMode
                  ? 'bg-slate-950 border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {isRegister ? <UserPlus className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              {loading
                ? 'Bağlanıyor...'
                : isRegister
                ? 'Boş Hesap Oluştur ve Başla'
                : 'Kasama Giriş Yap'}
            </span>
          </button>
        </form>

        <div className="text-[11px] opacity-65 leading-relaxed text-center border-t border-slate-800/60 pt-4">
          Önceki test hesapları sıfırlandı. Yeni hesabınızı oluşturup tüm cihazlarınızdan güvenle
          giriş yapabilirsiniz.
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 1. OVERVIEW TAB
// ============================================================================
function OverviewTab({ data, darkMode, setActiveTab }) {
  const [filterCategory, setFilterCategory] = useState('hepsi');
  const [searchQuery, setSearchQuery] = useState('');
  const [weather, setWeather] = useState({ temp: 14, desc: 'Açık ve Güneşli', humidity: 42 });

  useEffect(() => {
    let active = true;
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=37.1674&longitude=38.7955&current=temperature_2m,relative_humidity_2m,weather_code'
    )
      .then((res) => res.json())
      .then((json) => {
        if (!active || !json?.current) return;
        const code = json.current.weather_code;
        let desc = 'Açık ve Güneşli';
        if (code >= 1 && code <= 3) desc = 'Parçalı Bulutlu';
        else if (code >= 45 && code <= 48) desc = 'Sisli';
        else if (code >= 51 && code <= 67) desc = 'Yağmurlu';
        else if (code >= 71 && code <= 77) desc = 'Karlı';
        else if (code >= 80) desc = 'Sağanak Yağışlı';
        setWeather({
          temp: Math.round(json.current.temperature_2m),
          desc,
          humidity: json.current.relative_humidity_2m
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const totals = useMemo(() => {
    const portfolioVal = (data.portfolio || []).reduce(
      (acc, p) => acc + (Number(p.quantity) || 0) * (Number(p.currentPrice) || 0),
      0
    );
    const receivables = (data.debts || [])
      .filter((d) => d.type === 'alacak' && d.status !== 'odendi')
      .reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
    const debts = (data.debts || [])
      .filter((d) => d.type === 'borc' && d.status !== 'odendi')
      .reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
    const vehiclesVal = (data.vehicles || []).reduce((acc, v) => acc + (Number(v.amount) || 0), 0);
    const propsVal = (data.properties || []).reduce((acc, p) => acc + (Number(p.value) || 0), 0);
    const landsVal = (data.lands || []).reduce((acc, l) => acc + (Number(l.value) || 0), 0);
    const bizVal = (data.businesses || []).reduce(
      (acc, b) => acc + (Number(b.estimatedValue) || 0),
      0
    );
    const remainingPayments = (data.payments || []).reduce(
      (acc, p) => acc + Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0)),
      0
    );

    const grossAssets = portfolioVal + vehiclesVal + propsVal + landsVal + bizVal + receivables;
    const netWorth = grossAssets - debts - remainingPayments;
    return { portfolioVal, receivables, debts, grossAssets, netWorth, remainingPayments };
  }, [data]);

  const unifiedFeed = useMemo(() => {
    const items = [];
    (data.portfolio || []).forEach((p) =>
      items.push({
        id: p.id,
        cat: 'portfoy',
        badge: 'Portföy',
        title: `${p.symbol} - ${p.name}`,
        sub: `${p.quantity} adet • Güncel: ${formatCurrency(p.currentPrice)}`,
        right: formatCurrency((Number(p.quantity) || 0) * (Number(p.currentPrice) || 0)),
        tab: 'portfoy'
      })
    );
    (data.debts || []).forEach((d) =>
      items.push({
        id: d.id,
        cat: 'borc',
        badge: d.type === 'alacak' ? 'Alacak' : 'Borç',
        title: d.person,
        sub: `${d.description} • Vade: ${formatDateTR(d.dueDate)}`,
        right: formatCurrency(d.amount),
        tab: 'borclar'
      })
    );
    (data.payments || []).forEach((p) => {
      const rem = Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0));
      items.push({
        id: p.id,
        cat: 'odeme',
        badge: p.category || 'Ödeme',
        title: p.title,
        sub: `Ödenen: ${formatCurrency(p.paidAmount)} • Kalan: ${formatCurrency(rem)}`,
        right: formatCurrency(p.totalAmount),
        tab: 'odemeler'
      });
    });
    (data.vehicles || []).forEach((v) =>
      items.push({
        id: v.id,
        cat: 'varlik',
        badge: 'Araç',
        title: `${v.plate} — ${v.description}`,
        sub: 'Kayıtlı Taşıt Varlığı',
        right: formatCurrency(v.amount),
        tab: 'varliklar'
      })
    );
    (data.properties || []).forEach((p) =>
      items.push({
        id: p.id,
        cat: 'varlik',
        badge: p.businessId ? 'İşletme Mülkü' : 'Gayrimenkul',
        title: p.title,
        sub: p.location,
        right: formatCurrency(p.value),
        tab: 'varliklar'
      })
    );
    (data.lands || []).forEach((l) =>
      items.push({
        id: l.id,
        cat: 'varlik',
        badge: 'Arsa',
        title: l.title,
        sub: `${l.area} • ${l.parcel}`,
        right: formatCurrency(l.value),
        tab: 'varliklar'
      })
    );
    (data.businesses || []).forEach((b) =>
      items.push({
        id: b.id,
        cat: 'varlik',
        badge: 'İşletme',
        title: b.name,
        sub: `Kuruluş: ${formatDateTR(b.foundedDate)} • ${b.staffCount} Personel`,
        right: formatCurrency(b.estimatedValue),
        tab: 'varliklar'
      })
    );
    (data.visitedCities || []).forEach((c) =>
      items.push({
        id: c.id,
        cat: 'yasam',
        badge: 'Gezilen Şehir',
        title: `${c.city}, ${c.country}`,
        sub: `Tarih: ${formatDateTR(c.date)}`,
        right: c.country,
        tab: 'sehirler'
      })
    );
    (data.calendarEvents || []).forEach((ev) =>
      items.push({
        id: ev.id,
        cat: 'yasam',
        badge: 'Takvim',
        title: ev.title,
        sub: `${formatDateTR(ev.date)} • ${ev.category}`,
        right: ev.category,
        tab: 'takvim'
      })
    );
    (data.legalCases || []).forEach((lc) =>
      items.push({
        id: lc.id,
        cat: 'hukuk',
        badge: `Dava (${lc.status})`,
        title: `${lc.caseNo} — ${lc.offense}`,
        sub: `${lc.court} • Ceza: ${lc.sentence || 'Yok'}`,
        right: lc.status,
        tab: 'davalar'
      })
    );
    (data.relationships || []).forEach((r) =>
      items.push({
        id: r.id,
        cat: 'yasam',
        badge: 'İlişki',
        title: r.fullName,
        sub: `${r.relationType} • Başlangıç: ${formatDateTR(r.startDate)}`,
        right: r.status,
        tab: 'iliskiler'
      })
    );
    (data.booksAndMedia || []).forEach((bm) =>
      items.push({
        id: bm.id,
        cat: 'yasam',
        badge: bm.mediaType,
        title: bm.title,
        sub: `${bm.status} • ${formatDateTR(bm.date)}`,
        right: bm.status,
        tab: 'medya_kitap'
      })
    );
    (data.documents || []).forEach((docItem) =>
      items.push({
        id: docItem.id,
        cat: 'belge',
        badge: docItem.docType,
        title: docItem.title,
        sub: `Son Geçerlilik: ${formatDateTR(docItem.expiryDate)}`,
        right: docItem.docNo || 'Belge',
        tab: 'belgeler'
      })
    );
    (data.socialAccounts || []).forEach((sa) =>
      items.push({
        id: sa.id,
        cat: 'sosyal',
        badge: sa.platform,
        title: sa.displayName,
        sub: `@${sa.username} • ${Number(sa.followers || 0).toLocaleString('tr-TR')} takipçi`,
        right: sa.verified ? 'Mavi Tik' : 'Standart',
        tab: 'sosyal'
      })
    );

    return items.filter((item) => {
      const catOk = filterCategory === 'hepsi' || item.cat === filterCategory;
      const qOk =
        !searchQuery.trim() ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sub.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.badge.toLowerCase().includes(searchQuery.toLowerCase());
      return catOk && qOk;
    });
  }, [data, filterCategory, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className={`p-5 rounded-2xl border flex items-center justify-between ${
            darkMode
              ? 'bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-900 border-amber-500/30'
              : 'bg-gradient-to-br from-amber-50 to-white border-amber-200 shadow-sm'
          }`}
        >
          <div className="space-y-1">
            <div className="text-xs text-amber-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Şanlıurfa Hava Durumu</span>
            </div>
            <div className="text-3xl">{weather.temp}°C</div>
            <div className="text-xs opacity-75">
              {weather.desc} • Nem %{weather.humidity}
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 flex items-center justify-center text-amber-400">
            <Sun className="w-8 h-8" />
          </div>
        </div>

        <div
          className={`p-5 rounded-2xl border flex items-center justify-between ${
            darkMode
              ? 'bg-gradient-to-br from-cyan-500/15 via-slate-900 to-slate-900 border-cyan-500/30'
              : 'bg-gradient-to-br from-cyan-50 to-white border-cyan-200 shadow-sm'
          }`}
        >
          <div className="space-y-1">
            <div className="text-xs text-cyan-400 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Bugünün Tarihi & Takvim</span>
            </div>
            <div className="text-xl">12 Aralık 2026</div>
            <div className="text-xs opacity-75">
              Cumartesi • {(data.calendarEvents || []).length} takvim notu kayıtlı
            </div>
          </div>
          <button
            onClick={() => setActiveTab('takvim')}
            className="px-3 py-2 rounded-xl bg-cyan-500/15 text-cyan-400 text-xs hover:bg-cyan-500/25"
          >
            Takvime Git
          </button>
        </div>

        <div
          className={`p-5 rounded-2xl border flex items-center justify-between ${
            darkMode
              ? 'bg-gradient-to-br from-emerald-500/15 via-slate-900 to-slate-900 border-emerald-500/30'
              : 'bg-gradient-to-br from-emerald-50 to-white border-emerald-200 shadow-sm'
          }`}
        >
          <div className="space-y-1">
            <div className="text-xs text-emerald-400">Toplam Net Varlık Durumu</div>
            <div className="text-2xl">{formatCurrency(totals.netWorth)}</div>
            <div className="text-xs opacity-75">
              Portföy: {formatCurrency(totals.portfolioVal)} • Alacak: {formatCurrency(totals.receivables)}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          className={`p-4 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-xs opacity-65">Brüt Varlık & Portföy</div>
          <div className="text-base mt-1 text-emerald-400">{formatCurrency(totals.grossAssets)}</div>
        </div>
        <div
          className={`p-4 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-xs opacity-65">Bekleyen Borçlar</div>
          <div className="text-base mt-1 text-rose-400">{formatCurrency(totals.debts)}</div>
        </div>
        <div
          className={`p-4 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-xs opacity-65">Kalan Taksit / Ödemeler</div>
          <div className="text-base mt-1 text-amber-400">
            {formatCurrency(totals.remainingPayments)}
          </div>
        </div>
        <div
          className={`p-4 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-xs opacity-65">Toplam Kayıt Sayısı</div>
          <div className="text-base mt-1">{unifiedFeed.length} Kayıt</div>
        </div>
      </div>

      <div
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base">Tüm Modüllerden Birleşik Kayıt Akışı</h3>
            <p className="text-xs opacity-65">
              Diğer sekmelere eklediğiniz tüm kayıtlar anlık olarak burada listelenir.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 opacity-50 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Kayıtlarda ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-3.5 py-2 rounded-xl border text-xs outline-none ${
                darkMode
                  ? 'bg-slate-950 border-slate-800 text-white'
                  : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'hepsi', label: 'Tümü' },
            { id: 'portfoy', label: 'Portföy & Döviz' },
            { id: 'varlik', label: 'Varlıklarım' },
            { id: 'borc', label: 'Borç / Alacak' },
            { id: 'odeme', label: 'Ödemeler' },
            { id: 'yasam', label: 'Yaşam & Takvim' },
            { id: 'hukuk', label: 'Dava Dosyaları' },
            { id: 'belge', label: 'Kimlik & Ruhsat' },
            { id: 'sosyal', label: 'Sosyal Medya' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterCategory(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs border transition ${
                filterCategory === f.id
                  ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                  : darkMode
                  ? 'bg-slate-950 border-slate-800 text-slate-300'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {unifiedFeed.length === 0 ? (
          <div className="py-12 text-center text-xs opacity-65">
            Henüz kayıt bulunmuyor. Sol menüden ilgili sekmeye geçerek ilk kaydınızı ekleyebilirsiniz.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {unifiedFeed.map((item) => (
              <div
                key={item.id}
                onClick={() => setActiveTab(item.tab)}
                className={`p-4 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition ${
                  darkMode
                    ? 'bg-slate-950/60 border-slate-800 hover:border-emerald-500/40'
                    : 'bg-slate-50 border-slate-200 hover:border-emerald-500'
                }`}
              >
                <div className="min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded-md text-[11px] bg-emerald-500/15 text-emerald-400 mb-1">
                    {item.badge}
                  </span>
                  <div className="text-sm truncate">{item.title}</div>
                  <div className="text-xs opacity-65 truncate">{item.sub}</div>
                </div>
                <div className="text-xs text-right shrink-0 opacity-85">{item.right}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 2. PORTFOLIO TAB
// ============================================================================
function PortfolioTab({ data, updateUserData, darkMode, showToast }) {
  const [category, setCategory] = useState('Döviz');
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [priceEditId, setPriceEditId] = useState(null);
  const [newPriceInput, setNewPriceInput] = useState('');

  const portfolio = data.portfolio || [];

  const summary = useMemo(() => {
    let totalCost = 0;
    let totalValue = 0;
    portfolio.forEach((item) => {
      const q = Number(item.quantity) || 0;
      const b = Number(item.buyPrice) || 0;
      const c = Number(item.currentPrice) || 0;
      totalCost += q * b;
      totalValue += q * c;
    });
    const profitLoss = totalValue - totalCost;
    const profitPct = totalCost > 0 ? (profitLoss / totalCost) * 100 : 0;
    return { totalCost, totalValue, profitLoss, profitPct };
  }, [portfolio]);

  const resetForm = () => {
    setEditingId(null);
    setCategory('Döviz');
    setSymbol('');
    setName('');
    setQuantity('');
    setBuyPrice('');
    setCurrentPrice('');
  };

  const handleSaveAsset = (e) => {
    e.preventDefault();
    if (!symbol.trim() || !quantity || Number(quantity) <= 0 || !currentPrice) {
      showToast('Lütfen sembol, miktar ve güncel fiyat bilgilerini girin.', 'error');
      return;
    }
    const q = Number(quantity);
    const cPrice = Number(currentPrice);
    const bPrice = buyPrice !== '' ? Number(buyPrice) : cPrice;

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        portfolio: (prev.portfolio || []).map((item) =>
          item.id === editingId
            ? {
                ...item,
                category,
                symbol: symbol.trim().toUpperCase(),
                name: name.trim() || symbol.trim().toUpperCase(),
                quantity: q,
                buyPrice: bPrice,
                currentPrice: cPrice
              }
            : item
        )
      }));
      resetForm();
      showToast('Portföy varlığı güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      portfolio: [
        {
          id: `pf-${Date.now()}`,
          category,
          symbol: symbol.trim().toUpperCase(),
          name: name.trim() || symbol.trim().toUpperCase(),
          quantity: q,
          buyPrice: bPrice,
          currentPrice: cPrice,
          updatedAt: '2026-12-12'
        },
        ...(prev.portfolio || [])
      ]
    }));
    resetForm();
    showToast('Portföy varlığı eklendi.');
  };

  const handleUpdatePrice = (id) => {
    const val = Number(newPriceInput);
    if (!val || val <= 0) {
      showToast('Geçerli bir birim fiyat girin.', 'error');
      return;
    }
    updateUserData((prev) => ({
      ...prev,
      portfolio: (prev.portfolio || []).map((item) =>
        item.id === id ? { ...item, currentPrice: val, updatedAt: '2026-12-12' } : item
      )
    }));
    setPriceEditId(null);
    setNewPriceInput('');
    showToast('Güncel fiyat yenilendi.');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className={`p-5 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="text-xs opacity-70 mb-1">Toplam Portföy Değeri</div>
          <div className="text-2xl text-amber-400">{formatCurrency(summary.totalValue)}</div>
          <div className="text-xs opacity-60 mt-1">{portfolio.length} farklı yatırım kalemi</div>
        </div>

        <div
          className={`p-5 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="text-xs opacity-70 mb-1">Toplam Alış Maliyeti</div>
          <div className="text-2xl">{formatCurrency(summary.totalCost)}</div>
          <div className="text-xs opacity-60 mt-1">Anapara yatırım tutarı</div>
        </div>

        <div
          className={`p-5 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="text-xs opacity-70 mb-1">Net Kâr / Zarar Durumu</div>
          <div
            className={`text-2xl flex items-center gap-2 ${
              summary.profitLoss >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {summary.profitLoss >= 0 ? (
              <TrendingUp className="w-5 h-5" />
            ) : (
              <TrendingDown className="w-5 h-5" />
            )}
            <span>
              {summary.profitLoss >= 0 ? '+' : ''}
              {formatCurrency(summary.profitLoss)}
            </span>
          </div>
          <div
            className={`text-xs mt-1 ${
              summary.profitLoss >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            Getiri Oranı: {summary.profitPct >= 0 ? '+' : ''}%{summary.profitPct.toFixed(2)}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSaveAsset}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Portföy Varlığını Düzenle' : 'Yeni Döviz, Altın veya Hisse Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Döviz">Döviz (USD, EUR...)</option>
            <option value="Altın & Emtia">Altın & Emtia</option>
            <option value="Borsa İstanbul (BIST)">Borsa İstanbul (BIST)</option>
            <option value="ABD / Yabancı Borsa">ABD / Yabancı Borsa</option>
            <option value="Kripto Varlık">Kripto Varlık</option>
          </select>

          <input
            type="text"
            placeholder="Sembol (USD, THYAO, GRAM)"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none uppercase ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="text"
            placeholder="Açıklama / Varlık Adı"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="number"
            step="any"
            placeholder="Miktar / Adet / Gram"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="number"
            step="any"
            placeholder="Alış Birim Fiyatı (₺)"
            value={buyPrice}
            onChange={(e) => setBuyPrice(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="number"
            step="any"
            placeholder="Güncel Birim Fiyat (₺)"
            value={currentPrice}
            onChange={(e) => setCurrentPrice(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'Portföye Ekle'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {portfolio.map((item) => {
          const q = Number(item.quantity) || 0;
          const b = Number(item.buyPrice) || 0;
          const c = Number(item.currentPrice) || 0;
          const totalVal = q * c;
          const totalCost = q * b;
          const pnl = totalVal - totalCost;
          const pnlPct = totalCost > 0 ? (pnl / totalCost) * 100 : 0;

          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border space-y-3 ${
                editingId === item.id
                  ? 'border-emerald-500 bg-emerald-500/5'
                  : darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs bg-amber-500/15 text-amber-400">
                      {item.symbol}
                    </span>
                    <span className="text-xs opacity-65">{item.category}</span>
                  </div>
                  <div className="text-base mt-1.5">{item.name}</div>
                  <div className="text-xs opacity-70 mt-0.5">
                    Miktar: {q.toLocaleString('tr-TR')} • Alış: {formatCurrency(b)} • Güncel:{' '}
                    {formatCurrency(c)}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg">{formatCurrency(totalVal)}</div>
                  <div
                    className={`text-xs mt-0.5 ${
                      pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {pnl >= 0 ? '+' : ''}
                    {formatCurrency(pnl)} ({pnlPct >= 0 ? '+' : ''}%{pnlPct.toFixed(1)})
                  </div>
                </div>
              </div>

              {priceEditId === item.id ? (
                <div className="pt-2 border-t border-slate-800/60 flex items-center gap-2">
                  <input
                    type="number"
                    step="any"
                    placeholder="Yeni güncel birim fiyat (₺)"
                    value={newPriceInput}
                    onChange={(e) => setNewPriceInput(e.target.value)}
                    className={`flex-1 px-3 py-1.5 rounded-xl border text-xs outline-none ${
                      darkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                  <button
                    onClick={() => handleUpdatePrice(item.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs"
                  >
                    Kaydet
                  </button>
                  <button
                    onClick={() => {
                      setPriceEditId(null);
                      setNewPriceInput('');
                    }}
                    className="p-1.5 rounded-xl border border-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setPriceEditId(item.id);
                      setNewPriceInput(String(item.currentPrice));
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-700/70 hover:bg-slate-800/50 text-xs flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Güncel Fiyat Gir</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditingId(item.id);
                        setCategory(item.category || 'Döviz');
                        setSymbol(item.symbol || '');
                        setName(item.name || '');
                        setQuantity(String(item.quantity ?? ''));
                        setBuyPrice(String(item.buyPrice ?? ''));
                        setCurrentPrice(String(item.currentPrice ?? ''));
                      }}
                      className="p-1.5 rounded-xl border border-slate-700/70 hover:bg-slate-800/50"
                      title="Varlığı Düzenle"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        updateUserData((prev) => ({
                          ...prev,
                          portfolio: (prev.portfolio || []).filter((p) => p.id !== item.id)
                        }));
                        if (editingId === item.id) resetForm();
                        showToast('Portföy varlığı silindi.', 'warning');
                      }}
                      className="p-1.5 rounded-xl bg-rose-500/10 text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 3. DEBTS & RECEIVABLES TAB
// ============================================================================
function DebtsTab({ data, updateUserData, darkMode, showToast }) {
  const [type, setType] = useState('alacak');
  const [person, setPerson] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setType('alacak');
    setPerson('');
    setDescription('');
    setAmount('');
    setDueDate('2026-12-20');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!person.trim() || !amount || Number(amount) <= 0) {
      showToast('Lütfen kişi/kurum adı ve geçerli bir tutar girin.', 'error');
      return;
    }

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        debts: (prev.debts || []).map((d) =>
          d.id === editingId
            ? {
                ...d,
                type,
                person: person.trim(),
                description: description.trim() || 'Belirtilmedi',
                amount: Number(amount),
                dueDate
              }
            : d
        )
      }));
      resetForm();
      showToast('Borç / alacak kaydı güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      debts: [
        {
          id: `d-${Date.now()}`,
          type,
          person: person.trim(),
          description: description.trim() || 'Belirtilmedi',
          amount: Number(amount),
          dueDate,
          status: 'bekliyor',
          createdAt: '2026-12-12'
        },
        ...(prev.debts || [])
      ]
    }));
    resetForm();
    showToast('Kayıt eklendi.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Borç / Alacak Kaydını Düzenle' : 'Yeni Borç veya Alacak Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="alacak">Alacak (Bana Ödenecek)</option>
            <option value="borc">Borç (Benim Ödeyeceğim)</option>
          </select>
          <input
            type="text"
            placeholder="Kişi veya Firma Adı"
            value={person}
            onChange={(e) => setPerson(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="text"
            placeholder="Açıklama"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="number"
            placeholder="Tutar (₺)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'Kaydet'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(data.debts || []).map((d) => (
          <div
            key={d.id}
            className={`p-5 rounded-2xl border flex items-start justify-between gap-4 ${
              editingId === d.id
                ? 'border-emerald-500 bg-emerald-500/5'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-lg text-xs ${
                    d.type === 'alacak'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {d.type === 'alacak' ? 'Alacak' : 'Borç'}
                </span>
                <span className="text-xs opacity-60">Vade: {formatDateTR(d.dueDate)}</span>
              </div>
              <div className="text-base">{d.person}</div>
              <div className="text-xs opacity-70">{d.description}</div>
              <div className="text-lg pt-1">{formatCurrency(d.amount)}</div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                onClick={() =>
                  updateUserData((prev) => ({
                    ...prev,
                    debts: prev.debts.map((item) =>
                      item.id === d.id
                        ? { ...item, status: item.status === 'odendi' ? 'bekliyor' : 'odendi' }
                        : item
                    )
                  }))
                }
                className={`px-3 py-1.5 rounded-xl text-xs border transition ${
                  d.status === 'odendi'
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                }`}
              >
                {d.status === 'odendi' ? 'Tamamlandı' : 'Bekliyor'}
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setEditingId(d.id);
                    setType(d.type);
                    setPerson(d.person);
                    setDescription(d.description || '');
                    setAmount(String(d.amount));
                    setDueDate(d.dueDate || '2026-12-20');
                  }}
                  className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                  title="Düzenle"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    updateUserData((prev) => ({
                      ...prev,
                      debts: prev.debts.filter((item) => item.id !== d.id)
                    }));
                    if (editingId === d.id) resetForm();
                    showToast('Kayıt silindi.', 'warning');
                  }}
                  className="p-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 4. PAYMENTS & INSTALLMENTS TAB
// ============================================================================
function PaymentsTab({ data, updateUserData, darkMode, showToast }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Aylık Ödeme');
  const [totalAmount, setTotalAmount] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-25');
  const [installmentInfo, setInstallmentInfo] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [partialId, setPartialId] = useState(null);
  const [partialInput, setPartialInput] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Aylık Ödeme');
    setTotalAmount('');
    setPaidAmount('');
    setDueDate('2026-12-25');
    setInstallmentInfo('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !totalAmount || Number(totalAmount) <= 0) {
      showToast('Lütfen ödeme başlığı ve toplam tutarı girin.', 'error');
      return;
    }
    const tot = Number(totalAmount);
    const paid = Math.min(tot, Math.max(0, Number(paidAmount) || 0));

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        payments: (prev.payments || []).map((p) =>
          p.id === editingId
            ? {
                ...p,
                title: title.trim(),
                category,
                totalAmount: tot,
                paidAmount: paid,
                dueDate,
                installmentInfo: installmentInfo.trim()
              }
            : p
        )
      }));
      resetForm();
      showToast('Ödeme planı güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      payments: [
        {
          id: `pay-${Date.now()}`,
          title: title.trim(),
          category,
          totalAmount: tot,
          paidAmount: paid,
          dueDate,
          installmentInfo: installmentInfo.trim()
        },
        ...(prev.payments || [])
      ]
    }));
    resetForm();
    showToast('Ödeme kaydı eklendi.');
  };

  const applyPartialPayment = (id) => {
    const addVal = Number(partialInput);
    if (!addVal || addVal <= 0) {
      showToast('Geçerli bir kısmi ödeme tutarı girin.', 'error');
      return;
    }
    updateUserData((prev) => ({
      ...prev,
      payments: (prev.payments || []).map((p) => {
        if (p.id !== id) return p;
        const nextPaid = Math.min(Number(p.totalAmount) || 0, (Number(p.paidAmount) || 0) + addVal);
        return { ...p, paidAmount: nextPaid };
      })
    }));
    setPartialId(null);
    setPartialInput('');
    showToast('Kısmi ödeme işlendi, kalan tutar güncellendi.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Ödeme / Taksit Kaydını Düzenle' : 'Aylık Ödeme, Taksit veya Kredi Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Aylık Ödeme">Aylık Ödeme</option>
            <option value="Taksit">Taksit</option>
            <option value="Kredi">Banka Kredisi</option>
            <option value="Fatura / Abonelik">Fatura / Abonelik</option>
          </select>

          <input
            type="text"
            placeholder="Ödeme Başlığı (Kira, Araç Kredisi...)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="number"
            placeholder="Toplam Tutar (₺)"
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="number"
            placeholder="Başlangıç Ödenen (₺)"
            value={paidAmount}
            onChange={(e) => setPaidAmount(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="text"
            placeholder="Taksit Notu (Örn: 4/12 Ay)"
            value={installmentInfo}
            onChange={(e) => setInstallmentInfo(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'Ödeme Planı Ekle'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(data.payments || []).map((p) => {
          const tot = Number(p.totalAmount) || 0;
          const paid = Number(p.paidAmount) || 0;
          const remaining = Math.max(0, tot - paid);
          const pct = tot > 0 ? Math.min(100, Math.round((paid / tot) * 100)) : 0;

          return (
            <div
              key={p.id}
              className={`p-5 rounded-2xl border space-y-3.5 ${
                editingId === p.id
                  ? 'border-emerald-500 bg-emerald-500/5'
                  : darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs bg-cyan-500/15 text-cyan-400">
                      {p.category}
                    </span>
                    {p.installmentInfo && (
                      <span className="text-xs opacity-65">{p.installmentInfo}</span>
                    )}
                    <span className="text-xs opacity-60">Son Tarih: {formatDateTR(p.dueDate)}</span>
                  </div>
                  <div className="text-base mt-1.5">{p.title}</div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setEditingId(p.id);
                      setTitle(p.title);
                      setCategory(p.category || 'Aylık Ödeme');
                      setTotalAmount(String(p.totalAmount));
                      setPaidAmount(String(p.paidAmount || 0));
                      setDueDate(p.dueDate || '2026-12-25');
                      setInstallmentInfo(p.installmentInfo || '');
                    }}
                    className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                    title="Düzenle"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      updateUserData((prev) => ({
                        ...prev,
                        payments: prev.payments.filter((item) => item.id !== p.id)
                      }));
                      if (editingId === p.id) resetForm();
                      showToast('Ödeme kaydı silindi.', 'warning');
                    }}
                    className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800/60">
                  <div className="opacity-60">Toplam</div>
                  <div className="mt-0.5">{formatCurrency(tot)}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-emerald-400">Ödenen</div>
                  <div className="mt-0.5 text-emerald-300">{formatCurrency(paid)}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <div className="text-amber-400">Kalan</div>
                  <div className="mt-0.5 text-amber-300">{formatCurrency(remaining)}</div>
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>

              {partialId === p.id ? (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    placeholder="Kısmi ödeme tutarı (₺)"
                    value={partialInput}
                    onChange={(e) => setPartialInput(e.target.value)}
                    className={`flex-1 px-3 py-1.5 rounded-xl border text-xs outline-none ${
                      darkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                  <button
                    onClick={() => applyPartialPayment(p.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs"
                  >
                    Ekle
                  </button>
                  <button
                    onClick={() => {
                      setPartialId(null);
                      setPartialInput('');
                    }}
                    className="p-1.5 rounded-xl border border-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      setPartialId(p.id);
                      setPartialInput('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 text-xs"
                  >
                    + Kısmi Ödeme Gir
                  </button>
                  {remaining > 0 && (
                    <button
                      onClick={() => {
                        updateUserData((prev) => ({
                          ...prev,
                          payments: prev.payments.map((item) =>
                            item.id === p.id ? { ...item, paidAmount: item.totalAmount } : item
                          )
                        }));
                        showToast('Tamamı ödendi olarak işaretlendi.');
                      }}
                      className="px-3 py-1.5 rounded-xl border border-slate-700/70 hover:bg-slate-800/50 text-xs"
                    >
                      Tamamını Öde
                    </button>
                  )}
                  {paid > 0 && (
                    <button
                      onClick={() => {
                        updateUserData((prev) => ({
                          ...prev,
                          payments: prev.payments.map((item) =>
                            item.id === p.id ? { ...item, paidAmount: 0 } : item
                          )
                        }));
                        showToast('Yeni dönem için ödeme sıfırlandı.');
                      }}
                      className="px-3 py-1.5 rounded-xl border border-slate-700/70 hover:bg-slate-800/50 text-xs opacity-75"
                    >
                      Yeni Dönem / Sıfırla
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 5. REPORTS TAB
// ============================================================================
function ReportsTab({ data, darkMode }) {
  const report = useMemo(() => {
    const portfolio = (data.portfolio || []).reduce(
      (s, i) => s + (Number(i.quantity) || 0) * (Number(i.currentPrice) || 0),
      0
    );
    const vehicles = (data.vehicles || []).reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const properties = (data.properties || []).reduce((s, i) => s + (Number(i.value) || 0), 0);
    const lands = (data.lands || []).reduce((s, i) => s + (Number(i.value) || 0), 0);
    const businesses = (data.businesses || []).reduce(
      (s, i) => s + (Number(i.estimatedValue) || 0),
      0
    );
    const receivables = (data.debts || [])
      .filter((d) => d.type === 'alacak' && d.status !== 'odendi')
      .reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const debts = (data.debts || [])
      .filter((d) => d.type === 'borc' && d.status !== 'odendi')
      .reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const paymentsRem = (data.payments || []).reduce(
      (s, p) => s + Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0)),
      0
    );

    const totalAssets = portfolio + vehicles + properties + lands + businesses + receivables;
    const totalLiabilities = debts + paymentsRem;
    const rows = [
      { label: 'Döviz, Altın & Borsa Portföyü', value: portfolio, color: 'bg-amber-400' },
      { label: 'Gayrimenkuller (Şahsi & İşletme)', value: properties, color: 'bg-cyan-400' },
      { label: 'İşletmeler & Şirket Payları', value: businesses, color: 'bg-indigo-400' },
      { label: 'Araçlar & Taşıtlar', value: vehicles, color: 'bg-emerald-400' },
      { label: 'Arsalar & Araziler', value: lands, color: 'bg-teal-400' },
      { label: 'Bekleyen Alacaklar', value: receivables, color: 'bg-sky-400' }
    ];

    return { totalAssets, totalLiabilities, net: totalAssets - totalLiabilities, rows };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className={`p-5 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="text-xs opacity-70">Toplam Aktif Varlıklar</div>
          <div className="text-2xl text-emerald-400 mt-1">{formatCurrency(report.totalAssets)}</div>
        </div>
        <div
          className={`p-5 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="text-xs opacity-70">Toplam Yükümlülük (Borç + Kalan Taksit)</div>
          <div className="text-2xl text-rose-400 mt-1">
            {formatCurrency(report.totalLiabilities)}
          </div>
        </div>
        <div
          className={`p-5 rounded-2xl border ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="text-xs opacity-70">Net Özsermaye</div>
          <div className="text-2xl mt-1">{formatCurrency(report.net)}</div>
        </div>
      </div>

      <div
        className={`p-6 rounded-2xl border space-y-5 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <h3 className="text-base">Varlık Kalemleri Dağılım Analizi</h3>
        <div className="space-y-4">
          {report.rows.map((r) => {
            const pct = report.totalAssets > 0 ? (r.value / report.totalAssets) * 100 : 0;
            return (
              <div key={r.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span>{r.label}</span>
                  <span>
                    {formatCurrency(r.value)} (%{pct.toFixed(1)})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${r.color} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. ASSETS TAB
// ============================================================================
function AssetsTab({ data, updateUserData, darkMode, showToast }) {
  const [subTab, setSubTab] = useState('araclar');
  const [previewImage, setPreviewImage] = useState(null);

  const [vehDesc, setVehDesc] = useState('');
  const [vehAmount, setVehAmount] = useState('');
  const [vehPlate, setVehPlate] = useState('');
  const [vehImage, setVehImage] = useState('');
  const [editVehId, setEditVehId] = useState(null);

  const [propTitle, setPropTitle] = useState('');
  const [propLocation, setPropLocation] = useState('');
  const [propValue, setPropValue] = useState('');
  const [propNotes, setPropNotes] = useState('');
  const [propImage, setPropImage] = useState('');
  const [editPropId, setEditPropId] = useState(null);

  const [landTitle, setLandTitle] = useState('');
  const [landArea, setLandArea] = useState('');
  const [landValue, setLandValue] = useState('');
  const [landParcel, setLandParcel] = useState('');
  const [landImage, setLandImage] = useState('');
  const [editLandId, setEditLandId] = useState(null);

  const [bizName, setBizName] = useState('');
  const [bizFounded, setBizFounded] = useState('2024-01-01');
  const [bizStaff, setBizStaff] = useState('');
  const [bizValue, setBizValue] = useState('');
  const [bizImage, setBizImage] = useState('');
  const [partners, setPartners] = useState([{ name: '', share: '' }]);
  const [editBizId, setEditBizId] = useState(null);

  const [selectedBizForProp, setSelectedBizForProp] = useState('');
  const [bizPropTitle, setBizPropTitle] = useState('');
  const [bizPropLocation, setBizPropLocation] = useState('');
  const [bizPropValue, setBizPropValue] = useState('');
  const [bizPropImage, setBizPropImage] = useState('');
  const [editBizPropId, setEditBizPropId] = useState(null);

  const handleAssetImageUpload = (file, setter) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Lütfen geçerli bir görsel dosyası seçin.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        setter(compressed);
        showToast('Görsel hazırlandı.');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const resetVehForm = () => {
    setEditVehId(null);
    setVehDesc('');
    setVehAmount('');
    setVehPlate('');
    setVehImage('');
  };

  const handleSaveVehicle = (e) => {
    e.preventDefault();
    const cleanPlate = vehPlate.trim().toUpperCase().replace(/\s+/g, ' ');
    if (!vehDesc.trim() || !vehAmount || !cleanPlate) {
      showToast('Açıklama, tutar ve plaka zorunludur.', 'error');
      return;
    }
    const duplicate = (data.vehicles || []).some(
      (v) => v.plate.toUpperCase() === cleanPlate && v.id !== editVehId
    );
    if (duplicate) {
      showToast(`"${cleanPlate}" plakası zaten kayıtlı! Aynı plaka eklenemez.`, 'error');
      return;
    }

    if (editVehId) {
      updateUserData((prev) => ({
        ...prev,
        vehicles: (prev.vehicles || []).map((v) =>
          v.id === editVehId
            ? {
                ...v,
                description: vehDesc.trim(),
                amount: Number(vehAmount),
                plate: cleanPlate,
                imageUrl: vehImage
              }
            : v
        )
      }));
      resetVehForm();
      showToast('Araç güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      vehicles: [
        {
          id: `veh-${Date.now()}`,
          description: vehDesc.trim(),
          amount: Number(vehAmount),
          plate: cleanPlate,
          imageUrl: vehImage
        },
        ...(prev.vehicles || [])
      ]
    }));
    resetVehForm();
    showToast('Araç eklendi.');
  };

  const resetPropForm = () => {
    setEditPropId(null);
    setPropTitle('');
    setPropLocation('');
    setPropValue('');
    setPropNotes('');
    setPropImage('');
  };

  const handleSaveProperty = (e) => {
    e.preventDefault();
    if (!propTitle.trim() || !propValue) {
      showToast('Mülk başlığı ve değerini girin.', 'error');
      return;
    }

    if (editPropId) {
      updateUserData((prev) => ({
        ...prev,
        properties: (prev.properties || []).map((p) =>
          p.id === editPropId
            ? {
                ...p,
                title: propTitle.trim(),
                location: propLocation.trim() || 'Belirtilmedi',
                value: Number(propValue),
                notes: propNotes.trim(),
                imageUrl: propImage
              }
            : p
        )
      }));
      resetPropForm();
      showToast('Gayrimenkul güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      properties: [
        {
          id: `prop-${Date.now()}`,
          title: propTitle.trim(),
          location: propLocation.trim() || 'Belirtilmedi',
          value: Number(propValue),
          notes: propNotes.trim(),
          imageUrl: propImage,
          businessId: null
        },
        ...(prev.properties || [])
      ]
    }));
    resetPropForm();
    showToast('Şahsi gayrimenkul eklendi.');
  };

  const resetLandForm = () => {
    setEditLandId(null);
    setLandTitle('');
    setLandArea('');
    setLandValue('');
    setLandParcel('');
    setLandImage('');
  };

  const handleSaveLand = (e) => {
    e.preventDefault();
    if (!landTitle.trim() || !landValue) {
      showToast('Arsa adı ve değerini girin.', 'error');
      return;
    }

    if (editLandId) {
      updateUserData((prev) => ({
        ...prev,
        lands: (prev.lands || []).map((l) =>
          l.id === editLandId
            ? {
                ...l,
                title: landTitle.trim(),
                area: landArea.trim() || '-',
                value: Number(landValue),
                parcel: landParcel.trim() || '-',
                imageUrl: landImage
              }
            : l
        )
      }));
      resetLandForm();
      showToast('Arsa kaydı güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      lands: [
        {
          id: `land-${Date.now()}`,
          title: landTitle.trim(),
          area: landArea.trim() || '-',
          value: Number(landValue),
          parcel: landParcel.trim() || '-',
          imageUrl: landImage
        },
        ...(prev.lands || [])
      ]
    }));
    resetLandForm();
    showToast('Arsa eklendi.');
  };

  const resetBizForm = () => {
    setEditBizId(null);
    setBizName('');
    setBizFounded('2024-01-01');
    setBizStaff('');
    setBizValue('');
    setBizImage('');
    setPartners([{ name: '', share: '' }]);
  };

  const handleSaveBusiness = (e) => {
    e.preventDefault();
    if (!bizName.trim()) {
      showToast('Mağaza / firma adını girin.', 'error');
      return;
    }
    const cleanPartners = partners
      .filter((p) => p.name.trim())
      .map((p) => ({ name: p.name.trim(), share: Number(p.share) || 0 }));

    if (editBizId) {
      updateUserData((prev) => ({
        ...prev,
        businesses: (prev.businesses || []).map((b) =>
          b.id === editBizId
            ? {
                ...b,
                name: bizName.trim(),
                foundedDate: bizFounded,
                staffCount: Number(bizStaff) || 0,
                estimatedValue: Number(bizValue) || 0,
                imageUrl: bizImage,
                partners: cleanPartners
              }
            : b
        )
      }));
      resetBizForm();
      showToast('İşletme güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      businesses: [
        {
          id: `biz-${Date.now()}`,
          name: bizName.trim(),
          foundedDate: bizFounded,
          staffCount: Number(bizStaff) || 0,
          estimatedValue: Number(bizValue) || 0,
          imageUrl: bizImage,
          partners: cleanPartners
        },
        ...(prev.businesses || [])
      ]
    }));
    resetBizForm();
    showToast('İşletme eklendi.');
  };

  const resetBizPropForm = () => {
    setEditBizPropId(null);
    setSelectedBizForProp('');
    setBizPropTitle('');
    setBizPropLocation('');
    setBizPropValue('');
    setBizPropImage('');
  };

  const handleSaveBusinessProperty = (e) => {
    e.preventDefault();
    if (!selectedBizForProp || !bizPropTitle.trim() || !bizPropValue) {
      showToast('İşletme, mülk adı ve değerini seçin.', 'error');
      return;
    }

    if (editBizPropId) {
      updateUserData((prev) => ({
        ...prev,
        properties: (prev.properties || []).map((p) =>
          p.id === editBizPropId
            ? {
                ...p,
                businessId: selectedBizForProp,
                title: bizPropTitle.trim(),
                location: bizPropLocation.trim() || 'İşletme Mülkü',
                value: Number(bizPropValue),
                imageUrl: bizPropImage
              }
            : p
        )
      }));
      resetBizPropForm();
      showToast('İşletme mülkü güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      properties: [
        {
          id: `bprop-${Date.now()}`,
          title: bizPropTitle.trim(),
          location: bizPropLocation.trim() || 'İşletme Mülkü',
          value: Number(bizPropValue),
          notes: 'İşletmeye ait ticari mülk',
          imageUrl: bizPropImage,
          businessId: selectedBizForProp
        },
        ...(prev.properties || [])
      ]
    }));
    resetBizPropForm();
    showToast('İşletmeye ait mülk ayrı olarak konumlandırıldı.');
  };

  const personalProperties = (data.properties || []).filter((p) => !p.businessId);
  const businessProperties = (data.properties || []).filter((p) => Boolean(p.businessId));

  const renderImagePicker = (imageValue, setter, label = 'Görsel Ekle / Değiştir') => (
    <div className="flex items-center gap-3 flex-wrap">
      <label
        className={`px-3.5 py-2 rounded-xl border text-xs cursor-pointer flex items-center gap-2 transition ${
          darkMode
            ? 'bg-slate-950 border-slate-800 hover:border-emerald-500/50 text-slate-200'
            : 'bg-slate-50 border-slate-200 hover:border-emerald-500 text-slate-700'
        }`}
      >
        <Camera className="w-4 h-4 text-emerald-400" />
        <span>{imageValue ? 'Görseli Değiştir' : label}</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              handleAssetImageUpload(e.target.files[0], setter);
              e.target.value = '';
            }
          }}
        />
      </label>
      {imageValue && (
        <div className="flex items-center gap-2">
          <img
            src={imageValue}
            alt="Önizleme"
            onClick={() => setPreviewImage(imageValue)}
            className="w-11 h-11 rounded-xl object-cover border border-emerald-500/40 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => setter('')}
            className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 text-xs flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            <span>Kaldır</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'araclar', label: 'Araçlar', icon: Car, count: (data.vehicles || []).length },
          {
            id: 'gayrimenkuller',
            label: 'Gayrimenkuller',
            icon: Building2,
            count: personalProperties.length
          },
          { id: 'arsalar', label: 'Arsalar', icon: Trees, count: (data.lands || []).length },
          {
            id: 'isletmeler',
            label: 'İşletmeler & İşletme Mülkleri',
            icon: Store,
            count: (data.businesses || []).length
          }
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 border transition ${
                active
                  ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                  : darkMode
                  ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] ${
                  active ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {subTab === 'araclar' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveVehicle}
            className={`p-5 rounded-2xl border space-y-4 ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base">
                {editVehId ? 'Araç Kaydını Düzenle' : 'Araç Ekle (Açıklama, Tutar, Tekil Plaka & Görsel)'}
              </h3>
              {editVehId && (
                <button
                  type="button"
                  onClick={resetVehForm}
                  className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>İptal</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Araç Açıklaması (Marka / Model / Yıl)"
                value={vehDesc}
                onChange={(e) => setVehDesc(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
              <input
                type="number"
                placeholder="Tutar / Piyasa Değeri (₺)"
                value={vehAmount}
                onChange={(e) => setVehAmount(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
              <input
                type="text"
                placeholder="Plaka (Örn: 63 ABC 123)"
                value={vehPlate}
                onChange={(e) => setVehPlate(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm uppercase outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap">
              {renderImagePicker(vehImage, setVehImage, 'Araç Görseli Ekle')}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
              >
                {editVehId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editVehId ? 'Değişiklikleri Kaydet' : 'Araç Kaydet'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data.vehicles || []).map((v) => (
              <div
                key={v.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${
                  editVehId === v.id
                    ? 'border-emerald-500 bg-emerald-500/5'
                    : darkMode
                    ? 'bg-slate-900 border-slate-800'
                    : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                {v.imageUrl && (
                  <div
                    onClick={() => setPreviewImage(v.imageUrl)}
                    className="relative h-44 w-full bg-slate-950 cursor-pointer overflow-hidden group"
                  >
                    <img
                      src={v.imageUrl}
                      alt={v.description}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-[11px]">
                      Büyüt
                    </span>
                  </div>
                )}

                <div className="p-5 flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <span className="inline-block px-3 py-1 rounded-lg bg-slate-800 text-white text-xs tracking-wider">
                      {v.plate}
                    </span>
                    <div className="text-base">{v.description}</div>
                    <div className="text-lg text-emerald-400">{formatCurrency(v.amount)}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditVehId(v.id);
                        setVehDesc(v.description);
                        setVehAmount(String(v.amount));
                        setVehPlate(v.plate);
                        setVehImage(v.imageUrl || '');
                      }}
                      className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                      title="Düzenle"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        updateUserData((prev) => ({
                          ...prev,
                          vehicles: prev.vehicles.filter((item) => item.id !== v.id)
                        }));
                        if (editVehId === v.id) resetVehForm();
                        showToast('Araç silindi.', 'warning');
                      }}
                      className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'gayrimenkuller' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveProperty}
            className={`p-5 rounded-2xl border space-y-4 ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base">
                {editPropId ? 'Gayrimenkul Kaydını Düzenle' : 'Şahsi Gayrimenkul Ekle'}
              </h3>
              {editPropId && (
                <button
                  type="button"
                  onClick={resetPropForm}
                  className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>İptal</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Mülk Başlığı (Daire, Villa...)"
                value={propTitle}
                onChange={(e) => setPropTitle(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
              <input
                type="text"
                placeholder="Konum / İlçe"
                value={propLocation}
                onChange={(e) => setPropLocation(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
              <input
                type="number"
                placeholder="Değer (₺)"
                value={propValue}
                onChange={(e) => setPropValue(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
              <input
                type="text"
                placeholder="Notlar"
                value={propNotes}
                onChange={(e) => setPropNotes(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap">
              {renderImagePicker(propImage, setPropImage, 'Mülk Görseli Ekle')}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
              >
                {editPropId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editPropId ? 'Değişiklikleri Kaydet' : 'Gayrimenkul Ekle'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {personalProperties.map((p) => (
              <div
                key={p.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${
                  editPropId === p.id
                    ? 'border-emerald-500 bg-emerald-500/5'
                    : darkMode
                    ? 'bg-slate-900 border-slate-800'
                    : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                {p.imageUrl && (
                  <div
                    onClick={() => setPreviewImage(p.imageUrl)}
                    className="relative h-44 w-full bg-slate-950 cursor-pointer overflow-hidden group"
                  >
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-[11px]">
                      Büyüt
                    </span>
                  </div>
                )}

                <div className="p-5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-xs text-cyan-400">{p.location}</span>
                    <div className="text-base">{p.title}</div>
                    {p.notes && <div className="text-xs opacity-65">{p.notes}</div>}
                    <div className="text-lg pt-1">{formatCurrency(p.value)}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditPropId(p.id);
                        setPropTitle(p.title);
                        setPropLocation(p.location || '');
                        setPropValue(String(p.value));
                        setPropNotes(p.notes || '');
                        setPropImage(p.imageUrl || '');
                      }}
                      className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                      title="Düzenle"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        updateUserData((prev) => ({
                          ...prev,
                          properties: prev.properties.filter((item) => item.id !== p.id)
                        }));
                        if (editPropId === p.id) resetPropForm();
                        showToast('Mülk silindi.', 'warning');
                      }}
                      className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'arsalar' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveLand}
            className={`p-5 rounded-2xl border space-y-4 ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base">{editLandId ? 'Arsa Kaydını Düzenle' : 'Arsa Ekle'}</h3>
              {editLandId && (
                <button
                  type="button"
                  onClick={resetLandForm}
                  className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>İptal</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Arsa Adı / Bölge"
                value={landTitle}
                onChange={(e) => setLandTitle(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
              <input
                type="text"
                placeholder="Metrekare / Dönüm"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
              <input
                type="text"
                placeholder="Ada / Parsel"
                value={landParcel}
                onChange={(e) => setLandParcel(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
              <input
                type="number"
                placeholder="Tahmini Değer (₺)"
                value={landValue}
                onChange={(e) => setLandValue(e.target.value)}
                className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                  darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                }`}
              />
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap">
              {renderImagePicker(landImage, setLandImage, 'Arsa Görseli Ekle')}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
              >
                {editLandId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editLandId ? 'Değişiklikleri Kaydet' : 'Arsa Kaydet'}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data.lands || []).map((l) => (
              <div
                key={l.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${
                  editLandId === l.id
                    ? 'border-emerald-500 bg-emerald-500/5'
                    : darkMode
                    ? 'bg-slate-900 border-slate-800'
                    : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                {l.imageUrl && (
                  <div
                    onClick={() => setPreviewImage(l.imageUrl)}
                    className="relative h-44 w-full bg-slate-950 cursor-pointer overflow-hidden group"
                  >
                    <img
                      src={l.imageUrl}
                      alt={l.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-[11px]">
                      Büyüt
                    </span>
                  </div>
                )}

                <div className="p-5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-xs text-emerald-400">
                      {l.area} • {l.parcel}
                    </span>
                    <div className="text-base">{l.title}</div>
                    <div className="text-lg pt-1">{formatCurrency(l.value)}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditLandId(l.id);
                        setLandTitle(l.title);
                        setLandArea(l.area || '');
                        setLandParcel(l.parcel || '');
                        setLandValue(String(l.value));
                        setLandImage(l.imageUrl || '');
                      }}
                      className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                      title="Düzenle"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        updateUserData((prev) => ({
                          ...prev,
                          lands: prev.lands.filter((item) => item.id !== l.id)
                        }));
                        if (editLandId === l.id) resetLandForm();
                        showToast('Arsa silindi.', 'warning');
                      }}
                      className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'isletmeler' && (
        <div className="space-y-8">
          <form
            onSubmit={handleSaveBusiness}
            className={`p-5 rounded-2xl border space-y-4 ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base">
                {editBizId ? 'İşletme Bilgilerini Düzenle' : 'Mağaza / Firma Ekle'}
              </h3>
              {editBizId && (
                <button
                  type="button"
                  onClick={resetBizForm}
                  className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>İptal</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs mb-1 opacity-75">Mağaza / Firma Adı</label>
                <input
                  type="text"
                  placeholder="Firma Ünvanı"
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs mb-1 opacity-75">Kuruluş Tarihi</label>
                <input
                  type="date"
                  value={bizFounded}
                  onChange={(e) => setBizFounded(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs mb-1 opacity-75">Personel Sayısı</label>
                <input
                  type="number"
                  placeholder="Örn: 12"
                  value={bizStaff}
                  onChange={(e) => setBizStaff(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs mb-1 opacity-75">Firma Değeri (₺)</label>
                <input
                  type="number"
                  placeholder="Örn: 5000000"
                  value={bizValue}
                  onChange={(e) => setBizValue(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs opacity-75">Ortaklar ve Hisse Payları (%)</span>
                <button
                  type="button"
                  onClick={() => setPartners([...partners, { name: '', share: '' }])}
                  className="text-xs text-emerald-400 hover:underline"
                >
                  + Ortak Ekle
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {partners.map((p, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ortak Adı Soyadı"
                      value={p.name}
                      onChange={(e) => {
                        const next = [...partners];
                        next[idx].name = e.target.value;
                        setPartners(next);
                      }}
                      className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                      }`}
                    />
                    <input
                      type="number"
                      placeholder="Hisse %"
                      value={p.share}
                      onChange={(e) => {
                        const next = [...partners];
                        next[idx].share = e.target.value;
                        setPartners(next);
                      }}
                      className={`w-24 px-3 py-2 rounded-xl border text-xs outline-none ${
                        darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
              {renderImagePicker(bizImage, setBizImage, 'İşletme Görseli / Logo Ekle')}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
              >
                {editBizId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editBizId ? 'Değişiklikleri Kaydet' : 'İşletmeyi Kaydet'}</span>
              </button>
            </div>
          </form>

          {(data.businesses || []).length > 0 && (
            <form
              onSubmit={handleSaveBusinessProperty}
              className={`p-5 rounded-2xl border space-y-4 ${
                darkMode
                  ? 'bg-indigo-950/25 border-indigo-500/30'
                  : 'bg-indigo-50/70 border-indigo-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base text-indigo-400">
                    {editBizPropId ? 'İşletme Mülkünü Düzenle' : 'İşletmeye Ait Mülk Ekle'}
                  </h3>
                  <p className="text-xs opacity-75">
                    Bu mülkler şahsi gayrimenkullerden ayrı olarak işletme bünyesinde konumlandırılır.
                  </p>
                </div>
                {editBizPropId && (
                  <button
                    type="button"
                    onClick={resetBizPropForm}
                    className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>İptal</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select
                  value={selectedBizForProp}
                  onChange={(e) => setSelectedBizForProp(e.target.value)}
                  className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="">İşletme Seçin...</option>
                  {(data.businesses || []).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="İşletme Mülkü Adı (Depo, Şube...)"
                  value={bizPropTitle}
                  onChange={(e) => setBizPropTitle(e.target.value)}
                  className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                />
                <input
                  type="text"
                  placeholder="Konum"
                  value={bizPropLocation}
                  onChange={(e) => setBizPropLocation(e.target.value)}
                  className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                />
                <input
                  type="number"
                  placeholder="Değer (₺)"
                  value={bizPropValue}
                  onChange={(e) => setBizPropValue(e.target.value)}
                  className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="flex items-center justify-between gap-3 flex-wrap">
                {renderImagePicker(bizPropImage, setBizPropImage, 'İşletme Mülkü Görseli Ekle')}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm flex items-center gap-2"
                >
                  {editBizPropId ? <Check className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                  <span>{editBizPropId ? 'Değişiklikleri Kaydet' : 'İşletme Mülkü Olarak Ekle'}</span>
                </button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {(data.businesses || []).map((biz) => {
              const ownedProps = businessProperties.filter((p) => p.businessId === biz.id);
              return (
                <div
                  key={biz.id}
                  className={`p-5 rounded-2xl border space-y-4 ${
                    editBizId === biz.id
                      ? 'border-emerald-500 bg-emerald-500/5'
                      : darkMode
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {biz.imageUrl && (
                        <img
                          src={biz.imageUrl}
                          alt={biz.name}
                          onClick={() => setPreviewImage(biz.imageUrl)}
                          className="w-20 h-20 rounded-2xl object-cover border border-slate-700/60 cursor-pointer shrink-0"
                        />
                      )}
                      <div>
                        <div className="text-lg">{biz.name}</div>
                        <div className="text-xs opacity-70 mt-0.5">
                          Kuruluş: {formatDateTR(biz.foundedDate)} • Personel: {biz.staffCount} Kişi •
                          Değer: {formatCurrency(biz.estimatedValue)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditBizId(biz.id);
                          setBizName(biz.name);
                          setBizFounded(biz.foundedDate || '2024-01-01');
                          setBizStaff(String(biz.staffCount || ''));
                          setBizValue(String(biz.estimatedValue || ''));
                          setBizImage(biz.imageUrl || '');
                          setPartners(
                            biz.partners && biz.partners.length > 0
                              ? biz.partners.map((p) => ({
                                  name: p.name,
                                  share: String(p.share)
                                }))
                              : [{ name: '', share: '' }]
                          );
                        }}
                        className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                        title="Düzenle"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          updateUserData((prev) => ({
                            ...prev,
                            businesses: prev.businesses.filter((b) => b.id !== biz.id)
                          }));
                          if (editBizId === biz.id) resetBizForm();
                          showToast('İşletme silindi.', 'warning');
                        }}
                        className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(biz.partners || []).map((pt, i) => (
                      <span
                        key={i}
                        className={`px-3 py-1 rounded-xl text-xs border ${
                          darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        {pt.name}: <span className="text-emerald-400">%{pt.share}</span>
                      </span>
                    ))}
                  </div>

                  <div
                    className={`p-4 rounded-xl border space-y-2.5 ${
                      darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="text-xs text-indigo-400">
                      İşletmeye Ait Mülkler ({ownedProps.length})
                    </div>
                    {ownedProps.length === 0 ? (
                      <div className="text-xs opacity-60">Bu işletmeye bağlı mülk eklenmemiş.</div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {ownedProps.map((op) => (
                          <div
                            key={op.id}
                            className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                              editBizPropId === op.id
                                ? 'border-indigo-500 bg-indigo-500/10'
                                : darkMode
                                ? 'bg-slate-900 border-slate-800'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {op.imageUrl && (
                                <img
                                  src={op.imageUrl}
                                  alt={op.title}
                                  onClick={() => setPreviewImage(op.imageUrl)}
                                  className="w-12 h-12 rounded-xl object-cover border border-slate-700/60 cursor-pointer shrink-0"
                                />
                              )}
                              <div className="truncate">
                                <div className="text-xs truncate">{op.title}</div>
                                <div className="text-[11px] opacity-65">
                                  {op.location} • {formatCurrency(op.value)}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => {
                                  setEditBizPropId(op.id);
                                  setSelectedBizForProp(op.businessId);
                                  setBizPropTitle(op.title);
                                  setBizPropLocation(op.location || '');
                                  setBizPropValue(String(op.value));
                                  setBizPropImage(op.imageUrl || '');
                                }}
                                className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800"
                                title="Düzenle"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  updateUserData((prev) => ({
                                    ...prev,
                                    properties: prev.properties.filter((item) => item.id !== op.id)
                                  }));
                                  if (editBizPropId === op.id) resetBizPropForm();
                                }}
                                className="text-rose-500 p-1.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full rounded-2xl overflow-hidden border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-3 right-3 p-2 rounded-xl bg-slate-950/80 text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewImage}
              alt="Varlık Görseli"
              className="w-full max-h-[80vh] object-contain bg-slate-950"
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. VISITED CITIES TAB
// ============================================================================
function VisitedCitiesTab({ data, updateUserData, darkMode, showToast }) {
  const [selectedCountry, setSelectedCountry] = useState('Türkiye');
  const [selectedCity, setSelectedCity] = useState('Şanlıurfa');
  const [visitDate, setVisitDate] = useState('2026-12-12');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [viewMode, setViewMode] = useState('map');
  const [mapRegion, setMapRegion] = useState('world');
  const [activePin, setActivePin] = useState(null);

  const countries = useMemo(() => [...new Set(WORLD_CITIES.map((c) => c.country))], []);
  const citiesInCountry = useMemo(
    () => WORLD_CITIES.filter((c) => c.country === selectedCountry),
    [selectedCountry]
  );

  const resetForm = () => {
    setEditingId(null);
    setSelectedCountry('Türkiye');
    setSelectedCity('Şanlıurfa');
    setVisitDate('2026-12-12');
    setNotes('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cityObj =
      WORLD_CITIES.find((c) => c.country === selectedCountry && c.city === selectedCity) ||
      WORLD_CITIES[0];

    const duplicate = (data.visitedCities || []).some(
      (vc) =>
        vc.country.toLowerCase() === cityObj.country.toLowerCase() &&
        vc.city.toLowerCase() === cityObj.city.toLowerCase() &&
        vc.id !== editingId
    );
    if (duplicate) {
      showToast(`${cityObj.city} zaten gezilen şehirler listenizde kayıtlı!`, 'error');
      return;
    }

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        visitedCities: (prev.visitedCities || []).map((vc) =>
          vc.id === editingId
            ? {
                ...vc,
                country: cityObj.country,
                city: cityObj.city,
                lat: cityObj.lat,
                lng: cityObj.lng,
                date: visitDate,
                notes: notes.trim()
              }
            : vc
        )
      }));
      resetForm();
      showToast('Şehir kaydı güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      visitedCities: [
        {
          id: `city-${Date.now()}`,
          country: cityObj.country,
          city: cityObj.city,
          lat: cityObj.lat,
          lng: cityObj.lng,
          date: visitDate,
          notes: notes.trim()
        },
        ...(prev.visitedCities || [])
      ]
    }));
    resetForm();
    showToast(`${cityObj.city} haritaya ve listenize eklendi.`);
  };

  const projectCoord = (lat, lng) => {
    if (mapRegion === 'turkey') {
      const x = ((lng - 25.5) / (45.2 - 25.5)) * 800;
      const y = ((42.5 - lat) / (42.5 - 35.5)) * 400;
      return { x: Math.max(20, Math.min(780, x)), y: Math.max(20, Math.min(380, y)) };
    }
    if (mapRegion === 'europe') {
      const x = ((lng - -12) / (55 - -12)) * 800;
      const y = ((62 - lat) / (62 - 24)) * 400;
      return { x: Math.max(20, Math.min(780, x)), y: Math.max(20, Math.min(380, y)) };
    }
    const x = ((lng + 180) / 360) * 800;
    const y = ((90 - lat) / 180) * 400;
    return { x, y };
  };

  const visited = data.visitedCities || [];

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Gezilen Şehir Kaydını Düzenle' : 'Gezdiğim Şehir Ekle (Tekil Kontrol)'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={selectedCountry}
            onChange={(e) => {
              const nextCountry = e.target.value;
              setSelectedCountry(nextCountry);
              const first = WORLD_CITIES.find((c) => c.country === nextCountry);
              if (first) setSelectedCity(first.city);
            }}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            {countries.map((cnt) => (
              <option key={cnt} value={cnt}>
                {cnt}
              </option>
            ))}
          </select>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            {citiesInCountry.map((ct) => (
              <option key={ct.city} value={ct.city}>
                {ct.city}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="text"
            placeholder="Gezi Notu (İsteğe bağlı)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'Şehri Haritaya Ekle'}</span>
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('map')}
            className={`px-4 py-2 rounded-xl text-xs flex items-center gap-2 border ${
              viewMode === 'map'
                ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>İnteraktif Dünya Haritası</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 rounded-xl text-xs flex items-center gap-2 border ${
              viewMode === 'list'
                ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <List className="w-4 h-4" />
            <span>Şehir Listesi ({visited.length})</span>
          </button>
        </div>

        {viewMode === 'map' && (
          <div className="flex gap-2">
            {[
              { id: 'world', label: 'Dünya' },
              { id: 'europe', label: 'Avrupa & Orta Doğu' },
              { id: 'turkey', label: 'Türkiye Odaklı' }
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setMapRegion(r.id)}
                className={`px-3 py-1.5 rounded-xl text-xs border ${
                  mapRegion === r.id
                    ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                    : darkMode
                    ? 'bg-slate-900 border-slate-800 opacity-75'
                    : 'bg-white border-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {viewMode === 'map' && (
        <div className="rounded-3xl border border-slate-800 bg-slate-950 p-4 space-y-3 overflow-hidden">
          <div className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border border-slate-800/80">
            <svg viewBox="0 0 800 400" className="w-full h-full">
              <defs>
                <radialGradient id="oceanGlow" cx="50%" cy="50%" r="70%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#020617" />
                </radialGradient>
              </defs>
              <rect width="800" height="400" fill="url(#oceanGlow)" />

              {[100, 200, 300, 400, 500, 600, 700].map((gx) => (
                <line
                  key={gx}
                  x1={gx}
                  y1={0}
                  x2={gx}
                  y2={400}
                  stroke="#1e293b"
                  strokeWidth="0.7"
                  strokeDasharray="3 4"
                />
              ))}
              {[80, 160, 240, 320].map((gy) => (
                <line
                  key={gy}
                  x1={0}
                  y1={gy}
                  x2={800}
                  y2={gy}
                  stroke="#1e293b"
                  strokeWidth="0.7"
                  strokeDasharray="3 4"
                />
              ))}

              {mapRegion === 'world' && (
                <g fill="#1e293b" stroke="#334155" strokeWidth="1">
                  <path d="M90,65 L210,55 L245,115 L205,165 L155,175 L115,130 Z" />
                  <path d="M225,210 L285,225 L300,300 L260,365 L235,335 L215,260 Z" />
                  <path d="M375,65 L465,60 L485,115 L430,130 L380,120 Z" />
                  <path d="M385,145 L475,145 L505,220 L465,315 L425,310 L395,225 Z" />
                  <path d="M475,65 L685,65 L715,155 L645,205 L540,185 L485,135 Z" />
                  <path d="M635,265 L720,265 L730,325 L650,335 Z" />
                </g>
              )}

              {visited.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  points={visited
                    .map((v) => {
                      const pt = projectCoord(v.lat, v.lng);
                      return `${pt.x},${pt.y}`;
                    })
                    .join(' ')}
                />
              )}

              {visited.map((v) => {
                const pt = projectCoord(v.lat, v.lng);
                const isSelected = activePin?.id === v.id;
                return (
                  <g key={v.id} onClick={() => setActivePin(v)} className="cursor-pointer">
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 13 : 9}
                      fill="#10b981"
                      fillOpacity="0.22"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 5.5 : 4}
                      fill={isSelected ? '#fbbf24' : '#10b981'}
                      stroke="#020617"
                      strokeWidth="1.5"
                    />
                    <text
                      x={pt.x + 8}
                      y={pt.y + 3}
                      fill="#e2e8f0"
                      fontSize="10"
                      fontFamily="Poppins, sans-serif"
                    >
                      {v.city}
                    </text>
                  </g>
                );
              })}
            </svg>

            {activePin && (
              <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-80 p-3.5 rounded-2xl bg-slate-900/95 border border-emerald-500/40 text-white backdrop-blur-md">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-emerald-400">{activePin.country}</div>
                    <div className="text-sm">{activePin.city}</div>
                    <div className="text-[11px] opacity-75 mt-0.5">
                      Ziyaret Tarihi: {formatDateTR(activePin.date)}
                    </div>
                    {activePin.notes && (
                      <div className="text-[11px] opacity-70 mt-1">{activePin.notes}</div>
                    )}
                  </div>
                  <button
                    onClick={() => setActivePin(null)}
                    className="p-1 rounded-lg hover:bg-slate-800"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visited.map((vc) => (
          <div
            key={vc.id}
            className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
              editingId === vc.id
                ? 'border-emerald-500 bg-emerald-500/5'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="space-y-1">
              <div className="text-xs text-emerald-400">{vc.country}</div>
              <div className="text-base">{vc.city}</div>
              <div className="text-xs opacity-65">Tarih: {formatDateTR(vc.date)}</div>
              {vc.notes && <div className="text-xs opacity-70">{vc.notes}</div>}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setEditingId(vc.id);
                  setSelectedCountry(vc.country);
                  setSelectedCity(vc.city);
                  setVisitDate(vc.date || '2026-12-12');
                  setNotes(vc.notes || '');
                }}
                className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                title="Düzenle"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  updateUserData((prev) => ({
                    ...prev,
                    visitedCities: prev.visitedCities.filter((item) => item.id !== vc.id)
                  }));
                  if (editingId === vc.id) resetForm();
                  showToast('Şehir kaydı silindi.', 'warning');
                }}
                className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 8. CHRONOLOGICAL CALENDAR TAB
// ============================================================================
function ChronologicalCalendarTab({ data, updateUserData, darkMode, showToast }) {
  const [date, setDate] = useState('2026-12-12');
  const [category, setCategory] = useState('Kişisel Not');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setDate('2026-12-12');
    setCategory('Kişisel Not');
    setTitle('');
    setNote('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !date) {
      showToast('Tarih ve olay başlığı zorunludur.', 'error');
      return;
    }

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        calendarEvents: (prev.calendarEvents || []).map((ev) =>
          ev.id === editingId
            ? { ...ev, date, category, title: title.trim(), note: note.trim() }
            : ev
        )
      }));
      resetForm();
      showToast('Takvim kaydı güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      calendarEvents: [
        {
          id: `cal-${Date.now()}`,
          date,
          category,
          title: title.trim(),
          note: note.trim()
        },
        ...(prev.calendarEvents || [])
      ]
    }));
    resetForm();
    showToast('Takvim notu eklendi.');
  };

  const sortedEvents = useMemo(
    () =>
      [...(data.calendarEvents || [])].sort((a, b) =>
        (b.date || '').localeCompare(a.date || '')
      ),
    [data.calendarEvents]
  );

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Takvim Olayını Düzenle' : 'Kronolojik Takvime Olay / Not Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Kişisel Not">Kişisel Not</option>
            <option value="Önemli Dönüm Noktası">Önemli Dönüm Noktası</option>
            <option value="İş & Toplantı">İş & Toplantı</option>
            <option value="Resmi İşlem">Resmi İşlem</option>
          </select>
          <input
            type="text"
            placeholder="Olay Başlığı"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="text"
            placeholder="Detaylı Not"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'Takvime Ekle'}</span>
        </button>
      </form>

      <div className="space-y-3 border-l-2 border-emerald-500/40 pl-5 ml-2">
        {sortedEvents.map((ev) => (
          <div
            key={ev.id}
            className={`p-4 rounded-2xl border relative flex items-start justify-between gap-3 ${
              editingId === ev.id
                ? 'border-emerald-500 bg-emerald-500/5'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-emerald-400 absolute -left-[27px] top-5 ring-4 ring-slate-950" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-emerald-400">{formatDateTR(ev.date)}</span>
                <span className="px-2 py-0.5 rounded-md text-[11px] bg-slate-800 text-slate-300">
                  {ev.category}
                </span>
              </div>
              <div className="text-base">{ev.title}</div>
              {ev.note && <div className="text-xs opacity-70">{ev.note}</div>}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setEditingId(ev.id);
                  setDate(ev.date);
                  setCategory(ev.category);
                  setTitle(ev.title);
                  setNote(ev.note || '');
                }}
                className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  updateUserData((prev) => ({
                    ...prev,
                    calendarEvents: prev.calendarEvents.filter((item) => item.id !== ev.id)
                  }));
                  if (editingId === ev.id) resetForm();
                  showToast('Takvim kaydı silindi.', 'warning');
                }}
                className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 9. LEGAL CASES TAB
// ============================================================================
function LegalCasesTab({ data, updateUserData, darkMode, showToast }) {
  const [caseNo, setCaseNo] = useState('');
  const [court, setCourt] = useState('');
  const [offense, setOffense] = useState('');
  const [status, setStatus] = useState('Açık');
  const [sentence, setSentence] = useState('');
  const [prison, setPrison] = useState('');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setCaseNo('');
    setCourt('');
    setOffense('');
    setStatus('Açık');
    setSentence('');
    setPrison('');
    setNotes('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!caseNo.trim() || !offense.trim()) {
      showToast('Esas/Dosya numarası ve suç/konu bilgisi zorunludur.', 'error');
      return;
    }

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        legalCases: (prev.legalCases || []).map((c) =>
          c.id === editingId
            ? {
                ...c,
                caseNo: caseNo.trim(),
                court: court.trim() || 'Belirtilmedi',
                offense: offense.trim(),
                status,
                sentence: sentence.trim(),
                prison: prison.trim(),
                notes: notes.trim()
              }
            : c
        )
      }));
      resetForm();
      showToast('Dava dosyası güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      legalCases: [
        {
          id: `case-${Date.now()}`,
          caseNo: caseNo.trim(),
          court: court.trim() || 'Belirtilmedi',
          offense: offense.trim(),
          status,
          sentence: sentence.trim(),
          prison: prison.trim(),
          notes: notes.trim()
        },
        ...(prev.legalCases || [])
      ]
    }));
    resetForm();
    showToast('Dava dosyası kaydedildi.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Dava Dosyasını Düzenle' : 'Yeni Dava Dosyası Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Dosya / Esas No (Örn: 2025/142 E.)"
            value={caseNo}
            onChange={(e) => setCaseNo(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="text"
            placeholder="Mahkeme Adı"
            value={court}
            onChange={(e) => setCourt(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="text"
            placeholder="Suç / Dava Konusu"
            value={offense}
            onChange={(e) => setOffense(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Açık">Dosya Durumu: Açık</option>
            <option value="Kapalı">Dosya Durumu: Kapalı</option>
            <option value="İstinaf / Yargıtay">İstinaf / Yargıtay</option>
          </select>
          <input
            type="text"
            placeholder="Hapis Cezası / Karar Süresi"
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="text"
            placeholder="Yatılan Hapishane / Cezaevi"
            value={prison}
            onChange={(e) => setPrison(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="text"
            placeholder="Ek Karar / Avukat Notu"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`sm:col-span-2 px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'Dosyayı Kaydet'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(data.legalCases || []).map((c) => (
          <div
            key={c.id}
            className={`p-5 rounded-2xl border space-y-2.5 ${
              editingId === c.id
                ? 'border-emerald-500 bg-emerald-500/5'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-cyan-400">{c.caseNo}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-xs ${
                      c.status === 'Açık'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-emerald-500/15 text-emerald-400'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <div className="text-base mt-1">{c.offense}</div>
                <div className="text-xs opacity-70">{c.court}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setEditingId(c.id);
                    setCaseNo(c.caseNo);
                    setCourt(c.court || '');
                    setOffense(c.offense);
                    setStatus(c.status || 'Açık');
                    setSentence(c.sentence || '');
                    setPrison(c.prison || '');
                    setNotes(c.notes || '');
                  }}
                  className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    updateUserData((prev) => ({
                      ...prev,
                      legalCases: prev.legalCases.filter((item) => item.id !== c.id)
                    }));
                    if (editingId === c.id) resetForm();
                    showToast('Dava dosyası silindi.', 'warning');
                  }}
                  className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800/60">
                <div className="opacity-60">Hapis Cezası / Karar</div>
                <div className="mt-0.5">{c.sentence || 'Belirtilmedi'}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800/60">
                <div className="opacity-60">Yatılan Hapishane</div>
                <div className="mt-0.5">{c.prison || 'Yok'}</div>
              </div>
            </div>
            {c.notes && <div className="text-xs opacity-70">{c.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 10. RELATIONSHIPS TAB
// ============================================================================
function RelationshipsTab({ data, updateUserData, darkMode, showToast }) {
  const [fullName, setFullName] = useState('');
  const [relationType, setRelationType] = useState('Sevgili');
  const [status, setStatus] = useState('Devam Ediyor');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setRelationType('Sevgili');
    setStatus('Devam Ediyor');
    setStartDate('2026-01-01');
    setEndDate('');
    setNotes('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Ad soyad bilgisi zorunludur.', 'error');
      return;
    }

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        relationships: (prev.relationships || []).map((r) =>
          r.id === editingId
            ? {
                ...r,
                fullName: fullName.trim(),
                relationType,
                status,
                startDate,
                endDate: status === 'Devam Ediyor' ? '' : endDate,
                notes: notes.trim()
              }
            : r
        )
      }));
      resetForm();
      showToast('İlişki kaydı güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      relationships: [
        {
          id: `rel-${Date.now()}`,
          fullName: fullName.trim(),
          relationType,
          status,
          startDate,
          endDate: status === 'Devam Ediyor' ? '' : endDate,
          notes: notes.trim()
        },
        ...(prev.relationships || [])
      ]
    }));
    resetForm();
    showToast('İlişki kaydı eklendi.');
  };

  const calcDays = (start, end) => {
    try {
      const s = new Date(start);
      const e = end ? new Date(end) : new Date('2026-12-12');
      const diff = Math.max(0, Math.floor((e - s) / (1000 * 60 * 60 * 24)));
      return `${diff} gün`;
    } catch {
      return '-';
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'İlişki Kaydını Düzenle' : 'Yeni İlişki Kaydı Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            placeholder="Adı Soyadı"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <select
            value={relationType}
            onChange={(e) => setRelationType(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Sevgili">Sevgili</option>
            <option value="Nişanlı">Nişanlı</option>
            <option value="Evli">Evli</option>
            <option value="Eski İlişki">Eski İlişki</option>
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Devam Ediyor">Devam Ediyor</option>
            <option value="Bitti">Bitti / Ayrıldı</option>
          </select>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="date"
            disabled={status === 'Devam Ediyor'}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none disabled:opacity-40 ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="text"
            placeholder="Notlar / Özel Günler"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'İlişki Kaydet'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(data.relationships || []).map((r) => (
          <div
            key={r.id}
            className={`p-5 rounded-2xl border flex items-start justify-between gap-3 ${
              editingId === r.id
                ? 'border-emerald-500 bg-emerald-500/5'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg text-xs bg-rose-500/15 text-rose-400">
                  {r.relationType}
                </span>
                <span className="text-xs opacity-65">{r.status}</span>
              </div>
              <div className="text-base">{r.fullName}</div>
              <div className="text-xs opacity-70">
                Başlangıç: {formatDateTR(r.startDate)}
                {r.endDate ? ` • Bitiş: ${formatDateTR(r.endDate)}` : ''} • Süre:{' '}
                {calcDays(r.startDate, r.endDate)}
              </div>
              {r.notes && <div className="text-xs opacity-65">{r.notes}</div>}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setEditingId(r.id);
                  setFullName(r.fullName);
                  setRelationType(r.relationType || 'Sevgili');
                  setStatus(r.status || 'Devam Ediyor');
                  setStartDate(r.startDate || '2026-01-01');
                  setEndDate(r.endDate || '');
                  setNotes(r.notes || '');
                }}
                className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  updateUserData((prev) => ({
                    ...prev,
                    relationships: prev.relationships.filter((item) => item.id !== r.id)
                  }));
                  if (editingId === r.id) resetForm();
                  showToast('İlişki kaydı silindi.', 'warning');
                }}
                className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 11. BOOKS & WATCHED TAB
// ============================================================================
function BooksMediaTab({ data, updateUserData, darkMode, showToast }) {
  const [mediaType, setMediaType] = useState('Kitap');
  const [title, setTitle] = useState('');
  const [creator, setCreator] = useState('');
  const [status, setStatus] = useState('Devam Ediyor');
  const [date, setDate] = useState('2026-12-12');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setMediaType('Kitap');
    setTitle('');
    setCreator('');
    setStatus('Devam Ediyor');
    setDate('2026-12-12');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Kitap, film veya dizi adını girin.', 'error');
      return;
    }

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        booksAndMedia: (prev.booksAndMedia || []).map((bm) =>
          bm.id === editingId
            ? { ...bm, mediaType, title: title.trim(), creator: creator.trim(), status, date }
            : bm
        )
      }));
      resetForm();
      showToast('Kayıt güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      booksAndMedia: [
        {
          id: `bm-${Date.now()}`,
          mediaType,
          title: title.trim(),
          creator: creator.trim(),
          status,
          date
        },
        ...(prev.booksAndMedia || [])
      ]
    }));
    resetForm();
    showToast('Listeye eklendi.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Kitap / İzleme Kaydını Düzenle' : 'Kitap, Film veya Dizi Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={mediaType}
            onChange={(e) => setMediaType(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Kitap">Kitap</option>
            <option value="Film">Film</option>
            <option value="Dizi">Dizi</option>
          </select>
          <input
            type="text"
            placeholder="Eser Adı"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <input
            type="text"
            placeholder="Yazar / Yönetmen"
            value={creator}
            onChange={(e) => setCreator(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="İzlendi / Okundu">İzlendi / Okundu</option>
            <option value="İzlenecek / Okunacak">İzlenecek / Okunacak</option>
            <option value="Devam Ediyor">Devam Ediyor</option>
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'Listeye Ekle'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data.booksAndMedia || []).map((bm) => (
          <div
            key={bm.id}
            className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
              editingId === bm.id
                ? 'border-emerald-500 bg-emerald-500/5'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-xs bg-indigo-500/15 text-indigo-400">
                  {bm.mediaType}
                </span>
                <span className="text-xs text-emerald-400">{bm.status}</span>
              </div>
              <div className="text-base">{bm.title}</div>
              <div className="text-xs opacity-65">
                {bm.creator ? `${bm.creator} • ` : ''}Tarih: {formatDateTR(bm.date)}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setEditingId(bm.id);
                  setMediaType(bm.mediaType);
                  setTitle(bm.title);
                  setCreator(bm.creator || '');
                  setStatus(bm.status);
                  setDate(bm.date || '2026-12-12');
                }}
                className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  updateUserData((prev) => ({
                    ...prev,
                    booksAndMedia: prev.booksAndMedia.filter((item) => item.id !== bm.id)
                  }));
                  if (editingId === bm.id) resetForm();
                  showToast('Kayıt silindi.', 'warning');
                }}
                className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 12. IDENTITY & LICENSES TAB
// ============================================================================
const LICENSE_CLASSES = ['M', 'A1', 'A2', 'A', 'B1', 'B', 'BE', 'C1', 'C', 'CE', 'D1', 'D', 'F', 'G'];

function DocumentsTab({ data, updateUserData, darkMode, showToast }) {
  const [docType, setDocType] = useState('Ehliyet');
  const [title, setTitle] = useState('');
  const [docNo, setDocNo] = useState('');
  const [expiryDate, setExpiryDate] = useState('2030-01-01');
  const [selectedClasses, setSelectedClasses] = useState(['B']);
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setDocType('Ehliyet');
    setTitle('');
    setDocNo('');
    setExpiryDate('2030-01-01');
    setSelectedClasses(['B']);
    setNotes('');
  };

  const toggleClass = (cls) => {
    setSelectedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Belge açıklaması / adı zorunludur.', 'error');
      return;
    }

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        documents: (prev.documents || []).map((d) =>
          d.id === editingId
            ? {
                ...d,
                docType,
                title: title.trim(),
                docNo: docNo.trim(),
                expiryDate,
                classes: docType === 'Ehliyet' ? selectedClasses : [],
                notes: notes.trim()
              }
            : d
        )
      }));
      resetForm();
      showToast('Belge kaydı güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      documents: [
        {
          id: `doc-${Date.now()}`,
          docType,
          title: title.trim(),
          docNo: docNo.trim(),
          expiryDate,
          classes: docType === 'Ehliyet' ? selectedClasses : [],
          notes: notes.trim()
        },
        ...(prev.documents || [])
      ]
    }));
    resetForm();
    showToast('Belge kaydedildi.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Kimlik / Ruhsat Kaydını Düzenle' : 'Yeni Kimlik, Ehliyet veya Ruhsat Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Ehliyet">Ehliyet (Sürücü Belgesi)</option>
            <option value="Kimlik Kartı">T.C. Kimlik Kartı</option>
            <option value="Pasaport">Pasaport</option>
            <option value="Vergi Levhası">Vergi Levhası</option>
            <option value="Silah Ruhsatı">Silah Ruhsatı</option>
            <option value="Oturum Kartı">Oturum / İkamet Kartı</option>
            <option value="Araç Ruhsatı">Araç Ruhsatı</option>
          </select>

          <input
            type="text"
            placeholder="Belge Başlığı / Sahibi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="text"
            placeholder="Belge / Seri / Vergi No"
            value={docNo}
            onChange={(e) => setDocNo(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="text"
            placeholder="Ek Açıklama"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>

        {docType === 'Ehliyet' && (
          <div className="space-y-2">
            <div className="text-xs opacity-75">Sürücü Belgesi Sınıfları</div>
            <div className="flex flex-wrap gap-1.5">
              {LICENSE_CLASSES.map((cls) => {
                const active = selectedClasses.includes(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => toggleClass(cls)}
                    className={`px-3 py-1 rounded-lg text-xs border transition ${
                      active
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                        : darkMode
                        ? 'bg-slate-950 border-slate-800 text-slate-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
        >
          {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? 'Değişiklikleri Kaydet' : 'Belgeyi Kaydet'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data.documents || []).map((d) => (
          <div
            key={d.id}
            className={`p-5 rounded-2xl border space-y-2 ${
              editingId === d.id
                ? 'border-emerald-500 bg-emerald-500/5'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-lg text-xs bg-amber-500/15 text-amber-400">
                  {d.docType}
                </span>
                <div className="text-base mt-1.5">{d.title}</div>
                {d.docNo && <div className="text-xs opacity-70">No: {d.docNo}</div>}
                <div className="text-xs text-cyan-400 mt-1">
                  Son Geçerlilik: {formatDateTR(d.expiryDate)}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setEditingId(d.id);
                    setDocType(d.docType);
                    setTitle(d.title);
                    setDocNo(d.docNo || '');
                    setExpiryDate(d.expiryDate || '2030-01-01');
                    setSelectedClasses(d.classes || ['B']);
                    setNotes(d.notes || '');
                  }}
                  className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    updateUserData((prev) => ({
                      ...prev,
                      documents: prev.documents.filter((item) => item.id !== d.id)
                    }));
                    if (editingId === d.id) resetForm();
                    showToast('Belge silindi.', 'warning');
                  }}
                  className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {d.classes && d.classes.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {d.classes.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 rounded-md text-[11px] bg-emerald-500/15 text-emerald-400"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
            {d.notes && <div className="text-xs opacity-65">{d.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 13. SOCIAL MEDIA STUDIO TAB
// ============================================================================
function SocialMediaTab({ data, updateUserData, darkMode, showToast }) {
  const [platform, setPlatform] = useState('Instagram');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [followers, setFollowers] = useState('');
  const [following, setFollowing] = useState('');
  const [verified, setVerified] = useState(true);
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setPlatform('Instagram');
    setDisplayName('');
    setUsername('');
    setFollowers('');
    setFollowing('');
    setVerified(true);
    setBio('');
    setAvatarUrl('');
  };

  const handleAvatarUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 240;
        canvas.height = 240;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 240, 240);
        setAvatarUrl(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!displayName.trim() || !username.trim()) {
      showToast('Hesap adı ve kullanıcı adı zorunludur.', 'error');
      return;
    }

    if (editingId) {
      updateUserData((prev) => ({
        ...prev,
        socialAccounts: (prev.socialAccounts || []).map((sa) =>
          sa.id === editingId
            ? {
                ...sa,
                platform,
                displayName: displayName.trim(),
                username: username.trim().replace(/^@/, ''),
                followers: Number(followers) || 0,
                following: Number(following) || 0,
                verified,
                bio: bio.trim(),
                avatarUrl
              }
            : sa
        )
      }));
      resetForm();
      showToast('Sosyal medya profili güncellendi.');
      return;
    }

    updateUserData((prev) => ({
      ...prev,
      socialAccounts: [
        {
          id: `sa-${Date.now()}`,
          platform,
          displayName: displayName.trim(),
          username: username.trim().replace(/^@/, ''),
          followers: Number(followers) || 0,
          following: Number(following) || 0,
          verified,
          bio: bio.trim(),
          avatarUrl
        },
        ...(prev.socialAccounts || [])
      ]
    }));
    resetForm();
    showToast('Yeni sosyal medya hesabı oluşturuldu.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className={`p-5 rounded-2xl border space-y-4 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base">
            {editingId ? 'Sosyal Medya Hesabını Düzenle' : 'Yeni Sosyal Medya Hesabı Ekle'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs opacity-70 hover:opacity-100 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>İptal</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <option value="Instagram">Instagram</option>
            <option value="YouTube">YouTube</option>
            <option value="Twitch">Twitch</option>
            <option value="Facebook">Facebook</option>
            <option value="X (Twitter)">X (Twitter)</option>
            <option value="TikTok">TikTok</option>
            <option value="LinkedIn">LinkedIn</option>
          </select>

          <input
            type="text"
            placeholder="Profil / Kanal Adı"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="text"
            placeholder="Kullanıcı Adı (@...)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="number"
            placeholder="Takipçi / Abone Sayısı"
            value={followers}
            onChange={(e) => setFollowers(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="number"
            placeholder="Takip Edilen Sayısı"
            value={following}
            onChange={(e) => setFollowing(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />

          <input
            type="text"
            placeholder="Biyografi / Açıklama"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200'
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <label
              className={`px-3.5 py-2 rounded-xl border text-xs cursor-pointer flex items-center gap-2 ${
                darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <Camera className="w-4 h-4 text-emerald-400" />
              <span>{avatarUrl ? 'Profil Fotoğrafını Değiştir' : 'Profil Fotoğrafı Ekle'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleAvatarUpload(e.target.files[0])}
              />
            </label>

            {avatarUrl && (
              <img
                src={avatarUrl}
                alt="Avatar"
                className="w-10 h-10 rounded-full object-cover border border-emerald-500/50"
              />
            )}

            <button
              type="button"
              onClick={() => setVerified(!verified)}
              className={`px-3.5 py-2 rounded-xl text-xs border flex items-center gap-1.5 ${
                verified
                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-400'
                  : 'border-slate-700 opacity-70'
              }`}
            >
              <BadgeCheck className="w-4 h-4" />
              <span>{verified ? 'Mavi Tik Aktif' : 'Mavi Tik Kapalı'}</span>
            </button>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm flex items-center gap-2"
          >
            {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingId ? 'Değişiklikleri Kaydet' : 'Hesabı Ekle'}</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data.socialAccounts || []).map((sa) => (
          <div
            key={sa.id}
            className={`p-5 rounded-2xl border space-y-4 ${
              editingId === sa.id
                ? 'border-emerald-500 bg-emerald-500/5'
                : darkMode
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {sa.avatarUrl ? (
                  <img
                    src={sa.avatarUrl}
                    alt={sa.displayName}
                    className="w-14 h-14 rounded-full object-cover border border-slate-700"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-base text-emerald-400">
                    {sa.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                    {sa.platform}
                  </span>
                  <div className="text-base mt-1 flex items-center gap-1.5">
                    <span>{sa.displayName}</span>
                    {sa.verified && <BadgeCheck className="w-4 h-4 text-sky-400 shrink-0" />}
                  </div>
                  <div className="text-xs opacity-65">@{sa.username}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setEditingId(sa.id);
                    setPlatform(sa.platform);
                    setDisplayName(sa.displayName);
                    setUsername(sa.username);
                    setFollowers(String(sa.followers || 0));
                    setFollowing(String(sa.following || 0));
                    setVerified(Boolean(sa.verified));
                    setBio(sa.bio || '');
                    setAvatarUrl(sa.avatarUrl || '');
                  }}
                  className="p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    updateUserData((prev) => ({
                      ...prev,
                      socialAccounts: prev.socialAccounts.filter((item) => item.id !== sa.id)
                    }));
                    if (editingId === sa.id) resetForm();
                    showToast('Sosyal medya hesabı silindi.', 'warning');
                  }}
                  className="p-2 rounded-xl bg-rose-500/10 text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {sa.bio && <div className="text-xs opacity-75">{sa.bio}</div>}

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/60 text-center">
              <div className="p-2 rounded-xl bg-slate-950/50">
                <div className="text-sm">{Number(sa.followers || 0).toLocaleString('tr-TR')}</div>
                <div className="text-[11px] opacity-60">
                  {sa.platform === 'YouTube' ? 'Abone' : 'Takipçi'}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-950/50">
                <div className="text-sm">{Number(sa.following || 0).toLocaleString('tr-TR')}</div>
                <div className="text-[11px] opacity-60">Takip Edilen</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [vaultData, setVaultData] = useState(createEmptyVault);
  const [activeTab, setActiveTab] = useState('genel');
  const [toast, setToast] = useState(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncState, setSyncState] = useState('idle');
  const isRemoteUpdateRef = useRef(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Poppins font ve Tailwind CSS otomatik yükleyici (Vercel / harici ortam uyumluluğu)
  useEffect(() => {
    document.title = 'PayTrackX';
    if (!document.getElementById('paytrack-poppins-font')) {
      const link = document.createElement('link');
      link.id = 'paytrack-poppins-font';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap';
      document.head.appendChild(link);
    }

    // Tailwind CSS CDN'ini koşulsuz olarak ekle (Vercel/Vite projelerinde Tailwind kurulu değilse stilleri anında aktif eder)
    if (!document.getElementById('paytrack-tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'paytrack-tailwind-cdn';
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const handleOn = () => setIsOnline(true);
    const handleOff = () => setIsOnline(false);
    window.addEventListener('online', handleOn);
    window.addEventListener('offline', handleOff);
    return () => {
      window.removeEventListener('online', handleOn);
      window.removeEventListener('offline', handleOff);
    };
  }, []);

  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.warn('Auth uyarısı:', e);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, () => {});
    return () => unsub();
  }, []);

  useEffect(() => {
    try {
      const savedSession = JSON.parse(localStorage.getItem(LOCAL_SESSION_KEY) || 'null');
      if (savedSession && savedSession.accountKey) {
        const cachedVault = JSON.parse(
          localStorage.getItem(`paytrack_vault_v3_${savedSession.accountKey}`) || 'null'
        );
        setCurrentUser(savedSession);
        setVaultData({ ...createEmptyVault(), ...(cachedVault || {}) });
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!db || !currentUser?.accountKey) return;
    const docRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      VAULT_COLLECTION,
      currentUser.accountKey
    );
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (!snap.exists()) return;
        const remote = snap.data();
        if (remote?.vault) {
          isRemoteUpdateRef.current = true;
          const merged = { ...createEmptyVault(), ...remote.vault };
          setVaultData(merged);
          localStorage.setItem(
            `paytrack_vault_v3_${currentUser.accountKey}`,
            JSON.stringify(merged)
          );
          setSyncState('synced');
        }
      },
      (err) => {
        console.warn('Snapshot uyarısı:', err);
        setSyncState('offline');
      }
    );
    return () => unsub();
  }, [currentUser?.accountKey]);

  const updateUserData = (updater) => {
    setVaultData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (currentUser?.accountKey) {
        localStorage.setItem(`paytrack_vault_v3_${currentUser.accountKey}`, JSON.stringify(next));
        if (db) {
          setSyncState('syncing');
          const docRef = doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            VAULT_COLLECTION,
            currentUser.accountKey
          );
          setDoc(
            docRef,
            {
              ownerEmail: currentUser.email,
              ownerName: currentUser.name,
              updatedAt: Date.now(),
              vault: next
            },
            { merge: true }
          )
            .then(() => setSyncState('synced'))
            .catch(() => setSyncState('offline'));
        }
      }
      return next;
    });
  };

  const handleAuthenticated = ({ accountKey, email, name, initialVault }) => {
    const session = { accountKey, email, name };
    setCurrentUser(session);
    setVaultData({ ...createEmptyVault(), ...(initialVault || {}) });
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(
      `paytrack_vault_v3_${accountKey}`,
      JSON.stringify({ ...createEmptyVault(), ...(initialVault || {}) })
    );
  };

  const handleLogout = () => {
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setCurrentUser(null);
    setVaultData(createEmptyVault());
    setActiveTab('genel');
    showToast('Hesabınızdan güvenli çıkış yapıldı.');
  };

  if (!currentUser) {
    return (
      <>
        <AuthScreen
          onAuthenticated={handleAuthenticated}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          showToast={showToast}
        />
        <ToastBanner toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  const navItems = [
    { id: 'genel', label: 'Genel Bakış', icon: LayoutDashboard },
    { id: 'portfoy', label: 'Portföy (Döviz & Borsa)', icon: Coins },
    { id: 'borclar', label: 'Borçlar & Alacaklar', icon: HandCoins },
    { id: 'odemeler', label: 'Ödemeler & Taksitler', icon: CalendarClock },
    { id: 'varliklar', label: 'Varlıklarım', icon: Briefcase },
    { id: 'raporlar', label: 'Raporlar', icon: PieChart },
    { id: 'sehirler', label: 'Gezdiğim Şehirler', icon: Map },
    { id: 'takvim', label: 'Kronolojik Takvim', icon: CalendarDays },
    { id: 'davalar', label: 'Dava Dosyalarım', icon: Scale },
    { id: 'iliskiler', label: 'İlişkilerim', icon: Heart },
    { id: 'medya_kitap', label: 'Kitap & İzlediklerim', icon: BookOpen },
    { id: 'belgeler', label: 'Kimlik & Ruhsatlar', icon: IdCard },
    { id: 'sosyal', label: 'Sosyal Medya Alanı', icon: Share2 }
  ];

  const currentTitle = navItems.find((n) => n.id === activeTab)?.label || 'PayTrackX';

  return (
    <div
      style={{ fontFamily: "'Poppins', sans-serif" }}
      className={`min-h-screen flex flex-col lg:flex-row transition-colors ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      <aside
        className={`w-full lg:w-68 shrink-0 border-b lg:border-b-0 lg:border-r p-4 flex flex-col justify-between gap-4 ${
          darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-base tracking-tight">PayTrackX</div>
                <div className="text-[11px] opacity-60 truncate max-w-[140px]">
                  {currentUser.name}
                </div>
              </div>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-800/60 hover:bg-slate-800/40"
              title="Tema Değiştir"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2.5 whitespace-nowrap transition ${
                    active
                      ? 'bg-emerald-500 text-slate-950'
                      : darkMode
                      ? 'text-slate-300 hover:bg-slate-800/70'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 opacity-75">
            {isOnline ? (
              <Cloud className="w-4 h-4 text-emerald-400" />
            ) : (
              <WifiOff className="w-4 h-4 text-amber-400" />
            )}
            <span>
              {!isOnline
                ? 'Çevrimdışı'
                : syncState === 'syncing'
                ? 'Eşitleniyor...'
                : 'Bulut Aktif'}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Çıkış</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl">{currentTitle}</h1>
            <p className="text-xs opacity-65 mt-0.5">
              Hesap: {currentUser.email} • Tüm kayıtlar yalnızca size özel saklanır
            </p>
          </div>
        </header>

        {activeTab === 'genel' && (
          <OverviewTab data={vaultData} darkMode={darkMode} setActiveTab={setActiveTab} />
        )}
        {activeTab === 'portfoy' && (
          <PortfolioTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'borclar' && (
          <DebtsTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'odemeler' && (
          <PaymentsTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'varliklar' && (
          <AssetsTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'raporlar' && <ReportsTab data={vaultData} darkMode={darkMode} />}
        {activeTab === 'sehirler' && (
          <VisitedCitiesTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'takvim' && (
          <ChronologicalCalendarTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'davalar' && (
          <LegalCasesTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'iliskiler' && (
          <RelationshipsTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'medya_kitap' && (
          <BooksMediaTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'belgeler' && (
          <DocumentsTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
        {activeTab === 'sosyal' && (
          <SocialMediaTab
            data={vaultData}
            updateUserData={updateUserData}
            darkMode={darkMode}
            showToast={showToast}
          />
        )}
      </main>

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
