import { useSyncExternalStore } from "react";

const STORE_KEY = "kosan-store-v1";
const SESSION_KEY = "kosan-session";
const storeListeners = new Set();
let currentStore;

const roomSeed = Array.from({ length: 12 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  const initiallyOccupied = [
    "01",
    "02",
    "04",
    "06",
    "07",
    "09",
    "10",
    "11",
    "12",
  ].includes(number);
  return {
    id: `room-${number}`,
    number,
    floor: index < 6 ? 1 : 2,
    priceMonthly: 500000,
    facilities: ["Tempat tidur", "Lemari", "Meja"],
    status: initiallyOccupied ? "occupied" : "available",
    occupiedBy: number === "04" ? "acct-ahmad" : null,
    leaseId: number === "04" ? "lease-ahmad" : null,
  };
});

function seedStore() {
  return {
    version: 1,
    property: {
      name: "Kosan H. Dadang",
      ownerName: "Pak Dadang",
      ownerPhone: "085123456789",
    },
    accounts: [
      {
        id: "acct-admin",
        username: "admin",
        password: "admin123",
        role: "admin",
        name: "Pak Dadang",
      },
      {
        id: "acct-ahmad",
        username: "ahmad",
        password: "ahmad123",
        role: "tenant",
        name: "Ahmad Syah",
      },
      {
        id: "acct-siti",
        username: "siti",
        password: "siti123",
        role: "tenant",
        name: "Siti",
      },
    ],
    profiles: [
      {
        accountId: "acct-ahmad",
        fullName: "Ahmad Syahputra",
        phone: "085123456789",
        ktp: "47292749748392",
      },
    ],
    rooms: roomSeed,
    bookings: [],
    leases: [
      {
        id: "lease-ahmad",
        accountId: "acct-ahmad",
        roomId: "room-04",
        status: "active",
        startedAt: "2026-05-01",
        termMonths: 1,
        coveredUntil: "2026-05-31",
        nextDueAt: "2026-06-01",
      },
    ],
    invoices: [
      {
        id: "invoice-ahmad-may",
        accountId: "acct-ahmad",
        leaseId: "lease-ahmad",
        periodStart: "2026-05-01",
        periodEnd: "2026-05-31",
        dueAt: "2026-05-05",
        amount: 500000,
        status: "paid",
        paidAt: "2026-05-01",
      },
      {
        id: "invoice-ahmad-june",
        accountId: "acct-ahmad",
        leaseId: "lease-ahmad",
        periodStart: "2026-06-01",
        periodEnd: "2026-06-30",
        dueAt: "2026-06-05",
        amount: 500000,
        status: "pending",
      },
    ],
    payments: [
      {
        id: "payment-ahmad-may",
        accountId: "acct-ahmad",
        invoiceId: "invoice-ahmad-may",
        paidAt: "2026-05-01",
        termMonths: 1,
        amount: 500000,
        method: "transfer-demo",
        status: "confirmed",
      },
    ],
    drafts: {},
  };
}

function normalizeStoreShape(store) {
  const seed = seedStore();
  const normalized = {
    ...seed,
    ...store,
    property: { ...seed.property, ...(store?.property || {}) },
    accounts: Array.isArray(store?.accounts) ? store.accounts : seed.accounts,
    profiles: Array.isArray(store?.profiles) ? store.profiles : [],
    rooms: Array.isArray(store?.rooms) ? store.rooms : seed.rooms,
    bookings: Array.isArray(store?.bookings) ? store.bookings : [],
    leases: Array.isArray(store?.leases) ? store.leases : [],
    invoices: Array.isArray(store?.invoices) ? store.invoices : [],
    payments: Array.isArray(store?.payments) ? store.payments : [],
    drafts:
      store?.drafts && typeof store.drafts === "object" ? store.drafts : {},
  };
  const activeLeases = new Map(
    normalized.leases
      .filter((lease) => lease.status === "active")
      .map((lease) => [lease.roomId, lease]),
  );
  normalized.rooms = normalized.rooms.map((room) => {
    const lease = activeLeases.get(room.id);
    return lease
      ? {
          ...room,
          status: "occupied",
          occupiedBy: lease.accountId,
          leaseId: lease.id,
        }
      : room;
  });
  return normalized;
}

