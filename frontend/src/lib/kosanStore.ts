import { useSyncExternalStore } from "react";

export const STORE_KEY = "kosan-store-v1";
export const SESSION_KEY = "kosan-session";

const storeListeners = new Set<() => void>();
let currentStore: KosanStore | undefined;

export type AccountRole = "admin" | "tenant";
export type RoomStatus = "occupied" | "available";

export interface Account {
  id: string;
  username: string;
  password: string;
  role: AccountRole;
  name: string;
}

export interface Profile {
  accountId: string;
  fullName: string;
  phone: string;
  ktp: string;
}

export interface ProfileInput {
  fullName: string;
  phone: string;
  ktp: string;
}

export interface Room {
  id: string;
  number: string;
  floor: number;
  priceMonthly: number;
  facilities: string[];
  status: RoomStatus;
  occupiedBy: string | null;
  leaseId: string | null;
}

export interface Booking {
  id: string;
  accountId: string;
  roomId: string;
  leaseId: string;
  status: "confirmed";
  createdAt: string;
  termMonths: number;
}

export interface Lease {
  id: string;
  accountId: string;
  roomId: string;
  status: "active" | "ended";
  startedAt: string;
  termMonths: number;
  coveredUntil: string;
  nextDueAt: string;
}

export interface Invoice {
  id: string;
  accountId: string;
  leaseId: string;
  periodStart: string;
  periodEnd: string;
  dueAt: string;
  amount: number;
  status: "paid" | "pending";
  paidAt?: string;
}

export interface Payment {
  id: string;
  accountId: string;
  invoiceId: string;
  paidAt: string;
  termMonths: number;
  amount: number;
  method: string;
  status: "confirmed" | "pending";
}

export interface Draft {
  step?: number;
  profile?: ProfileInput;
  roomId?: string;
  moveInDate?: string;
  termMonths?: number;
}

export interface Property {
  name: string;
  ownerName: string;
  ownerPhone: string;
}

export interface KosanStore {
  version: number;
  property: Property;
  accounts: Account[];
  profiles: Profile[];
  rooms: Room[];
  bookings: Booking[];
  leases: Lease[];
  invoices: Invoice[];
  payments: Payment[];
  drafts: Record<string, Draft>;
}

