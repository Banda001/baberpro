import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import type { UserProfile, Shop, Booking, Customer } from "./types";

// Users
export async function createUserProfile(uid: string, data: Omit<UserProfile, "id">) {
  await setDoc(doc(db, "users", uid), {
    ...data,
    createdAt: Timestamp.now(),
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as UserProfile;
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>) {
  await updateDoc(doc(db, "users", uid), data);
}

// Shops
export async function getShopByOwner(ownerId: string): Promise<Shop | null> {
  const q = query(collection(db, "shops"), where("ownerId", "==", ownerId));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Shop;
}

export async function getShopById(shopId: string): Promise<Shop | null> {
  const snap = await getDoc(doc(db, "shops", shopId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Shop;
}

export async function createShop(data: Omit<Shop, "id">): Promise<string> {
  const ref = await addDoc(collection(db, "shops"), {
    ...data,
    createdAt: Timestamp.now(),
  });
  return ref.id;
}

export async function updateShop(shopId: string, data: Partial<Shop>) {
  await updateDoc(doc(db, "shops", shopId), data);
}

// Bookings
export async function getBookingsByShop(shopId: string): Promise<Booking[]> {
  const q = query(
    collection(db, "bookings"),
    where("shopId", "==", shopId),
    orderBy("datetime", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as unknown as Booking));
}

export async function getTodayBookings(shopId: string): Promise<Booking[]> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const q = query(
    collection(db, "bookings"),
    where("shopId", "==", shopId),
    where("datetime", ">=", Timestamp.fromDate(start)),
    where("datetime", "<=", Timestamp.fromDate(end))
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as unknown as Booking));
}

export async function createBooking(data: Omit<Booking, "id">): Promise<string> {
  const ref = await addDoc(collection(db, "bookings"), {
    ...data,
    datetime: Timestamp.fromDate(new Date(data.datetime)),
  });
  return ref.id;
}

export async function updateBookingStatus(
  bookingId: string,
  status: Booking["status"]
) {
  await updateDoc(doc(db, "bookings", bookingId), { status });
}

// Customers
export async function getCustomersByShop(shopId: string): Promise<Customer[]> {
  const q = query(collection(db, "customers"), where("shopId", "==", shopId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as unknown as Customer));
}

export async function upsertCustomer(shopId: string, name: string, phone: string) {
  const q = query(
    collection(db, "customers"),
    where("shopId", "==", shopId),
    where("phone", "==", phone)
  );
  const snap = await getDocs(q);
  if (snap.empty) {
    await addDoc(collection(db, "customers"), {
      shopId,
      name,
      phone,
      lastVisit: Timestamp.now(),
    });
  } else {
    await updateDoc(snap.docs[0].ref, { lastVisit: Timestamp.now(), name });
  }
}
