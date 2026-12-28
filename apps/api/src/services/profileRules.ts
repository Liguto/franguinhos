// Regras do perfil: nome, avatar e XP de cadastro.
export const AVATARS = [
  'coruja-dj', 'coruja-sabida', 'coruja-rainha', 'coruja-maga', 'coruja-astronauta', 'coruja-pirata', 'coruja-skatista', 'coruja-lacinho',
  'bicho-ciclope', 'bicho-et', 'bicho-sapo', 'bicho-robo', 'bicho-fantasma', 'bicho-polvo', 'bicho-lagarto', 'bicho-gato'
];

const BLOCKED = ['admin', 'moderador', 'suporte', 'kruuj', 'porra', 'caralho', 'merda', 'puta', 'viado', 'buceta', 'foder', 'fodase',
  'cuzao', 'arrombado', 'nazi', 'hitler', 'sexo', 'porn', 'fuck', 'shit', 'bitch'];

export const cleanUsername = (v: unknown) => (typeof v === 'string' ? v.normalize('NFC').trim().replace(/\s+/g, ' ') : '');

export function usernameProblem(name: string): string {
  if (name.length < 3 || name.length > 20) return 'O nome deve ter de 3 a 20 caracteres.';
  if (!/^[\p{L}\p{N}_. -]+$/u.test(name)) return 'Use só letras, números, espaço, ponto, hífen ou _.';
  const plain = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[_. -]/g, '');
  if (BLOCKED.some(word => plain.includes(word))) return 'Esse nome não pode ser usado. Escolha outro.';
  return '';
}

// Apelido criado automaticamente para quem entra com o Google.
export const isAutoName = (name: string) => /^Coruja\d{5,6}$/.test(name);

export function avatarProblem(avatar: string): string {
  if (AVATARS.includes(avatar)) return '';
  if (avatar.length <= 60_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(avatar)) return '';
  return 'Avatar inválido.';
}

export const profileXp = (hasName: boolean, hasAvatar: boolean) => 100 + (hasName ? 50 : 0) + (hasAvatar ? 50 : 0);
