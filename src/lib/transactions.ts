import {
  collection, addDoc, serverTimestamp,
  doc, runTransaction, query, where,
  orderBy, getDocs, limit, getDoc
} from "firebase/firestore";
import { db } from "./firebase";

export type TxType =
  | "pulsa" | "data" | "pln" | "topup"
  | "transfer" | "dana" | "ovo" | "gopay"
  | "qrpay" | "qrtransfer";

export interface Transaction {
  id?: string;
  transactionId: string;
  userId: string;
  type: TxType;
  provider?: string;
  product: string;
  target: string;
  price: number;
  status: "success" | "pending" | "failed";
  pgmReward: number;
  createdAt: unknown;
  senderId?: string;
  receiverId?: string;
}

function generateTxId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const rand = Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `PGM-${rand}`;
}

/** Rp10,000 = 1 PGM Coin */
export function calcTopUpCoins(amount: number): number {
  return Math.floor(amount / 10000);
}

/** Every Rp100,000 spent = 2 PGM Coin cashback */
export function calcPurchaseCoins(price: number): number {
  return Math.floor(price / 100000) * 2;
}

export async function topUpBalance(uid: string, amount: number): Promise<{ pgmReward: number }> {
  const pgmReward = calcTopUpCoins(amount);
  await runTransaction(db, async (tx) => {
    const userRef = doc(db, "users", uid);
    const snap = await tx.get(userRef);
    if (!snap.exists()) throw new Error("User not found");
    const cur = (snap.data().balance as number) ?? 0;
    const curCoins = (snap.data().pgmCoin as number) ?? 0;
    tx.update(userRef, { balance: cur + amount, pgmCoin: curCoins + pgmReward });
  });
  await addDoc(collection(db, "transactions"), {
    transactionId: generateTxId(),
    userId: uid,
    type: "topup",
    product: "Top Up Saldo",
    target: "-",
    price: amount,
    status: "success",
    pgmReward,
    createdAt: serverTimestamp(),
  });
  return { pgmReward };
}

export async function purchaseProduct(
  uid: string,
  type: TxType,
  product: string,
  target: string,
  price: number,
  provider?: string
): Promise<{ pgmReward: number; transactionId: string }> {
  const pgmReward = calcPurchaseCoins(price);
  const transactionId = generateTxId();
  await runTransaction(db, async (tx) => {
    const userRef = doc(db, "users", uid);
    const snap = await tx.get(userRef);
    if (!snap.exists()) throw new Error("User not found");
    const cur = (snap.data().balance as number) ?? 0;
    const curCoins = (snap.data().pgmCoin as number) ?? 0;
    if (cur < price) throw new Error("INSUFFICIENT_BALANCE");
    tx.update(userRef, { balance: cur - price, pgmCoin: curCoins + pgmReward });
  });
  await addDoc(collection(db, "transactions"), {
    transactionId,
    userId: uid,
    type,
    provider: provider ?? null,
    product,
    target,
    price,
    status: "success",
    pgmReward,
    createdAt: serverTimestamp(),
  });
  return { pgmReward, transactionId };
}

export interface UserProfile {
  name: string;
  email: string;
  balance: number;
  pgmCoin: number;
}

export async function getUserById(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function transferViaQR(
  senderUid: string,
  receiverUid: string,
  receiverName: string,
  amount: number
): Promise<string> {
  const txId = generateTxId();
  await runTransaction(db, async (tx) => {
    const senderRef = doc(db, "users", senderUid);
    const receiverRef = doc(db, "users", receiverUid);
    const [senderSnap, receiverSnap] = await Promise.all([tx.get(senderRef), tx.get(receiverRef)]);
    if (!senderSnap.exists()) throw new Error("User not found");
    if (!receiverSnap.exists()) throw new Error("RECEIVER_NOT_FOUND");
    const senderBal = (senderSnap.data().balance as number) ?? 0;
    const receiverBal = (receiverSnap.data().balance as number) ?? 0;
    if (senderBal < amount) throw new Error("INSUFFICIENT_BALANCE");
    tx.update(senderRef, { balance: senderBal - amount });
    tx.update(receiverRef, { balance: receiverBal + amount });
  });
  const now = serverTimestamp();
  await Promise.all([
    addDoc(collection(db, "transactions"), {
      transactionId: txId, userId: senderUid, type: "qrtransfer",
      product: `Transfer QR ke ${receiverName}`, target: receiverUid,
      price: amount, status: "success", pgmReward: 0,
      senderId: senderUid, receiverId: receiverUid, createdAt: now,
    }),
    addDoc(collection(db, "transactions"), {
      transactionId: txId, userId: receiverUid, type: "topup",
      product: "Terima Transfer QR", target: senderUid,
      price: amount, status: "success", pgmReward: 0,
      senderId: senderUid, receiverId: receiverUid, createdAt: now,
    }),
  ]);
  return txId;
}

export async function payMerchantQR(
  uid: string,
  merchantName: string,
  merchantId: string,
  amount: number
): Promise<string> {
  const txId = generateTxId();
  const pgmReward = calcPurchaseCoins(amount);
  await runTransaction(db, async (tx) => {
    const userRef = doc(db, "users", uid);
    const snap = await tx.get(userRef);
    if (!snap.exists()) throw new Error("User not found");
    const cur = (snap.data().balance as number) ?? 0;
    const curCoins = (snap.data().pgmCoin as number) ?? 0;
    if (cur < amount) throw new Error("INSUFFICIENT_BALANCE");
    tx.update(userRef, { balance: cur - amount, pgmCoin: curCoins + pgmReward });
  });
  await addDoc(collection(db, "transactions"), {
    transactionId: txId, userId: uid, type: "qrpay",
    product: `QR Payment — ${merchantName}`, target: merchantId,
    price: amount, status: "success", pgmReward, createdAt: serverTimestamp(),
  });
  return txId;
}

export async function getUserTransactions(
  uid: string
): Promise<(Transaction & { id: string })[]> {
  const q = query(
    collection(db, "transactions"),
    where("userId", "==", uid),
    orderBy("createdAt", "desc"),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction & { id: string }));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID").format(amount);
}

export function txIcon(type: TxType): string {
  const map: Record<TxType, string> = {
    pulsa: "📱", data: "📡", pln: "⚡", topup: "💰",
    transfer: "🏦", dana: "💙", ovo: "💜", gopay: "💚",
    qrpay: "🔲", qrtransfer: "↔️",
  };
  return map[type] ?? "💳";
}

export function txLabel(type: TxType): string {
  const map: Record<TxType, string> = {
    pulsa: "Pulsa", data: "Paket Data", pln: "PLN Token",
    topup: "Top Up", transfer: "Transfer Bank",
    dana: "DANA", ovo: "OVO", gopay: "GoPay",
    qrpay: "QR Payment", qrtransfer: "Transfer QR",
  };
  return map[type] ?? type;
}