function notify() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new CustomEvent("kosan-store-change"));
  else storeListeners.forEach((listener) => listener());
}

function normalizeRooms(store) {
  const legacyRooms = (() => {
    try {
      return JSON.parse(localStorage.getItem("kosan-room-status"));
    } catch {
      return null;
    }
  })();
  if (!Array.isArray(legacyRooms)) return store;
  return {
    ...store,
    rooms: store.rooms.map((room) => {
      const legacy = legacyRooms.find((item) => item.no === room.number);
      return legacy
        ? { ...room, status: legacy.occupied ? "occupied" : "available" }
        : room;
    }),
  };
}

export function readStore() {
  if (currentStore) return currentStore;
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    currentStore =
      saved?.version === 1
        ? normalizeStoreShape(saved)
        : normalizeRooms(seedStore());
  } catch {
    currentStore = seedStore();
  }
  currentStore = normalizeStoreShape(currentStore);
  localStorage.setItem(STORE_KEY, JSON.stringify(currentStore));
  return currentStore;
}

export function writeStore(nextStore) {
  currentStore = normalizeStoreShape({ ...nextStore, version: 1 });
  localStorage.setItem(STORE_KEY, JSON.stringify(currentStore));
  notify();
  return currentStore;
}

export function subscribeStore(listener) {
  readStore();
  storeListeners.add(listener);
  const onStorage = (event) => {
    if (event.key !== STORE_KEY) return;
    try {
      currentStore = JSON.parse(event.newValue) || seedStore();
    } catch {
      currentStore = seedStore();
    }
    listener();
  };
  const onCustom = () => listener();
  window.addEventListener("storage", onStorage);
  window.addEventListener("kosan-store-change", onCustom);
  return () => {
    storeListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("kosan-store-change", onCustom);
  };
}

export function useKosanStore() {
  return useSyncExternalStore(subscribeStore, readStore, readStore);
}

export function selectAccount(store, accountId) {
  return store.accounts.find((account) => account.id === accountId) || null;
}
export function selectProfile(store, accountId) {
  return (
    store.profiles.find((profile) => profile.accountId === accountId) || null
  );
}
export function selectCurrentLease(store, accountId) {
  return (
    store.leases.find(
      (lease) => lease.accountId === accountId && lease.status === "active",
    ) || null
  );
}
export function selectRoom(store, roomId) {
  return store.rooms.find((room) => room.id === roomId) || null;
}
export function selectCurrentRoom(store, accountId) {
  const lease = selectCurrentLease(store, accountId);
  return lease ? selectRoom(store, lease.roomId) : null;
}
export function selectAvailableRooms(store) {
  return store.rooms.filter(
    (room) => room.status === "available" && !room.occupiedBy,
  );
}
export function selectCurrentInvoice(store, accountId) {
  return (
    store.invoices
      .filter(
        (invoice) =>
          invoice.accountId === accountId && invoice.status !== "paid",
      )
      .sort((a, b) => a.periodStart.localeCompare(b.periodStart))[0] || null
  );
}
export function selectTenantHistory(store, accountId) {
  return store.payments
    .filter((payment) => payment.accountId === accountId)
    .map((payment) => ({
      ...payment,
      invoice: store.invoices.find(
        (invoice) => invoice.id === payment.invoiceId,
      ),
    }))
    .sort((a, b) => String(b.paidAt).localeCompare(String(a.paidAt)));
}
export function selectDisplayName(store, accountId) {
  const account = selectAccount(store, accountId);
  const profile = selectProfile(store, accountId);
  return profile?.fullName || account?.name || account?.username || "Penyewa";
}
export function selectAdminTenants(store) {
  return store.profiles.map((profile, index) => {
    const room = selectCurrentRoom(store, profile.accountId);
    return {
      no: String(index + 1).padStart(2, "0"),
      name: profile.fullName,
      phone: profile.phone,
      ktp: profile.ktp,
      room: room?.number || "-",
      status: room ? "Aktif" : "Belum pesan",
    };
  });
}
export function selectAdminPayments(store) {
  return store.payments
    .map((payment) => ({
      name: selectDisplayName(store, payment.accountId),
      date: payment.paidAt,
      type: `${payment.termMonths} bulan`,
      amount: formatCurrency(payment.amount),
      status: payment.status === "confirmed" ? "Lunas" : "Diproses",
      action: "Detail",
    }))
    .concat(
      store.profiles
        .filter(
          (profile) =>
            !store.payments.some(
              (payment) => payment.accountId === profile.accountId,
            ),
        )
        .map((profile) => ({
          name: profile.fullName,
          date: "—",
          type: "Bulanan",
          amount: "Rp 500.000",
          status: "Belum",
          action: "Tagih",
        })),
    );
}
export function formatCurrency(value) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

