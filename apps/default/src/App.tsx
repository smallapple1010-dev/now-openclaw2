import * as React from 'react';
import { useState, useEffect } from 'react';
import { Bell, Moon, Sun, Menu, X, MessageSquare, Activity, Settings, ChevronRight, Wrench, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { I18N, Lang } from '@/data/bdh';
import { CommandPanel } from '@/components/CommandPanel';
import { ActivityPanel } from '@/components/ActivityPanel';
import { AdminPanel } from '@/components/AdminPanel';
import { SetupPanel } from '@/components/SetupPanel';
import GatewayPanel from '@/components/GatewayPanel';

type Panel = 'command' | 'activity' | 'admin' | 'setup' | 'gateway';
type ConnStatus = 'disconnected' | 'connecting' | 'connected';

const SIDEBAR_NAV: { id: Panel; icon: React.ReactNode; label: string }[] = [
  { id: 'command',  icon: <MessageSquare size={18} />, label: 'Command' },
  { id: 'activity', icon: <Activity size={18} />,      label: 'Activity' },
  { id: 'admin',    icon: <Settings size={18} />,       label: 'Admin' },
  { id: 'setup',    icon: <Wrench size={18} />,         label: 'Setup' },
  { id: 'gateway',  icon: <Globe size={18} />,          label: 'Gateway' },
];

// ─── Login Overlay ─────────────────────────────────────────────────────────────

interface LoginOverlayProps {
  lang: Lang;
  onConnect: (token: string, subdomain: string) => void;
}

function LoginOverlay({ lang, onConnect }: LoginOverlayProps) {
  const t = I18N[lang];
  const [token, setToken] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = async () => {
    const tok = token.trim();
    const sub = subdomain.trim();
    if (!tok || !sub) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`https://${sub}:8443/api/files?path=/`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${tok}` },
      });
      if (res.ok) {
        onConnect(tok, sub);
      } else if (res.status === 401) {
        setError('Invalid token — check your gateway token and try again.');
      } else {
        setError(`Server returned ${res.status}. Check the subdomain and try again.`);
      }
    } catch (_) {
      setError('Could not reach the server. Check the subdomain and your network.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: '#0C1A2E' }}>
      <div className="w-full max-w-md px-8 py-10 bg-[#0F2240] border border-[#1E3A5F] rounded-3xl shadow-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-lg" style={{ background: '#534AB7' }}>B</div>
          <div>
            <div className="text-white font-black text-lg tracking-tight">{t.loginTitle}</div>
            <div className="text-[#6B8BAF] text-[12px]">{t.loginSub}</div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-bold text-[#6B8BAF] uppercase tracking-wide block mb-1.5">OpenClaw Subdomain</label>
            <input value={subdomain} onChange={(e) => setSubdomain(e.target.value)}
              placeholder="e.g. openclaw.bcall.dev"
              className="w-full bg-[#0C1A2E] border border-[#1E3A5F] rounded-xl px-4 py-2.5 text-white text-[13px] placeholder:text-[#2D4A6E] focus:outline-none focus:ring-2 focus:ring-[#534AB7]/50" />
          </div>
          <div>
            <label className="text-[11px] font-bold text-[#6B8BAF] uppercase tracking-wide block mb-1.5">{t.tokenLabel}</label>
            <input type="password" value={token} onChange={(e) => setToken(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handle()}
              placeholder={t.tokenPlaceholder}
              className="w-full bg-[#0C1A2E] border border-[#1E3A5F] rounded-xl px-4 py-2.5 text-white text-[13px] placeholder:text-[#2D4A6E] focus:outline-none focus:ring-2 focus:ring-[#534AB7]/50 font-mono" />
          </div>
        </div>

        {error && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-red-900/40 border border-red-500/50 text-red-300 text-[12px] leading-relaxed">
            {error}
          </div>
        )}

        <button onClick={handle} disabled={!token.trim() || !subdomain.trim() || loading}
          className="mt-6 w-full py-3 rounded-xl text-white font-bold text-[14px] transition-all disabled:opacity-40"
          style={{ background: loading ? '#3D3699' : '#534AB7' }}>
          {loading ? t.connecting : t.connect}
        </button>

        <p className="text-[10px] text-[#2D4A6E] text-center mt-4">BDH Collective — Confidential / Internal Use Only</p>
      </div>
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('bdh-lang') as Lang) ?? 'en');
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [panel, setPanel] = useState<Panel>('command');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Auth state — both token AND subdomain must be present; if either is missing, force login
  const [token, setToken] = useState<string | null>(() => {
    const t = localStorage.getItem('bdh-token');
    const s = localStorage.getItem('bdh-subdomain');
    if (!t || !s) { localStorage.removeItem('bdh-token'); localStorage.removeItem('bdh-subdomain'); return null; }
    return t;
  });
  const [subdomain, setSubdomain] = useState<string>(() => localStorage.getItem('bdh-subdomain') ?? '');
  const showLogin = !token || !subdomain;

  // Connection status (visual only, real status comes from useOpenClaw)
  const connStatus: ConnStatus = token ? 'connected' : 'disconnected';

  const t = I18N[lang];

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const toggleLang = () => {
    const next: Lang = lang === 'en' ? 'fr' : 'en';
    setLang(next);
    localStorage.setItem('bdh-lang', next);
  };

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
  };

  const handleConnect = (tok: string, sub: string) => {
    setToken(tok);
    setSubdomain(sub);
    localStorage.setItem('bdh-token', tok);
    localStorage.setItem('bdh-subdomain', sub);
  };

  const PANEL_TITLES: Record<Panel, string> = { command: t.command as string, activity: t.activity as string, admin: t.admin as string, setup: 'Setup', gateway: 'Gateway' };
  const panelTitle = PANEL_TITLES[panel];

  const statusDot = connStatus === 'connected' ? 'bg-emerald-400' :
    connStatus === 'connecting' ? 'bg-amber-400 animate-pulse' : 'bg-zinc-500';

  const navWidth = isMobile ? 0 : sidebarCollapsed ? 56 : 220;

  return (
    <div className="h-screen flex overflow-hidden" style={{ background: '#F8FAFC' }}>
      {showLogin && <LoginOverlay lang={lang} onConnect={handleConnect} />}

      {/* Sidebar */}
      <aside
        className={cn(
          'flex-shrink-0 flex flex-col h-full transition-all duration-200 z-40',
          isMobile
            ? cn('fixed inset-y-0 left-0 w-56 shadow-2xl', mobileOpen ? 'translate-x-0' : '-translate-x-full')
            : 'relative',
        )}
        style={{ backgroundColor: '#0C1A2E', width: isMobile ? undefined : navWidth }}>

        {/* Logo area */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-[#1E3A5F] flex-shrink-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-sm flex-shrink-0"
            style={{ background: '#534AB7' }}>B</div>
          {(!sidebarCollapsed || isMobile) && (
            <div className="overflow-hidden">
              <div className="text-white font-black text-[13px] tracking-tight leading-tight">BDH Collective</div>
              <div className="text-[#4A6FA5] text-[10px]">Command Center</div>
            </div>
          )}
          {!isMobile && (
            <button onClick={() => setSidebarCollapsed((v) => !v)}
              className="ml-auto text-[#2D4A6E] hover:text-[#6B8BAF] transition-colors p-0.5">
              <ChevronRight size={14} className={cn('transition-transform', !sidebarCollapsed && 'rotate-180')} />
            </button>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {SIDEBAR_NAV.map((item) => {
            const isActive = panel === item.id;
            return (
              <button key={item.id}
                onClick={() => { setPanel(item.id); setMobileOpen(false); }}
                title={sidebarCollapsed && !isMobile ? item.label : undefined}
                className={cn(
                  'w-full flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all text-left',
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-[#4A6FA5] hover:text-[#8BA8CC] hover:bg-[#0F2240]',
                  sidebarCollapsed && !isMobile && 'justify-center px-0',
                )}
                style={isActive ? { backgroundColor: '#1E3A5F' } : undefined}>
                <span className="flex-shrink-0">{item.icon}</span>
                {(!sidebarCollapsed || isMobile) && (
                  <span className="text-[13px]">{item.label}</span>
                )}
                {isActive && (!sidebarCollapsed || isMobile) && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#534AB7]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className={cn('flex-shrink-0 border-t border-[#1E3A5F] px-3 py-4 space-y-2',
          sidebarCollapsed && !isMobile && 'flex flex-col items-center')}>
          {/* Connection dot */}
          <div className="flex items-center gap-2">
            <div className={cn('w-2 h-2 rounded-full flex-shrink-0', statusDot)} />
            {(!sidebarCollapsed || isMobile) && (
              <span className="text-[11px] text-[#4A6FA5]">{subdomain ? subdomain : t.disconnected}</span>
            )}
          </div>
          {/* Lang toggle */}
          {(!sidebarCollapsed || isMobile) && (
            <button onClick={toggleLang}
              className="flex items-center gap-2 text-[11px] font-bold text-[#4A6FA5] hover:text-[#8BA8CC] transition-colors">
              <span className={lang === 'en' ? 'text-white' : ''}>EN</span>
              <span className="text-[#2D4A6E]">/</span>
              <span className={lang === 'fr' ? 'text-white' : ''}>FR</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex-shrink-0 flex items-center gap-3 px-4 py-3 bg-white border-b border-[#E2E8F0] z-10">
          {isMobile && (
            <button onClick={() => setMobileOpen((v) => !v)}
              className="p-1.5 rounded-lg hover:bg-[#F1F5F9] text-[#64748B] transition-colors">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}
          <h1 className="text-[15px] font-bold text-[#1E293B]">{panelTitle}</h1>
          <div className="flex-1" />
          <button className="p-2 rounded-lg hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#334155] transition-colors relative" title={t.notification}>
            <Bell size={16} />
            <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#534AB7]" />
          </button>
          <button onClick={toggleDark} className="p-2 rounded-lg hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#334155] transition-colors">
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {token && (
            <button onClick={() => { setToken(null); setSubdomain(''); localStorage.removeItem('bdh-token'); localStorage.removeItem('bdh-subdomain'); }}
              className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#94A3B8] hover:text-red-400 transition-colors px-2 py-1 rounded-lg hover:bg-red-50">
              Disconnect
            </button>
          )}
          <div className="w-8 h-8 rounded-full bg-[#534AB7] flex items-center justify-center text-white text-[12px] font-bold flex-shrink-0">
            B
          </div>
        </header>

        {/* Panel content */}
        <main className="flex-1 overflow-hidden">
          {panel === 'command' && (
            <CommandPanel t={t} subdomain={subdomain} token={token ?? ''} />
          )}
          {panel === 'activity' && (
            <div className="h-full overflow-y-auto">
              <ActivityPanel t={t} />
            </div>
          )}
          {panel === 'admin' && (
            <AdminPanel t={t} isMobile={isMobile} />
          )}
          {panel === 'setup' && (
            <SetupPanel token={token ?? ''} subdomain={subdomain} />
          )}
          {panel === 'gateway' && (
            <GatewayPanel subdomain={subdomain} token={token ?? undefined} />
          )}
        </main>
      </div>
    </div>
  );
}
