/**
 * Browser demo database for HealthZone.
 * One versioned localStorage record. Sample rows are demo data, not medical records.
 * Pass any { getItem, setItem } store so Node can exercise this without a browser.
 */

export const DEMO_STORAGE_KEY = 'hz_demo_v1';
export const DEMO_EMAIL = 'demo@healthzone.app';
export const DEMO_USERNAME = 'demo';
export const DEMO_PASSWORD = 'demo123';

const TIPS = [
  ['hydration', 'Stay Hydrated', 'Drink water through the day. This is sample demo advice, not medical guidance.', 'droplets'],
  ['exercise', 'Move Every Hour', 'A short walk each hour is a demo tip for the dashboard, not a prescription.', 'activity'],
  ['nutrition', 'Eat the Rainbow', 'Colourful fruit and vegetables appear here as sample content only.', 'apple'],
  ['sleep', 'Sleep Hygiene', 'A regular sleep schedule is listed as a demo tip.', 'moon'],
  ['mental', 'Practice Mindfulness', 'A few quiet minutes are suggested here as sample wellness copy.', 'brain'],
  ['hydration', 'Morning Water', 'Starting the day with a glass of water is demo copy for this browser.', 'sunrise'],
  ['exercise', 'Stretch Daily', 'A short morning stretch is sample content, not a training plan.', 'stretch-horizontal'],
  ['nutrition', 'Protein Balance', 'Including protein at meals is shown as a demo nutrition tip.', 'beef'],
  ['sleep', 'Digital Sunset', 'Putting screens away before bed is sample sleep advice.', 'monitor-off'],
  ['mental', 'Gratitude Journal', 'Noting three good things is a demo mental-health tip.', 'heart'],
];

export function memoryStorage() {
  const data = new Map();
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
  };
}

export function browserStorage() {
  return localStorage;
}

function emptyDb() {
  return {
    version: 1,
    seq: 1,
    users: [],
    settings: [],
    water: [],
    heartRate: [],
    medications: [],
    allergies: [],
    conditions: [],
    contacts: [],
    appointments: [],
    tips: [],
  };
}

function nextId(db) {
  const id = db.seq;
  db.seq += 1;
  return id;
}

function localISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function todayISO() {
  return localISO(new Date());
}

function shiftDays(delta) {
  const date = new Date();
  date.setDate(date.getDate() + delta);
  return localISO(date);
}

function seed() {
  const db = emptyDb();
  const userId = nextId(db);
  db.users.push({
    id: userId,
    name: 'Alex Johnson',
    username: DEMO_USERNAME,
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    avatar: null,
    dob: '1995-06-15',
    height: 175,
    weight: 72,
    blood_type: 'O+',
    is_admin: 1,
    created_at: '2024-01-15T08:00:00',
  });
  db.settings.push({
    user_id: userId,
    theme: 'light',
    notifications_enabled: 1,
    water_goal: 2000,
    reminder_interval: 60,
  });

  const waterPlan = [
    [0, [500, 500, 500]],
    [-1, [750, 750]],
    [-2, [500, 500, 750]],
    [-4, [250]],
  ];
  for (const [delta, amounts] of waterPlan) {
    const date = shiftDays(delta);
    amounts.forEach((amount, index) => {
      db.water.push({
        id: nextId(db),
        user_id: userId,
        amount,
        date,
        created_at: `${date}T0${index + 8}:00:00`,
      });
    });
  }

  const pulses = [
    [0, 72, 'Resting — sample demo reading'],
    [-1, 68, null],
    [-2, 80, 'After a walk — sample demo reading'],
  ];
  for (const [delta, bpm, note] of pulses) {
    const date = shiftDays(delta);
    db.heartRate.push({
      id: nextId(db),
      user_id: userId,
      bpm,
      note,
      recorded_at: `${date}T12:00:00`,
    });
  }

  const meds = [
    ['Vitamin D', '1000 IU', 'Daily', '08:00', 'Sample demo medication, not a prescription'],
    ['Omega-3', '1000mg', 'Daily', '08:00', 'Sample demo supplement'],
  ];
  for (const [name, dosage, frequency, time, notes] of meds) {
    db.medications.push({
      id: nextId(db),
      user_id: userId,
      name,
      dosage,
      frequency,
      time,
      notes,
      active: 1,
      created_at: '2024-02-01T08:00:00',
    });
  }

  db.allergies.push({
    id: nextId(db),
    user_id: userId,
    name: 'Penicillin',
    severity: 'severe',
    notes: 'Sample demo allergy, not a clinical record',
  });
  db.conditions.push({
    id: nextId(db),
    user_id: userId,
    name: 'Asthma',
    diagnosed_date: '2010-03-15',
    notes: 'Sample demo condition, not a diagnosis',
  });
  db.contacts.push({
    id: nextId(db),
    user_id: userId,
    name: 'Ana Demo',
    phone: '+258 84 000 0001',
    relationship: 'Familiar',
    is_primary: 1,
  });
  db.appointments.push({
    id: nextId(db),
    user_id: userId,
    doctor_name: 'Dra. Sofia Demo',
    specialty: 'Clínica geral',
    date: shiftDays(7),
    time: '10:00',
    status: 'upcoming',
    notes: 'Sample demo appointment',
  });

  TIPS.forEach(([category, title, content, icon]) => {
    db.tips.push({ id: nextId(db), category, title, content, icon });
  });

  return db;
}

