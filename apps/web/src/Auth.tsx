import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, Mail, User } from 'lucide-react';
import './auth.css';

export type AuthMode = 'login' | 'register';
type Screen = AuthMode | 'forgot' | 'reset';

// Lido uma vez, antes de o app reescrever o endereço.
export const resetToken = new URLSearchParams(window.location.search).get('redefinir') || '';

let resetDone = false;

async function api(path: string, body: object, token?: string) {
  let response: Response;
  try {
    response = await fetch(`/api/auth/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body)
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Tente de novo em instantes.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'O servidor não respondeu. Tente de novo em instantes.');
  return data;
}

interface FieldProps {
  label: string; value: string; onChange: (v: string) => void; icon: React.ReactNode;
  type?: string; autoComplete: string; placeholder?: string; required?: boolean;
}

const Field: React.FC<FieldProps> = ({ label, value, onChange, icon, type = 'text', autoComplete, placeholder, required = true }) => {
  const [visible, setVisible] = useState(false);
  const password = type === 'password';
  return (
    <label className="au-field">
      <span>{label}</span>
      <div>
        {icon}
        <input type={password && visible ? 'text' : type} value={value} onChange={e => onChange(e.target.value)}
          autoComplete={autoComplete} placeholder={placeholder} required={required} autoCapitalize="none" spellCheck={false} />
        {password && (
          <button type="button" className="au-eye" onClick={() => setVisible(v => !v)} aria-label={visible ? 'Esconder senha' : 'Mostrar senha'} aria-pressed={visible}>
            {visible ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
    </label>
  );
};

const PasswordRules: React.FC<{ value: string }> = ({ value }) => (
  <ul className="au-rules">
    <li className={value.length >= 8 ? 'ok' : ''}>8 ou mais caracteres</li>
    <li className={/[A-Za-z]/.test(value) ? 'ok' : ''}>uma letra</li>
    <li className={/\d/.test(value) ? 'ok' : ''}>um número</li>
  </ul>
);

const GoogleButton: React.FC<{ clientId: string | null; onCredential: (c: string) => void }> = ({ clientId, onCredential }) => {
  const box = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);
  callback.current = onCredential;
  useEffect(() => {
    if (!clientId) return;
    const render = () => {
      const id = (window as any).google?.accounts?.id;
      if (!id || !box.current) return;
      id.initialize({ client_id: clientId, callback: (r: any) => callback.current(r.credential) });
      box.current.innerHTML = '';
      id.renderButton(box.current, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'pt-BR', width: Math.min(box.current.clientWidth, 400) });
    };
    if ((window as any).google?.accounts?.id) { render(); return; }
    let script = document.getElementById('gsi-client') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'gsi-client';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', render);
    return () => script!.removeEventListener('load', render);
  }, [clientId]);
  if (!clientId) {
    return <button type="button" className="au-google" disabled><b>G</b> Entrar com Google (em breve)</button>;
  }
  return <div className="au-google-box" ref={box} />;
};

export const AuthPanel: React.FC<{
  mode: AuthMode;
  onModeChange: (m: AuthMode) => void;
  agePreference: string;
  onAuth: (user: any, token: string) => void;
}> = ({ mode, onModeChange, agePreference, onAuth }) => {
  const [screen, setScreen] = useState<Screen>(resetToken && !resetDone ? 'reset' : mode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accept, setAccept] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/config').then(r => r.ok ? r.json() : null).then(c => setGoogleClientId(c?.googleClientId || null)).catch(() => {});
  }, []);

  const go = (next: Screen) => {
    setScreen(next); setError(''); setNotice(''); setPassword(''); setConfirm('');
    if (next === 'login' || next === 'register') onModeChange(next);
  };

  const run = async (task: () => Promise<void>) => {
    setError(''); setNotice(''); setBusy(true);
    try { await task(); } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((screen === 'register' || screen === 'reset') && password !== confirm) { setError('As senhas não são iguais.'); return; }
    if (screen === 'register' && !accept) { setError('Marque a confirmação de idade e privacidade para continuar.'); return; }
    run(async () => {
      if (screen === 'login') {
        const data = await api('login', { username: username.trim(), password });
        onAuth(data.user, data.token);
      } else if (screen === 'register') {
        const age = agePreference === 'educacional' || agePreference === 'terceira_idade' ? agePreference : 'sem_preferencia';
        const data = await api('register', { username: username.trim(), email: email.trim(), password, agePreference: age });
        onAuth(data.user, data.token);
      } else if (screen === 'forgot') {
        await api('forgot', { email: email.trim() });
        setNotice('Se existir uma conta com esse e-mail, o link para criar uma nova senha chega em alguns minutos. Olhe também o spam.');
      } else {
        await api('reset', { token: resetToken, password });
        resetDone = true;
        window.history.replaceState(null, '', '/');
        go('login');
        setNotice('Senha alterada. Entre com a nova senha.');
      }
    });
  };

  const google = (credential: string) => run(async () => {
    const data = await api('google', { credential });
    onAuth(data.user, data.token);
  });

  const titles: Record<Screen, [string, string]> = {
    login: ['Que bom te ver!', 'Entre para guardar seus jogos favoritos.'],
    register: ['Crie sua conta', 'É grátis e você já começa com 100 XP.'],
    forgot: ['Esqueceu a senha?', 'Enviamos um link para o e-mail da sua conta.'],
    reset: ['Nova senha', 'Escolha uma senha que você ainda não usa.'],
  };

  return (
    <form className="au" onSubmit={submit}>
      <div className="au-head">
        <img src={screen === 'register' ? '/auth/coruja-joga.webp' : '/auth/coruja-ola.webp'} alt="" />
        <div>
          <img className="au-logo" src="/kruuj-logo.svg" alt="KRUUJ" />
          <h2>{titles[screen][0]}</h2>
          <p>{titles[screen][1]}</p>
        </div>
      </div>

      {(screen === 'login' || screen === 'register') && (
        <div className="au-tabs">
          <button type="button" className={screen === 'login' ? 'active' : ''} onClick={() => go('login')}>Entrar</button>
          <button type="button" className={screen === 'register' ? 'active' : ''} onClick={() => go('register')}>Criar conta</button>
        </div>
      )}

      {error && <p className="au-msg au-error" role="alert">{error}</p>}
      {notice && <p className="au-msg au-ok" role="status">{notice}</p>}

      {screen === 'login' && (
        <Field label="E-mail ou nome de usuário" value={username} onChange={setUsername} icon={<User />} autoComplete="username" />
      )}
      {screen === 'register' && (
        <Field label="Nome de usuário (apelido)" value={username} onChange={setUsername} icon={<User />} autoComplete="username" placeholder="Não use seu nome completo" />
      )}
      {(screen === 'register' || screen === 'forgot') && (
        <Field label="E-mail" type="email" value={email} onChange={setEmail} icon={<Mail />} autoComplete="email" placeholder="voce@email.com" />
      )}
      {screen !== 'forgot' && (
        <Field label={screen === 'reset' ? 'Nova senha' : 'Senha'} type="password" value={password} onChange={setPassword} icon={<Lock />}
          autoComplete={screen === 'login' ? 'current-password' : 'new-password'} />
      )}
      {(screen === 'register' || screen === 'reset') && (
        <>
          <Field label="Repita a senha" type="password" value={confirm} onChange={setConfirm} icon={<KeyRound />} autoComplete="new-password" />
          <PasswordRules value={password} />
        </>
      )}

      {screen === 'login' && <button type="button" className="au-link au-right" onClick={() => go('forgot')}>Esqueci minha senha</button>}

      {screen === 'register' && (
        <label className="au-check">
          <input type="checkbox" checked={accept} onChange={e => setAccept(e.target.checked)} />
          <span>Tenho 18 anos ou mais, ou meu responsável autorizou. Aceito a Política de Privacidade.</span>
        </label>
      )}

      <button type="submit" className="au-primary" disabled={busy}>
        {busy ? 'Aguarde…' : screen === 'login' ? 'Entrar' : screen === 'register' ? 'Criar minha conta' : screen === 'forgot' ? 'Enviar link' : 'Salvar nova senha'}
      </button>

      {(screen === 'login' || screen === 'register') && (
        <>
          <div className="au-or"><span>ou</span></div>
          <GoogleButton clientId={googleClientId} onCredential={google} />
        </>
      )}
      {(screen === 'forgot' || screen === 'reset') && <button type="button" className="au-link" onClick={() => go('login')}>Voltar para entrar</button>}
    </form>
  );
};

export const AccountSecurity: React.FC<{ token: string; email: string; onSaved: (user: any) => void; onBack: () => void }> = ({ token, email: initial, onSaved, onBack }) => {
  const [email, setEmail] = useState(initial);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setNotice('');
    if (next !== confirm) { setError('As senhas novas não são iguais.'); return; }
    setBusy(true);
    try {
      const data = await api('account', { currentPassword: current, newPassword: next, email: email.trim() }, token);
      onSaved(data.user);
      setCurrent(''); setNext(''); setConfirm('');
      setNotice('Dados atualizados.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="au" onSubmit={submit}>
      <div className="au-head au-head-small"><div><h2>Senha e e-mail</h2><p>O e-mail serve para recuperar a senha.</p></div></div>
      {error && <p className="au-msg au-error" role="alert">{error}</p>}
      {notice && <p className="au-msg au-ok" role="status">{notice}</p>}
      <Field label="E-mail" type="email" value={email} onChange={setEmail} icon={<Mail />} autoComplete="email" required={false} />
      <Field label="Senha atual" type="password" value={current} onChange={setCurrent} icon={<Lock />} autoComplete="current-password" />
      <Field label="Nova senha (deixe em branco para manter)" type="password" value={next} onChange={setNext} icon={<KeyRound />} autoComplete="new-password" required={false} />
      {next && <><Field label="Repita a nova senha" type="password" value={confirm} onChange={setConfirm} icon={<KeyRound />} autoComplete="new-password" /><PasswordRules value={next} /></>}
      <p className="au-hint">Entrou com o Google? Para criar uma senha, saia e use “Esqueci minha senha”.</p>
      <button type="submit" className="au-primary" disabled={busy}>{busy ? 'Aguarde…' : 'Salvar'}</button>
      <button type="button" className="au-link" onClick={onBack}>Voltar</button>
    </form>
  );
};
