const fs = require('fs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { dataFile } = require('../../config/paths');

const SECRET_FILE = dataFile('auth-secret');
const TOKEN_TTL = process.env.AUTH_TOKEN_TTL || '12h';

/**
 * Secret JWT : variable d'env en priorité, sinon un secret aléatoire
 * persisté localement (pour que les tokens survivent aux redémarrages).
 */
function getSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (fs.existsSync(SECRET_FILE)) return fs.readFileSync(SECRET_FILE, 'utf8').trim();
  const secret = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, secret, 'utf8');
  return secret;
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, role: user.role, name: user.displayName },
    getSecret(),
    { expiresIn: TOKEN_TTL }
  );
}

function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

module.exports = { signToken, verifyToken };