function loadDb(storage) {
  const raw = storage.getItem(DEMO_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && Array.isArray(parsed.users)) return parsed;
    } catch {
      /* reseed below */
    }
  }
  const db = seed();
  storage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
  return db;
}

function saveDb(storage, db) {
  storage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
}

function done(status, data, mutated = false) {
  return { status, data, mutated };
}

function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    avatar: user.avatar || null,
    dob: user.dob || null,
    height: user.height ?? null,
    weight: user.weight ?? null,
    blood_type: user.blood_type || null,
    is_admin: user.is_admin ? 1 : 0,
    created_at: user.created_at,
  };
}

function readBody(data) {
  if (data == null || data === '') return {};
  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  if (typeof data === 'object') return data;
  return {};
}

function splitRequestUrl(url) {
  let raw = String(url || '/');
  try {
    if (/^https?:\/\//i.test(raw)) {
      const parsed = new URL(raw);
      raw = `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    /* keep the raw path */
  }
  const q = raw.indexOf('?');
  let path = q === -1 ? raw : raw.slice(0, q);
  const search = q === -1 ? '' : raw.slice(q);
  const apiAt = path.indexOf('/api/');
  if (path === '/api') path = '/';
  else if (apiAt !== -1) path = path.slice(apiAt + 4);
  if (!path.startsWith('/')) path = `/${path}`;
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return { path, search };
}

function readQuery(search, params) {
  const query = {};
  if (search) {
    const usp = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    for (const [key, value] of usp) query[key] = value;
  }
  if (params && typeof params === 'object') {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) query[key] = String(value);
    }
  }
  return query;
}

function currentUser(db, req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  const match = /^Bearer\s+demo\.(\d+)\.local$/i.exec(String(header).trim());
  if (!match) return { error: done(401, { error: 'Authentication required' }) };
  const user = db.users.find((row) => row.id === Number(match[1]));
  if (!user) return { error: done(401, { error: 'Invalid or expired token' }) };
  return { user };
}

function tokenFor(user) {
  return `demo.${user.id}.local`;
}

function identityMatches(user, raw) {
  const value = String(raw || '').trim().toLowerCase();
  if (!value) return false;
  return value === String(user.username).toLowerCase() || value === String(user.email || '').toLowerCase();
}

function login(db, body) {
  const username = body.username || body.email;
  if (!username || !body.password) return done(400, { error: 'Username and password required' });
  const user = db.users.find((row) => identityMatches(row, username));
  if (!user || user.password !== String(body.password)) return done(401, { error: 'Invalid credentials' });
  return done(200, { token: tokenFor(user), user: safeUser(user) });
}

function register(db, body) {
  const name = String(body.name || '').trim();
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  if (!name || !username || !password) return done(400, { error: 'Name, username, and password are required' });
  if (password.length < 4) return done(400, { error: 'Password must be at least 4 characters' });
  if (username.length < 3) return done(400, { error: 'Username must be at least 3 characters' });
  const taken = db.users.some((row) => identityMatches(row, username));
  if (taken) return done(409, { error: 'Username already taken' });
  const id = nextId(db);
  const user = {
    id,
    name,
    username: username.toLowerCase(),
    email: username.includes('@') ? username.toLowerCase() : '',
    password,
    avatar: null,
    dob: null,
    height: null,
    weight: null,
    blood_type: null,
    is_admin: 0,
    created_at: new Date().toISOString(),
  };
  db.users.push(user);
  db.settings.push({
    user_id: id,
    theme: 'light',
    notifications_enabled: 1,
    water_goal: 2000,
    reminder_interval: 60,
  });
  return done(201, { token: tokenFor(user), user: safeUser(user) }, true);
}

function updateProfile(db, user, body) {
  if (body.name) user.name = body.name;
  if (body.dob) user.dob = body.dob;
  if (body.height) user.height = Number(body.height);
  if (body.weight) user.weight = Number(body.weight);
  if (body.blood_type) user.blood_type = body.blood_type;
  if (body.avatar) user.avatar = body.avatar;
  return done(200, safeUser(user), true);
}

function listUsers(db, user) {
  if (!user.is_admin) return done(403, { error: 'Admin access required' });
  const users = db.users
    .slice()
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .map((row) => ({
      id: row.id,
      name: row.name,
      username: row.username,
      is_admin: row.is_admin ? 1 : 0,
      created_at: row.created_at,
    }));
  return done(200, users);
}

function deleteUser(db, user, id) {
  if (!user.is_admin) return done(403, { error: 'Admin access required' });
  const targetId = Number(id);
  if (targetId === user.id) return done(400, { error: 'Cannot delete your own account' });
  const drop = (list) => list.filter((row) => row.user_id !== targetId);
  db.water = drop(db.water);
  db.heartRate = drop(db.heartRate);
  db.medications = drop(db.medications);
  db.allergies = drop(db.allergies);
  db.conditions = drop(db.conditions);
  db.contacts = drop(db.contacts);
  db.appointments = drop(db.appointments);
  db.settings = drop(db.settings);
  db.users = db.users.filter((row) => row.id !== targetId);
  return done(200, { success: true }, true);
}

function settingsRow(db, userId) {
  return db.settings.find((row) => row.user_id === userId) || null;
}

function getSettings(db, user) {
  const row = settingsRow(db, user.id);
  if (!row) {
    return done(200, { theme: 'light', notifications_enabled: 1, water_goal: 2000, reminder_interval: 60 });
  }
  return done(200, {
    user_id: row.user_id,
    theme: row.theme,
    notifications_enabled: row.notifications_enabled,
    water_goal: row.water_goal,
    reminder_interval: row.reminder_interval,
  });
}

function putSettings(db, user, body) {
  let row = settingsRow(db, user.id);
  if (!row) {
    row = { user_id: user.id, theme: 'light', notifications_enabled: 1, water_goal: 2000, reminder_interval: 60 };
    db.settings.push(row);
  }
  if (body.theme) row.theme = body.theme;
  if (body.notifications_enabled !== undefined && body.notifications_enabled !== null) {
    row.notifications_enabled = body.notifications_enabled ? 1 : 0;
  }
  if (body.water_goal) row.water_goal = Number(body.water_goal);
  if (body.reminder_interval) row.reminder_interval = Number(body.reminder_interval);
  return done(200, { success: true }, true);
}

function sumWater(db, userId, date) {
  return db.water
    .filter((row) => row.user_id === userId && row.date === date)
    .reduce((sum, row) => sum + Number(row.amount), 0);
}

function waterList(db, user, query) {
  const date = query.date || todayISO();
  const entries = db.water
    .filter((row) => row.user_id === user.id && row.date === date)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const goal = settingsRow(db, user.id)?.water_goal || 2000;
  return done(200, { entries, total: sumWater(db, user.id, date), goal });
}

function waterStats(db, user) {
  const start = shiftDays(-7);
  const totals = new Map();
  for (const row of db.water) {
    if (row.user_id !== user.id || row.date < start) continue;
    totals.set(row.date, (totals.get(row.date) || 0) + Number(row.amount));
  }
  const rows = [...totals.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([date, total]) => ({ date, total }));
  return done(200, rows);
}

function waterCreate(db, user, body) {
  const amount = Number(body.amount) || 250;
  const date = body.date || todayISO();
  const row = {
    id: nextId(db),
    user_id: user.id,
    amount,
    date,
    created_at: new Date().toISOString(),
  };
  db.water.push(row);
  return done(201, { id: row.id, amount, date }, true);
}

function waterDelete(db, user, id) {
  db.water = db.water.filter((row) => !(row.id === Number(id) && row.user_id === user.id));
  return done(200, { success: true }, true);
}

function heartList(db, user, query) {
  const limit = Number.parseInt(query.limit, 10) || 30;
  const rows = db.heartRate
    .filter((row) => row.user_id === user.id)
    .sort((a, b) => (a.recorded_at < b.recorded_at ? 1 : -1))
    .slice(0, limit);
  return done(200, rows);
}

function heartStats(db, user) {
  const start = shiftDays(-30);
  const groups = new Map();
  for (const row of db.heartRate) {
    const date = String(row.recorded_at).slice(0, 10);
    if (row.user_id !== user.id || date < start) continue;
    const bucket = groups.get(date) || [];
    bucket.push(Number(row.bpm));
    groups.set(date, bucket);
  }
  const history = [...groups.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([date, values]) => ({
      date,
      avg_bpm: values.reduce((sum, value) => sum + value, 0) / values.length,
      min_bpm: Math.min(...values),
      max_bpm: Math.max(...values),
    }));
  const latestRow = db.heartRate
    .filter((row) => row.user_id === user.id)
    .sort((a, b) => (a.recorded_at < b.recorded_at ? 1 : -1))[0];
  return done(200, { history, latest: latestRow ? latestRow.bpm : null });
}

function heartCreate(db, user, body) {
  const bpm = Number(body.bpm);
  if (!bpm || bpm < 30 || bpm > 250) return done(400, { error: 'BPM must be between 30 and 250' });
  const row = {
    id: nextId(db),
    user_id: user.id,
    bpm,
    note: body.note || null,
    recorded_at: new Date().toISOString(),
  };
  db.heartRate.push(row);
  return done(201, { id: row.id, bpm, note: row.note, recorded_at: row.recorded_at }, true);
}

function heartUpdate(db, user, id, body) {
  const row = db.heartRate.find((item) => item.id === Number(id) && item.user_id === user.id);
  if (!row) return done(200, { success: true });
  if (body.bpm) {
    const bpm = Number(body.bpm);
    if (bpm < 30 || bpm > 250) return done(400, { error: 'BPM must be between 30 and 250' });
    row.bpm = bpm;
  }
  if (body.note !== undefined) row.note = body.note || null;
  return done(200, { success: true }, true);
}

function heartDelete(db, user, id) {
  db.heartRate = db.heartRate.filter((row) => !(row.id === Number(id) && row.user_id === user.id));
  return done(200, { success: true }, true);
}

function listOwned(list, userId) {
  return list.filter((row) => row.user_id === userId);
}

function medicationCreate(db, user, body) {
  if (!body.name) return done(400, { error: 'Medication name is required' });
  const row = {
    id: nextId(db),
    user_id: user.id,
    name: body.name,
    dosage: body.dosage || null,
    frequency: body.frequency || null,
    time: body.time || null,
    notes: body.notes || null,
    active: 1,
    created_at: new Date().toISOString(),
  };
  db.medications.push(row);
  return done(201, { id: row.id, ...body, active: 1 }, true);
}

function medicationUpdate(db, user, id, body) {
  const row = db.medications.find((item) => item.id === Number(id) && item.user_id === user.id);
  if (!row) return done(200, { success: true });
  if (body.name) row.name = body.name;
  if (body.dosage) row.dosage = body.dosage;
  if (body.frequency) row.frequency = body.frequency;
  if (body.time) row.time = body.time;
  if (body.notes) row.notes = body.notes;
  if (body.active !== undefined && body.active !== null) row.active = body.active ? 1 : 0;
  return done(200, { success: true }, true);
}

function allergyCreate(db, user, body) {
  if (!body.name) return done(400, { error: 'Name is required' });
  const row = {
    id: nextId(db),
    user_id: user.id,
    name: body.name,
    severity: body.severity || 'moderate',
    notes: body.notes || null,
  };
  db.allergies.push(row);
  return done(201, { id: row.id, ...body }, true);
}

function allergyUpdate(db, user, id, body) {
  const row = db.allergies.find((item) => item.id === Number(id) && item.user_id === user.id);
  if (!row) return done(200, { success: true });
  if (body.name) row.name = body.name;
  if (body.severity) row.severity = body.severity;
  if (body.notes) row.notes = body.notes;
  return done(200, { success: true }, true);
}

function conditionCreate(db, user, body) {
  if (!body.name) return done(400, { error: 'Name is required' });
  const row = {
    id: nextId(db),
    user_id: user.id,
    name: body.name,
    diagnosed_date: body.diagnosed_date || null,
    notes: body.notes || null,
  };
  db.conditions.push(row);
  return done(201, { id: row.id, ...body }, true);
}

function conditionUpdate(db, user, id, body) {
  const row = db.conditions.find((item) => item.id === Number(id) && item.user_id === user.id);
  if (!row) return done(200, { success: true });
  if (body.name) row.name = body.name;
  if (body.diagnosed_date) row.diagnosed_date = body.diagnosed_date;
  if (body.notes) row.notes = body.notes;
  return done(200, { success: true }, true);
}

function contactCreate(db, user, body) {
  if (!body.name || !body.phone) return done(400, { error: 'Name and phone required' });
  const row = {
    id: nextId(db),
    user_id: user.id,
    name: body.name,
    phone: body.phone,
    relationship: body.relationship || null,
    is_primary: body.is_primary ? 1 : 0,
  };
  db.contacts.push(row);
  return done(201, { id: row.id, ...body }, true);
}

function contactUpdate(db, user, id, body) {
  const row = db.contacts.find((item) => item.id === Number(id) && item.user_id === user.id);
  if (!row) return done(200, { success: true });
  if (body.name) row.name = body.name;
  if (body.phone) row.phone = body.phone;
  if (body.relationship) row.relationship = body.relationship;
  if (body.is_primary !== undefined) row.is_primary = body.is_primary ? 1 : 0;
  return done(200, { success: true }, true);
}

function contactsFor(db, user) {
  return listOwned(db.contacts, user.id).sort((a, b) => (b.is_primary - a.is_primary) || (a.id - b.id));
}

function appointmentCreate(db, user, body) {
  if (!body.doctor_name || !body.date) return done(400, { error: 'Doctor name and date required' });
  const row = {
    id: nextId(db),
    user_id: user.id,
    doctor_name: body.doctor_name,
    specialty: body.specialty || null,
    date: body.date,
    time: body.time || null,
    notes: body.notes || null,
    status: 'upcoming',
  };
  db.appointments.push(row);
  return done(201, { id: row.id, ...body, status: 'upcoming' }, true);
}

function appointmentUpdate(db, user, id, body) {
  const row = db.appointments.find((item) => item.id === Number(id) && item.user_id === user.id);
  if (!row) return done(200, { success: true });
  if (body.doctor_name) row.doctor_name = body.doctor_name;
  if (body.specialty !== undefined) row.specialty = body.specialty || null;
  if (body.date) row.date = body.date;
  if (body.time !== undefined) row.time = body.time || null;
  if (body.notes !== undefined) row.notes = body.notes || null;
  if (body.status) row.status = body.status;
  return done(200, { success: true }, true);
}

function removeOwned(list, userId, id) {
  return list.filter((row) => !(row.id === Number(id) && row.user_id === userId));
}

function overview(db, user) {
  const today = todayISO();
  const goal = settingsRow(db, user.id)?.water_goal || 2000;
  const waterTotal = sumWater(db, user.id, today);
  const latest = db.heartRate
    .filter((row) => row.user_id === user.id)
    .sort((a, b) => (a.recorded_at < b.recorded_at ? 1 : -1))[0];
  const activeMeds = db.medications.filter((row) => row.user_id === user.id && row.active).length;
  let bmi = null;
  if (user.height && user.weight) bmi = +((user.weight / ((user.height / 100) ** 2)).toFixed(1));

  let streak = 0;
  const cursor = new Date();
  while (streak < 365) {
    const date = localISO(cursor);
    if (sumWater(db, user.id, date) >= goal * 0.7) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }

  const healthScore = Math.min(100, Math.round(
    (waterTotal / goal) * 40 + (latest ? 30 : 0) + (bmi && bmi >= 18.5 && bmi <= 25 ? 30 : 15)
  ));

  return done(200, {
    water: { total: waterTotal, goal },
    heartRate: latest ? latest.bpm : null,
    bmi,
    activeMeds,
    streak,
    healthScore,
  });
}

function weekly(db, user) {
  const start = shiftDays(-7);
  const waterTotals = new Map();
  for (const row of db.water) {
    if (row.user_id !== user.id || row.date < start) continue;
    waterTotals.set(row.date, (waterTotals.get(row.date) || 0) + Number(row.amount));
  }
  const water = [...waterTotals.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([date, total]) => ({ date, total }));

  const groups = new Map();
  for (const row of db.heartRate) {
    const date = String(row.recorded_at).slice(0, 10);
    if (row.user_id !== user.id || date < start) continue;
    const bucket = groups.get(date) || [];
    bucket.push(Number(row.bpm));
    groups.set(date, bucket);
  }
  const heartRate = [...groups.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([date, values]) => ({
      date,
      avg_bpm: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length),
    }));

  return done(200, { water, heartRate });
}

function tips(db, query) {
  let rows = db.tips.slice();
  if (query.category) rows = rows.filter((row) => row.category === query.category);
  for (let i = rows.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  const limit = Number.parseInt(query.limit, 10) || 5;
  return done(200, rows.slice(0, limit));
}

function route(db, method, path, query, body, req) {
  const auth = () => currentUser(db, req);

  if (method === 'POST' && path === '/auth/login') return login(db, body);
  if (method === 'POST' && path === '/auth/register') return register(db, body);

  if (method === 'GET' && path === '/tips') return tips(db, query);

  const session = auth();
  if (session.error) return session.error;
  const user = session.user;

  if (method === 'GET' && path === '/auth/me') return done(200, safeUser(user));
  if (method === 'PUT' && path === '/auth/update') return updateProfile(db, user, body);
  if (method === 'GET' && path === '/auth/users') return listUsers(db, user);

  let match = path.match(/^\/auth\/users\/(\d+)$/);
  if (method === 'DELETE' && match) return deleteUser(db, user, match[1]);

  if (method === 'GET' && path === '/water/stats') return waterStats(db, user);
  if (method === 'GET' && path === '/water') return waterList(db, user, query);
  if (method === 'POST' && path === '/water') return waterCreate(db, user, body);
  match = path.match(/^\/water\/(\d+)$/);
  if (method === 'DELETE' && match) return waterDelete(db, user, match[1]);

  if (method === 'GET' && path === '/heart-rate/stats') return heartStats(db, user);
  if (method === 'GET' && path === '/heart-rate') return heartList(db, user, query);
  if (method === 'POST' && path === '/heart-rate') return heartCreate(db, user, body);
  match = path.match(/^\/heart-rate\/(\d+)$/);
  if (method === 'PUT' && match) return heartUpdate(db, user, match[1], body);
  if (method === 'DELETE' && match) return heartDelete(db, user, match[1]);

  if (method === 'GET' && path === '/medications') return done(200, listOwned(db.medications, user.id));
  if (method === 'POST' && path === '/medications') return medicationCreate(db, user, body);
  match = path.match(/^\/medications\/(\d+)$/);
  if (method === 'PUT' && match) return medicationUpdate(db, user, match[1], body);
  if (method === 'DELETE' && match) {
    db.medications = removeOwned(db.medications, user.id, match[1]);
    return done(200, { success: true }, true);
  }

  if (method === 'GET' && path === '/medical/allergies') return done(200, listOwned(db.allergies, user.id));
  if (method === 'POST' && path === '/medical/allergies') return allergyCreate(db, user, body);
  match = path.match(/^\/medical\/allergies\/(\d+)$/);
  if (method === 'PUT' && match) return allergyUpdate(db, user, match[1], body);
  if (method === 'DELETE' && match) {
    db.allergies = removeOwned(db.allergies, user.id, match[1]);
    return done(200, { success: true }, true);
  }

  if (method === 'GET' && path === '/medical/conditions') return done(200, listOwned(db.conditions, user.id));
  if (method === 'POST' && path === '/medical/conditions') return conditionCreate(db, user, body);
  match = path.match(/^\/medical\/conditions\/(\d+)$/);
  if (method === 'PUT' && match) return conditionUpdate(db, user, match[1], body);
  if (method === 'DELETE' && match) {
    db.conditions = removeOwned(db.conditions, user.id, match[1]);
    return done(200, { success: true }, true);
  }

  if (method === 'GET' && path === '/medical/emergency-contacts') return done(200, contactsFor(db, user));
  if (method === 'POST' && path === '/medical/emergency-contacts') return contactCreate(db, user, body);
  match = path.match(/^\/medical\/emergency-contacts\/(\d+)$/);
  if (method === 'PUT' && match) return contactUpdate(db, user, match[1], body);
  if (method === 'DELETE' && match) {
    db.contacts = removeOwned(db.contacts, user.id, match[1]);
    return done(200, { success: true }, true);
  }

  if (method === 'GET' && path === '/analytics/overview') return overview(db, user);
  if (method === 'GET' && path === '/analytics/weekly') return weekly(db, user);

  if (method === 'GET' && path === '/appointments') {
    const rows = listOwned(db.appointments, user.id).sort((a, b) => (a.date < b.date ? -1 : 1));
    return done(200, rows);
  }
  if (method === 'POST' && path === '/appointments') return appointmentCreate(db, user, body);
  match = path.match(/^\/appointments\/(\d+)$/);
  if (method === 'PUT' && match) return appointmentUpdate(db, user, match[1], body);
  if (method === 'DELETE' && match) {
    db.appointments = removeOwned(db.appointments, user.id, match[1]);
    return done(200, { success: true }, true);
  }

  if (method === 'GET' && path === '/settings') return getSettings(db, user);
  if (method === 'PUT' && path === '/settings') return putSettings(db, user, body);

  return done(404, { error: 'Not found' });
}

export function handleDemoRequest(storage, req = {}) {
  const db = loadDb(storage);
  const method = String(req.method || 'get').toUpperCase();
  const { path, search } = splitRequestUrl(req.url);
  const query = readQuery(search, req.params);
  const body = readBody(req.data);
  const result = route(db, method, path, query, body, req);
  if (result.mutated) saveDb(storage, db);
  return result;
}
