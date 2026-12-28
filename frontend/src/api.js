// ===== api.js: FRONTEND-ONLY version =====
// There is no server. Data is saved in this browser (localStorage).
// The rest of the app still calls api(path, options), so a real backend can be plugged back in here later.
// Demo only: accounts and admin checks in the browser are NOT secure.
import { SEED_BOOKS, DEMO_ADMIN } from "./data";

export const BRAND = "NatShelf";
const TK = "campusshelf_token";
const DB = "campusshelf_data_v2";

export const getToken = () => {
  try { return localStorage.getItem(TK); } catch { return null; }
};
export const setToken = (t) => {
  try { t ? localStorage.setItem(TK, t) : localStorage.removeItem(TK); } catch {}
};

export const etb = (n) => `${Number(n).toLocaleString()} ETB`;
export const todayStr = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" });
export const addDays = (d, n) =>
  new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a, b) =>
  Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const assetUrl = (u) => u;
export const EDIT_SECONDS = 30 * 60; // how long a new order can still be changed

// ---------- storage ----------
const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(DB));
    if (saved) return saved;
  } catch {}
  return { books: SEED_BOOKS, users: [DEMO_ADMIN], bookings: [], nextId: 100 };
};
const save = (db) => {
  try {
    localStorage.setItem(DB, JSON.stringify(db));
  } catch {
    throw new Error("Browser storage is full or blocked. Try a smaller cover image.");
  }
};

// ---------- helpers ----------
const fail = (message) => { throw new Error(message); };
const clean = (x) => (x ?? "").toString().trim();
const cleanPhone = (x) => clean(x).replace(/[\s-]/g, "");
const HOLDS = ["confirmed", "active"]; // only these use up a copy
const used = (db, bookId, start, end, skip) =>
  db.bookings.filter((k) => k.book_id === bookId && k.id !== skip && HOLDS.includes(k.status) && k.start_date < end && k.end_date > start).length;
const withStock = (db, b, start = todayStr(), end = addDays(start, 1)) => ({ ...b, available_copies: Math.max(0, b.total_copies - used(db, b.id, start, end)) });
const withBook = (db, k) => {
  const b = db.books.find((x) => x.id === k.book_id);
  return { ...k, title: b?.title, author: b?.author };
};
const publicUser = ({ password, ...u }) => u;
const session = (u) => ({ token: String(u.id), user: publicUser(u) });
const currentUser = (db) => db.users.find((u) => String(u.id) === getToken()) || fail("Please sign in to continue");
const needAdmin = (db) => currentUser(db).role === "admin" || fail("Admin access required");

const checkBook = (body) => {
  const b = {
    title: clean(body.title),
    author: clean(body.author),
    description: clean(body.description),
    subject: clean(body.subject),
    course_code: clean(body.course_code) || null,
    cover_image: clean(body.cover_image) || null,
    total_copies: Number(body.total_copies),
    daily_price: Number(body.daily_price),
    condition: clean(body.condition) || "Good",
  };
  if (!b.title || !b.author || !b.subject) fail("Title, author and category are required");
  if (!Number.isInteger(b.total_copies) || b.total_copies < 0) fail("Copies must be a whole number, 0 or more");
  if (!(b.daily_price >= 0)) fail("Enter a valid daily price");
  return b;
};

const NEXT = { pending: ["confirmed", "cancelled"], confirmed: ["active", "cancelled"], active: ["returned"] };

