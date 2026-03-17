const bcrypt = require('bcryptjs');
const hash = '$2a$10$ZTGlf5ryxpcESVW8wD1c/exUaxYD.DTimQBpOK9.38RkczQDGYWDG';
const passwords = ['secret123','password','123456','sahil123','admin123','careerai'];
for (const p of passwords) {
  const ok = bcrypt.compareSync(p, hash);
  console.log(p, ok);
}
