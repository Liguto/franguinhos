import React, { useState } from 'react';
import './profile.css';

const AVATARS = [
  'coruja-dj', 'coruja-sabida', 'coruja-rainha', 'coruja-maga', 'coruja-astronauta', 'coruja-pirata', 'coruja-skatista', 'coruja-lacinho',
  'bicho-ciclope', 'bicho-et', 'bicho-sapo', 'bicho-robo', 'bicho-fantasma', 'bicho-polvo', 'bicho-lagarto', 'bicho-gato'
];

export const avatarSrc = (avatar?: string | null) =>
  !avatar ? '/kruuj-avatar.png' : avatar.startsWith('data:') ? avatar : `/avatars/${avatar}.svg`;

// Corta o centro e reduz para 160px no próprio aparelho (isso também apaga os dados escondidos da foto).
async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 160;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 160, 160);
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 160, 160);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const ProfileEditor: React.FC<{
  user: { username: string; avatar?: string | null; hasName?: boolean };
  token: string;
  onSaved: (user: any, token: string) => void;
  onClose: () => void;
}> = ({ user, token, onSaved, onClose }) => {
  const [name, setName] = useState(user.hasName === false ? '' : user.username);
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [photo, setPhoto] = useState(user.avatar?.startsWith('data:') ? user.avatar : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = await shrinkPhoto(file);
      setPhoto(data); setAvatar(data); setError('');
    } catch {
      setError('Não consegui abrir essa imagem. Tente uma foto JPG ou PNG.');
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ username: name.trim(), avatar: avatar === user.avatar ? '' : avatar })
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) throw new Error('Sua sessão venceu. Saia e entre de novo.');
      if (!response.ok) throw new Error(data.error || 'O servidor não respondeu. Tente de novo em instantes.');
      onSaved(data.user, data.token);
      onClose();
    } catch (err: any) {
      setError(err.message === 'Failed to fetch' ? 'Sem conexão com o servidor.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="pf-editor" onSubmit={save}>
      <label className="pf-name">
        <span>Nome de usuário</span>
        <input value={name} onChange={e => setName(e.target.value)} minLength={3} maxLength={20} required
          placeholder="Como você quer ser chamado?" autoComplete="nickname" spellCheck={false} />
        <small>De 3 a 20 caracteres. Não use seu nome completo.</small>
      </label>

      <span className="pf-label">Escolha seu avatar</span>
      <div className="pf-grid">
        {AVATARS.map(id => (
          <button type="button" key={id} className={avatar === id ? 'active' : ''} aria-pressed={avatar === id}
            aria-label={id.replace('-', ' ')} onClick={() => setAvatar(id)}>
            <img src={avatarSrc(id)} alt="" />
          </button>
        ))}
        {photo && (
          <button type="button" className={avatar === photo ? 'active' : ''} aria-pressed={avatar === photo} aria-label="minha foto" onClick={() => setAvatar(photo)}>
            <img src={photo} alt="" />
          </button>
        )}
        <label className="pf-upload">
          <input type="file" accept="image/*" onChange={pickPhoto} />
          <b>+</b><span>Minha foto</span>
        </label>
      </div>
      <small>Sua foto aparece só para você. Menores de idade: peçam ajuda a um responsável.</small>

      {error && <p className="pf-error" role="alert">{error}</p>}
      <div className="pf-actions">
        <button type="submit" className="pf-save" disabled={busy}>{busy ? 'Salvando…' : 'Salvar perfil'}</button>
        <button type="button" className="pf-cancel" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
};