// ---------- "routes" ----------
export async function api(path, { method = "GET", body } = {}) {
  const db = load();
  const [route, query] = path.split("?");
  const q = new URLSearchParams(query);
  const id = Number(route.match(/\/(\d+)/)?.[1]);
  const key = `${method} ${route.replace(/\/\d+/, "/:id")}`;

  switch (key) {
    case "POST /auth/register": {
      const name = clean(body.name), email = clean(body.email).toLowerCase(), phone = cleanPhone(body.phone);
      if (!name) fail("Enter your name");
      if (phone && !/^\+?\d{9,15}$/.test(phone)) fail("Enter a valid phone number");
      if ((body.password || "").length < 8) fail("Password must be at least 8 characters");
      if (body.password !== body.confirmPassword) fail("Passwords do not match");
      if (db.users.some((u) => u.email === email)) fail("An account with this email already exists");
      const user = { id: db.nextId++, name, email, phone, role: "user", password: body.password };
      db.users.push(user);
      save(db);
      return session(user);
    }
    case "POST /auth/login": {
      const email = clean(body.email).toLowerCase();
      const user = db.users.find((u) => u.email === email && u.password === body.password);
      return user ? session(user) : fail("Incorrect email or password");
    }
    case "GET /auth/me":
      return { user: publicUser(currentUser(db)) };

    case "GET /books":
      return db.books.map((b) => withStock(db, b));
    case "GET /books/:id": {
      const book = db.books.find((b) => b.id === id) || fail("Book not found");
      return withStock(db, book, q.get("start") || undefined, q.get("end") || undefined);
    }
    case "POST /books": {
      needAdmin(db);
      const book = { ...checkBook(body), id: db.nextId++, created_at: new Date().toISOString() };
      db.books.unshift(book);
      save(db);
      return book;
    }
    case "PUT /books/:id": {
      needAdmin(db);
      const i = db.books.findIndex((b) => b.id === id);
      if (i < 0) fail("Book not found");
      const next = checkBook(body);
      // never drop below the copies already promised on any date
      const holds = db.bookings.filter((k) => k.book_id === id && HOLDS.includes(k.status));
      const peak = Math.max(0, ...holds.map((k) => used(db, id, k.start_date, addDays(k.start_date, 1))));
      if (next.total_copies < peak) fail(`At least ${peak} copies are already reserved during overlapping dates`);
      db.books[i] = { ...db.books[i], ...next };
      save(db);
      return db.books[i];
    }
    case "DELETE /books/:id":
      needAdmin(db);
      if (db.bookings.some((k) => k.book_id === id)) fail("This book has booking history and cannot be deleted. Set its copies to 0 instead.");
      db.books = db.books.filter((b) => b.id !== id);
      save(db);
      return {};

    case "POST /bookings": {
      const user = currentUser(db);
      const book = db.books.find((b) => b.id === Number(body.book_id)) || fail("Book not found");
      const name = clean(body.customer_name), phone = cleanPhone(body.phone_number);
      const { start_date, end_date } = body;
      if (!name) fail("Enter your name");
      if (!/^\+?\d{9,15}$/.test(phone)) fail("Enter a valid phone number");
      const block = clean(body.block), dorm_number = clean(body.dorm_number);
      if (!block || !dorm_number) fail("Enter your block and dorm number");
      if (start_date < todayStr()) fail("Start date cannot be in the past");
      if (!(end_date > start_date)) fail("Return date must be after start date");
      if (used(db, book.id, start_date, end_date) >= book.total_copies) fail("No copies available for the selected dates");
      const booking = {
        id: db.nextId++,
        booking_reference: "BK-" + Math.random().toString(36).slice(2, 10).toUpperCase(),
        book_id: book.id,
        user_id: user.id,
        customer_name: name,
        phone_number: phone,
        email: clean(body.email) || null,
        block,
        dorm_number,
        start_date,
        end_date,
        total_price: daysBetween(start_date, end_date) * book.daily_price,
        status: "pending",
        created_at: Date.now(),
      };
      db.bookings.unshift(booking);
      save(db);
      return booking;
    }
    case "PATCH /bookings/:id": {
      const user = currentUser(db);
      const k = db.bookings.find((x) => x.id === id && x.user_id === user.id) || fail("Booking not found");
      if (k.status !== "pending" || !(Date.now() - k.created_at <= EDIT_SECONDS * 1000)) fail(k.status !== "pending" ? "This order can no longer be edited because it is " + k.status : "The time to edit this order has ended");
      const book = db.books.find((b) => b.id === k.book_id) || fail("Book not found");
      const phone = cleanPhone(body.phone_number), block = clean(body.block), dorm_number = clean(body.dorm_number);
      const { start_date, end_date } = body;
      if (!/^\+?\d{9,15}$/.test(phone)) fail("Enter a valid phone number");
      if (!block || !dorm_number) fail("Enter your block and dorm number");
      if (!start_date || start_date < todayStr()) fail("Start date cannot be in the past");
      if (!(end_date > start_date)) fail("Return date must be after start date");
      if (used(db, book.id, start_date, end_date, k.id) >= book.total_copies) fail("No copies available for the selected dates");
      Object.assign(k, { phone_number: phone, block, dorm_number, start_date, end_date, total_price: daysBetween(start_date, end_date) * book.daily_price });
      save(db);
      return k;
    }
    case "GET /bookings/mine": {
      const user = currentUser(db);
      return db.bookings.filter((k) => k.user_id === user.id).map((k) => withBook(db, k));
    }
    case "GET /bookings/lookup": {
      const k = db.bookings.find((x) => x.booking_reference === clean(q.get("ref")).toUpperCase() && x.phone_number === cleanPhone(q.get("phone")));
      return k ? withBook(db, k) : fail("No booking matches that reference and phone number");
    }

    case "GET /admin/bookings":
      needAdmin(db);
      return db.bookings.map((k) => withBook(db, k));
    case "GET /admin/stats": {
      needAdmin(db);
      const today = todayStr();
      const total = db.books.reduce((n, b) => n + b.total_copies, 0);
      const occupied = db.bookings.filter((k) => HOLDS.includes(k.status) && k.start_date <= today && k.end_date > today).length;
      return {
        total_books: db.books.length,
        available_copies: Math.max(0, total - occupied),
        occupied_today: occupied,
        pending: db.bookings.filter((k) => k.status === "pending").length,
        active: db.bookings.filter((k) => k.status === "active").length,
        revenue: db.bookings.filter((k) => ["active", "returned"].includes(k.status)).reduce((n, k) => n + k.total_price, 0),
      };
    }
    case "PATCH /admin/bookings/:id/status": {
      needAdmin(db);
      const k = db.bookings.find((x) => x.id === id) || fail("Booking not found");
      if (!NEXT[k.status]?.includes(body.status)) fail(`Cannot change ${k.status} to ${body.status}`);
      if (body.status === "confirmed") {
        const book = db.books.find((b) => b.id === k.book_id);
        if (used(db, k.book_id, k.start_date, k.end_date, k.id) >= book.total_copies) fail("No free copy for these dates");
      }
      k.status = body.status;
      save(db);
      return k;
    }
    default:
      return fail("Not found");
  }
}