const roomSeed: Room[] = Array.from({ length: 12 }, (_, index) => {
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

function seedStore(): KosanStore {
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

function normalizeStoreShape(
  store: Partial<KosanStore> | null | undefined,
): KosanStore {
  const seed = seedStore();
  const normalized: KosanStore = {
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
  const activeLeases = new Map<string, Lease>(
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

function normalizeRooms(store: KosanStore): KosanStore {
  const legacyRooms: Array<{ no?: string; occupied?: boolean }> | null = (() => {
    try {
      return JSON.parse(localStorage.getItem("kosan-room-status") || "null");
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
        ? {
            ...room,
            status: legacy.occupied ? "occupied" : "available",
          }
        : room;
    }),
  };
}

export function readStore(): KosanStore {
  if (currentStore) return currentStore;
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORE_KEY) || "null",
    ) as Partial<KosanStore> | null;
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

export function writeStore(nextStore: KosanStore): KosanStore {
  currentStore = normalizeStoreShape({ ...nextStore, version: 1 });
  localStorage.setItem(STORE_KEY, JSON.stringify(currentStore));
  notify();
  return currentStore;
}

export function subscribeStore(listener: () => void): () => void {
  readStore();
  storeListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORE_KEY) return;
    try {
      currentStore =
        (JSON.parse(event.newValue || "null") as KosanStore | null) ||
        seedStore();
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

export function useKosanStore(): KosanStore {
  return useSyncExternalStore(subscribeStore, readStore, readStore);
}

export function selectAccount(
  store: KosanStore,
  accountId: string | number | null | undefined,
): Account | null {
  return (
    store.accounts.find(
      (account) => String(account.id) === String(accountId),
    ) || null
  );
}

export function selectProfile(
  store: KosanStore,
  accountId: string | number | null | undefined,
): Profile | null {
  return (
    store.profiles.find(
      (profile) => String(profile.accountId) === String(accountId),
    ) || null
  );
}

export function selectCurrentLease(
  store: KosanStore,
  accountId: string | number | null | undefined,
): Lease | null {
  return (
    store.leases.find(
      (lease) =>
        String(lease.accountId) === String(accountId) &&
        lease.status === "active",
    ) || null
  );
}

export function selectRoom(
  store: KosanStore,
  roomId: string | number | null | undefined,
): Room | null {
  return store.rooms.find((room) => String(room.id) === String(roomId)) || null;
}

export function selectCurrentRoom(
  store: KosanStore,
  accountId: string | number | null | undefined,
): Room | null {
  const lease = selectCurrentLease(store, accountId);
  return lease ? selectRoom(store, lease.roomId) : null;
}

export function selectAvailableRooms(store: KosanStore): Room[] {
  return store.rooms.filter(
    (room) => room.status === "available" && !room.occupiedBy,
  );
}

export function selectCurrentInvoice(
  store: KosanStore,
  accountId: string | number | null | undefined,
): Invoice | null {
  return (
    store.invoices
      .filter(
        (invoice) =>
          String(invoice.accountId) === String(accountId) &&
          invoice.status !== "paid",
      )
      .sort((a, b) => a.periodStart.localeCompare(b.periodStart))[0] || null
  );
}

export type TenantHistoryEntry = Payment & { invoice: Invoice | undefined };

export function selectTenantHistory(
  store: KosanStore,
  accountId: string | number | null | undefined,
): TenantHistoryEntry[] {
  return store.payments
    .filter((payment) => String(payment.accountId) === String(accountId))
    .map((payment) => ({
      ...payment,
      invoice: store.invoices.find(
        (invoice) => invoice.id === payment.invoiceId,
      ),
    }))
    .sort((a, b) => String(b.paidAt).localeCompare(String(a.paidAt)));
}

export function selectDisplayName(
  store: KosanStore,
  accountId: string | number | null | undefined,
): string {
  const account = selectAccount(store, accountId);
  const profile = selectProfile(store, accountId);
  return profile?.fullName || account?.name || account?.username || "Penyewa";
}

export interface AdminTenantRow {
  no: string;
  name: string;
  phone: string;
  ktp: string;
  room: string;
  status: string;
}

export function selectAdminTenants(store: KosanStore): AdminTenantRow[] {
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

export interface AdminPaymentRow {
  name: string;
  date: string;
  type: string;
  amount: string;
  status: string;
  action: string;
}

export function selectAdminPayments(store: KosanStore): AdminPaymentRow[] {
  return store.payments
    .map(
      (payment): AdminPaymentRow => ({
        name: selectDisplayName(store, payment.accountId),
        date: payment.paidAt,
        type: `${payment.termMonths} bulan`,
        amount: formatCurrency(payment.amount),
        status: payment.status === "confirmed" ? "Lunas" : "Diproses",
        action: "Detail",
      }),
    )
    .concat(
      store.profiles
        .filter(
          (profile) =>
            !store.payments.some(
              (payment) => payment.accountId === profile.accountId,
            ),
        )
        .map(
          (profile): AdminPaymentRow => ({
            name: profile.fullName,
            date: "—",
            type: "Bulanan",
            amount: "Rp 500.000",
            status: "Belum",
            action: "Tagih",
          }),
        ),
    );
}

export function formatCurrency(
  value: number | string | null | undefined,
): string {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

export function authenticate(
  username: string,
  password: string,
): Account | null {
  const normalized = username.trim().toLowerCase();
  return (
    readStore().accounts.find(
      (account) =>
        account.username === normalized && account.password === password,
    ) || null
  );
}

export function createTenantAccount({
  username,
  name,
  password,
}: {
  username: string;
  name: string;
  password: string;
}): Account {
  const store = readStore();
  const normalized = username.trim().toLowerCase();
  if (!normalized || !name.trim() || !password)
    throw new Error("Lengkapi semua data akun.");
  if (store.accounts.some((account) => account.username === normalized))
    throw new Error("Username sudah digunakan.");
  const account: Account = {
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
}: {
  username?: string;
  name?: string;
  password?: string;
} = {}): Account {
  const store = readStore();
  const requestedUsername = username.trim().toLowerCase();
  const baseUsername =
    requestedUsername || `tamu-${Date.now().toString().slice(-6)}`;
  const normalized = store.accounts.some(
    (account) => account.username === baseUsername,
  )
    ? `${baseUsername}-${Math.floor(Math.random() * 90 + 10)}`
    : baseUsername;
  const account: Account = {
    id: `acct-${Date.now()}`,
    username: normalized,
    password: password || "demo1234",
    role: "tenant",
    name: name.trim() || "Penyewa Demo",
  };
  writeStore({ ...store, accounts: [...store.accounts, account] });
  return account;
}

export function updateTenantProfile(
  accountId: string,
  profile: ProfileInput,
): KosanStore {
  const store = readStore();
  const nextProfile: Profile = {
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

export type ToggleRoomResult =
  | { ok: true; store: KosanStore }
  | { ok: false; store: KosanStore; message: string };

export function toggleRoom(roomId: string | number): ToggleRoomResult {
  const store = readStore();
  const room = selectRoom(store, roomId);
  if (!room || room.leaseId)
    return {
      ok: false,
      store,
      message: "Kamar dengan sewa aktif tidak dapat diubah.",
    };
  const nextRooms = store.rooms.map((item) =>
    String(item.id) === String(roomId)
      ? {
          ...item,
          status:
            item.status === "available"
              ? ("occupied" as RoomStatus)
              : ("available" as RoomStatus),
          occupiedBy: null,
        }
      : item,
  );
  return { ok: true, store: writeStore({ ...store, rooms: nextRooms }) };
}

export function selectDraft(
  store: KosanStore,
  accountId: string | number | null | undefined,
): Draft | null {
  return store.drafts?.[String(accountId)] || null;
}

export function saveDraft(
  accountId: string | number,
  draft: Partial<Draft>,
): KosanStore {
  const store = readStore();
  const key = String(accountId);
  return writeStore({
    ...store,
    drafts: {
      ...store.drafts,
      [key]: { ...store.drafts[key], ...draft },
    },
  });
}

export function clearDraft(accountId: string | number): KosanStore {
  const store = readStore();
  const drafts = { ...store.drafts };
  delete drafts[String(accountId)];
  return writeStore({ ...store, drafts });
}

function dateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addMonths(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}

function previousDay(date: Date): Date {
  const next = new Date(date);
  next.setDate(next.getDate() - 1);
  return next;
}

export interface CommitBookingInput {
  accountId: string | number;
  profile?: ProfileInput | null;
  roomId: string;
  termMonths: number | string;
  moveInDate?: string;
}

export function commitBooking({
  accountId,
  profile: bookingProfile,
  roomId,
  termMonths,
  moveInDate,
}: CommitBookingInput): KosanStore {
  const store = readStore();
  const accountKey = String(accountId);
  const existingBooking = store.bookings.find(
    (booking) =>
      String(booking.accountId) === accountKey &&
      booking.roomId === roomId &&
      booking.status === "confirmed",
  );
  if (existingBooking) return store;
  const account = selectAccount(store, accountKey);
  const profile = bookingProfile || selectProfile(store, accountKey);
  const room = selectRoom(store, roomId);
  if (!account || account.role !== "tenant")
    throw new Error("Akun tidak dapat memesan kamar.");
  if (
    !profile?.fullName?.trim() ||
    !profile.phone?.trim() ||
    !profile.ktp?.trim()
  )
    throw new Error("Lengkapi data diri terlebih dahulu.");
  if (selectCurrentLease(store, accountKey))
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
  const nonce = `${Date.now()}-${accountKey}-${roomId}`;
  const leaseId = `lease-${nonce}`;
  const paidInvoiceId = `invoice-${nonce}`;
  const nextInvoiceId = `invoice-${nonce}-next`;
  const paymentId = `payment-${nonce}`;
  const lease: Lease = {
    id: leaseId,
    accountId: accountKey,
    roomId,
    status: "active",
    startedAt: dateOnly(now),
    termMonths: months,
    coveredUntil: dateOnly(coveredUntil),
    nextDueAt: dateOnly(nextStart),
  };
  const normalizedProfile: Profile = {
    accountId: accountKey,
    fullName: profile.fullName.trim(),
    phone: profile.phone.trim(),
    ktp: profile.ktp.trim(),
  };
  const nextProfiles = store.profiles.some(
    (item) => item.accountId === accountKey,
  )
    ? store.profiles.map((item) =>
        item.accountId === accountKey ? normalizedProfile : item,
      )
    : [...store.profiles, normalizedProfile];
  const nextAccounts = store.accounts.map((item) =>
    item.id === accountKey
      ? { ...item, name: normalizedProfile.fullName }
      : item,
  );
  const paidInvoice: Invoice = {
    id: paidInvoiceId,
    accountId: accountKey,
    leaseId,
    periodStart: dateOnly(now),
    periodEnd: dateOnly(coveredUntil),
    dueAt: dateOnly(now),
    amount: room.priceMonthly * months,
    status: "paid",
    paidAt: dateOnly(now),
  };
  const nextInvoice: Invoice = {
    id: nextInvoiceId,
    accountId: accountKey,
    leaseId,
    periodStart: dateOnly(nextStart),
    periodEnd: dateOnly(nextEnd),
    dueAt: dateOnly(nextStart),
    amount: room.priceMonthly,
    status: "pending",
  };
  const payment: Payment = {
    id: paymentId,
    accountId: accountKey,
    invoiceId: paidInvoiceId,
    paidAt: dateOnly(now),
    termMonths: months,
    amount: room.priceMonthly * months,
    method: "transfer-demo",
    status: "confirmed",
  };
  const booking: Booking = {
    id: `booking-${nonce}`,
    accountId: accountKey,
    roomId,
    leaseId,
    status: "confirmed",
    createdAt: dateOnly(now),
    termMonths: months,
  };
  const drafts = { ...store.drafts };
  delete drafts[accountKey];
  return writeStore({
    ...store,
    accounts: nextAccounts,
    profiles: nextProfiles,
    rooms: store.rooms.map((item) =>
      item.id === roomId
        ? { ...item, status: "occupied", occupiedBy: accountKey, leaseId }
        : item,
    ),
    bookings: [...store.bookings, booking],
    leases: [...store.leases, lease],
    invoices: [...store.invoices, paidInvoice, nextInvoice],
    payments: [...store.payments, payment],
    drafts,
  });
}
