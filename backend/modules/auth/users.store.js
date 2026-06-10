const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { dataFile } = require('../../config/paths');

const STORE_FILE = dataFile('auth-users.json');
const SALT_ROUNDS = 10;

function load() {
  if (!fs.existsSync(STORE_FILE)) return { users: [] };
  try {
    return JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
  } catch (_) {
    return { users: [] };
  }
}

function persist(data) {
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

/** Vue publique d'un utilisateur (sans le hash). */
function sanitize(u) {
  if (!u) return null;
  const { passwordHash, ...rest } = u;
  return rest;
}

function findAll() {
  return load().users.map(sanitize);
}

function findByUsername(username) {
  if (!username) return null;
  const uname = String(username).trim().toLowerCase();
  return load().users.find(u => u.username.toLowerCase() === uname) || null;
}

function findById(id) {
  return load().users.find(u => u.id === id) || null;
}

async function create({ username, password, displayName, role }) {
  const data = load();
  const uname = String(username || '').trim();
  if (!uname) throw new Error("Nom d'utilisateur requis");
  if (!password || String(password).length < 4) throw new Error('Mot de passe trop court (4 caractères minimum)');
  if (data.users.some(u => u.username.toLowerCase() === uname.toLowerCase())) {
    throw new Error('Ce nom d’utilisateur existe déjà');
  }
  const user = {
    id: crypto.randomUUID(),
    username: uname,
    displayName: displayName || uname,
    role: role === 'admin' ? 'admin' : 'user',
    active: true,
    passwordHash: await bcrypt.hash(String(password), SALT_ROUNDS),
    createdAt: new Date().toISOString(),
  };
  data.users.push(user);
  persist(data);
  return sanitize(user);
}

async function update(id, { displayName, role, active, password }) {
  const data = load();
  const user = data.users.find(u => u.id === id);
  if (!user) throw new Error('Utilisateur introuvable');

  if (displayName !== undefined) user.displayName = displayName;
  if (role !== undefined) user.role = role === 'admin' ? 'admin' : 'user';
  if (active !== undefined) user.active = !!active;
  if (password) {
    if (String(password).length < 4) throw new Error('Mot de passe trop court (4 caractères minimum)');
    user.passwordHash = await bcrypt.hash(String(password), SALT_ROUNDS);
  }
  persist(data);
  return sanitize(user);
}

function remove(id) {
  const data = load();
  const idx = data.users.findIndex(u => u.id === id);
  if (idx === -1) throw new Error('Utilisateur introuvable');
  data.users.splice(idx, 1);
  persist(data);
}

async function verifyPassword(username, password) {
  const user = findByUsername(username);
  if (!user || !user.active) return null;
  const ok = await bcrypt.compare(String(password || ''), user.passwordHash);
  return ok ? user : null;
}

function countAdmins() {
  return load().users.filter(u => u.role === 'admin' && u.active).length;
}

/** Crée un compte admin par défaut si le store est vide. */
async function seedDefaultAdmin() {
  const data = load();
  if (data.users.length > 0) return null;
  const username = process.env.AUTH_ADMIN_USER || 'admin';
  const password = process.env.AUTH_ADMIN_PASSWORD || 'admin';
  const created = await create({ username, password, displayName: 'Administrateur', role: 'admin' });
  console.log('[AUTH] Aucun utilisateur — compte admin par défaut créé :');
  console.log(`[AUTH]   identifiant : ${username}  /  mot de passe : ${password}`);
  console.log('[AUTH]   ⚠️  Changez ce mot de passe dès la première connexion.');
  return created;
}

module.exports = {
  findAll, findByUsername, findById, create, update, remove,
  verifyPassword, countAdmins, seedDefaultAdmin, sanitize,
};