export function authenticate(username, password) {
  const normalized = username.trim().toLowerCase();
  return (
    readStore().accounts.find(
      (account) =>
        account.username === normalized && account.password === password,
    ) || null
  );
}
export function createTenantAccount({ username, name, password }) {
  const store = readStore();
  const normalized = username.trim().toLowerCase();
  if (!normalized || !name.trim() || !password)
    throw new Error("Lengkapi semua data akun.");
  if (store.accounts.some((account) => account.username === normalized))
    throw new Error("Username sudah digunakan.");
  const account = {
    id: `acct-${Date.now()}`,
    username: normalized,
    password,
    role: "tenant",
    name: name.trim(),
  };
  writeStore({ ...store, accounts: [...store.accounts, account] });
  return account;
}
export function createDemoTenantAccount({
  username = "",
  name = "",
  password = "",
} = {}) {
  const store = readStore();
  const requestedUsername = username.trim().toLowerCase();
  const baseUsername =
    requestedUsername || `tamu-${Date.now().toString().slice(-6)}`;
  const normalized = store.accounts.some(
    (account) => account.username === baseUsername,
  )
    ? `${baseUsername}-${Math.floor(Math.random() * 90 + 10)}`
    : baseUsername;
  const account = {
    id: `acct-${Date.now()}`,
    username: normalized,
    password: password || "demo1234",
    role: "tenant",
    name: name.trim() || "Penyewa Demo",
  };
  writeStore({ ...store, accounts: [...store.accounts, account] });
  return account;
}
export function updateTenantProfile(accountId, profile) {
  const store = readStore();
  const nextProfile = {
    accountId,
    fullName: profile.fullName.trim(),
    phone: profile.phone.trim(),
    ktp: profile.ktp.trim(),
  };
  const profiles = store.profiles.some((item) => item.accountId === accountId)
    ? store.profiles.map((item) =>
        item.accountId === accountId ? nextProfile : item,
      )
    : [...store.profiles, nextProfile];
  const accounts = store.accounts.map((account) =>
    account.id === accountId
      ? { ...account, name: nextProfile.fullName }
      : account,
  );
  return writeStore({ ...store, profiles, accounts });
}
export function toggleRoom(roomId) {
  const store = readStore();
  const room = selectRoom(store, roomId);
  if (!room || room.leaseId)
    return {
      ok: false,
      store,
      message: "Kamar dengan sewa aktif tidak dapat diubah.",
    };
  const nextRooms = store.rooms.map((item) =>
    item.id === roomId
      ? {
          ...item,
          status: item.status === "available" ? "occupied" : "available",
          occupiedBy: null,
        }
      : item,
  );
  return { ok: true, store: writeStore({ ...store, rooms: nextRooms }) };
}
export function selectDraft(store, accountId) {
  return store.drafts?.[accountId] || null;
}
export function saveDraft(accountId, draft) {
  const store = readStore();
  return writeStore({
    ...store,
    drafts: {
      ...store.drafts,
      [accountId]: { ...store.drafts[accountId], ...draft },
    },
  });
}
export function clearDraft(accountId) {
  const store = readStore();
  const drafts = { ...store.drafts };
  delete drafts[accountId];
  return writeStore({ ...store, drafts });
}

function dateOnly(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function addMonths(date, months) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}
function previousDay(date) {
  const next = new Date(date);
  next.setDate(next.getDate() - 1);
  return next;
}
export function commitBooking({
  accountId,
  profile: bookingProfile,
  roomId,
  termMonths,
  moveInDate,
}) {
  const store = readStore();
  const existingBooking = store.bookings.find(
    (booking) =>
      booking.accountId === accountId &&
      booking.roomId === roomId &&
      booking.status === "confirmed",
  );
  if (existingBooking) return store;
  const account = selectAccount(store, accountId);
  const profile = bookingProfile || selectProfile(store, accountId);
  const room = selectRoom(store, roomId);
  if (!account || account.role !== "tenant")
    throw new Error("Akun tidak dapat memesan kamar.");
  if (
    !profile?.fullName?.trim() ||
    !profile.phone?.trim() ||
    !profile.ktp?.trim()
  )
    throw new Error("Lengkapi data diri terlebih dahulu.");
  if (selectCurrentLease(store, accountId))
    throw new Error("Akun ini sudah memiliki kamar aktif.");
  if (!room || room.status !== "available" || room.occupiedBy)
    throw new Error("Kamar tersebut baru saja dipesan. Pilih kamar lain.");
  const months = Number(termMonths) === 3 ? 3 : 1;
  const parsedMoveInDate = moveInDate
    ? new Date(`${moveInDate}T12:00:00`)
    : null;
  const now =
    parsedMoveInDate && !Number.isNaN(parsedMoveInDate.getTime())
      ? parsedMoveInDate
      : new Date();
  const coveredUntil = previousDay(addMonths(now, months));
  const nextStart = addMonths(now, months);
  const nextEnd = previousDay(addMonths(nextStart, 1));
  const nonce = `${Date.now()}-${accountId}-${roomId}`;
  const leaseId = `lease-${nonce}`;
  const paidInvoiceId = `invoice-${nonce}`;
  const nextInvoiceId = `invoice-${nonce}-next`;
  const paymentId = `payment-${nonce}`;
  const lease = {
    id: leaseId,
    accountId,
    roomId,
    status: "active",
    startedAt: dateOnly(now),
    termMonths: months,
    coveredUntil: dateOnly(coveredUntil),
    nextDueAt: dateOnly(nextStart),
  };
  const normalizedProfile = {
    accountId,
    fullName: profile.fullName.trim(),
    phone: profile.phone.trim(),
    ktp: profile.ktp.trim(),
  };
  const nextProfiles = store.profiles.some(
    (item) => item.accountId === accountId,
  )
    ? store.profiles.map((item) =>
        item.accountId === accountId ? normalizedProfile : item,
      )
    : [...store.profiles, normalizedProfile];
  const nextAccounts = store.accounts.map((item) =>
    item.id === accountId
      ? { ...item, name: normalizedProfile.fullName }
      : item,
  );
  const paidInvoice = {
    id: paidInvoiceId,
    accountId,
    leaseId,
    periodStart: dateOnly(now),
    periodEnd: dateOnly(coveredUntil),
    dueAt: dateOnly(now),
    amount: room.priceMonthly * months,
    status: "paid",
    paidAt: dateOnly(now),
  };
  const nextInvoice = {
    id: nextInvoiceId,
    accountId,
    leaseId,
    periodStart: dateOnly(nextStart),
    periodEnd: dateOnly(nextEnd),
    dueAt: dateOnly(nextStart),
    amount: room.priceMonthly,
    status: "pending",
  };
  const payment = {
    id: paymentId,
    accountId,
    invoiceId: paidInvoiceId,
    paidAt: dateOnly(now),
    termMonths: months,
    amount: room.priceMonthly * months,
    method: "transfer-demo",
    status: "confirmed",
  };
  const booking = {
    id: `booking-${nonce}`,
    accountId,
    roomId,
    leaseId,
    status: "confirmed",
    createdAt: dateOnly(now),
    termMonths: months,
  };
  const drafts = { ...store.drafts };
  delete drafts[accountId];
  return writeStore({
    ...store,
    accounts: nextAccounts,
    profiles: nextProfiles,
    rooms: store.rooms.map((item) =>
      item.id === roomId
        ? { ...item, status: "occupied", occupiedBy: accountId, leaseId }
        : item,
    ),
    bookings: [...store.bookings, booking],
    leases: [...store.leases, lease],
    invoices: [...store.invoices, paidInvoice, nextInvoice],
    payments: [...store.payments, payment],
    drafts,
  });
}

export { STORE_KEY, SESSION_KEY };
