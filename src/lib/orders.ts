import { randomUUID } from "crypto";
import { dbQuery } from "@/lib/db";

export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface StoredOrderItem {
  productId: string;
  name: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  variantText?: string;
}

export interface StoredAddress {
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
}

export interface StoredOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  items: StoredOrderItem[];
  totalAmount: number;
  discountAmount: number;
  giftBox: boolean;
  giftBoxPrice: number;
  shippingAmount: number;
  finalAmount: number;
  shippingAddress: StoredAddress;
  notes: string;
  paymentMethod: string;
  status: OrderStatus;
}

export interface OrderPayload {
  id?: string;
  orderNumber?: string;
  items: StoredOrderItem[];
  totalAmount: number;
  discountAmount?: number;
  giftBox?: boolean;
  giftBoxPrice?: number;
  shippingAmount: number;
  finalAmount: number;
  shippingAddress: StoredAddress;
  notes?: string;
  paymentMethod: string;
  status?: OrderStatus;
}

type OrderRow = {
  id: string;
  order_number: string;
  status: string;
  items: StoredOrderItem[] | string;
  total_amount: number;
  discount_amount: number;
  gift_box: boolean;
  gift_box_price: number;
  shipping_amount: number;
  final_amount: number;
  shipping_address: StoredAddress | string;
  notes: string | null;
  payment_method: string;
  created_at: Date | string;
};

function asObject<T>(value: T | string): T {
  if (typeof value === "string") return JSON.parse(value) as T;
  return value;
}

export function mapOrderRow(row: OrderRow): StoredOrder {
  const status = ORDER_STATUSES.includes(row.status as OrderStatus) ? (row.status as OrderStatus) : "pending";
  return {
    id: row.id,
    orderNumber: row.order_number,
    createdAt: new Date(row.created_at).toISOString(),
    items: asObject(row.items),
    totalAmount: row.total_amount,
    discountAmount: row.discount_amount,
    giftBox: row.gift_box,
    giftBoxPrice: row.gift_box_price,
    shippingAmount: row.shipping_amount,
    finalAmount: row.final_amount,
    shippingAddress: asObject(row.shipping_address),
    notes: row.notes ?? "",
    paymentMethod: row.payment_method,
    status,
  };
}

const SELECT_ORDER = `SELECT id, order_number, status, items, total_amount, discount_amount, gift_box,
  gift_box_price, shipping_amount, final_amount, shipping_address, notes, payment_method, created_at
  FROM customer_orders`;

export async function listOrdersForUser(userId: string): Promise<StoredOrder[]> {
  const res = await dbQuery<OrderRow>(
    `${SELECT_ORDER} WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100`,
    [userId]
  );
  return res.rows.map(mapOrderRow);
}

export async function insertOrderForUser(userId: string, payload: OrderPayload): Promise<StoredOrder> {
  const id = payload.id && /^[a-zA-Z0-9_-]{6,80}$/.test(payload.id) ? payload.id : `ord-${randomUUID()}`;
  const orderNumber =
    payload.orderNumber && /^RNG-\d{4,8}$/.test(payload.orderNumber)
      ? payload.orderNumber
      : `RNG-${Math.floor(10000 + Math.random() * 90000)}`;
  const status = payload.status && ORDER_STATUSES.includes(payload.status) ? payload.status : "pending";
  const res = await dbQuery<OrderRow>(
    `INSERT INTO customer_orders (
       id, user_id, order_number, status, items, total_amount, discount_amount, gift_box, gift_box_price,
       shipping_amount, final_amount, shipping_address, notes, payment_method
     ) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14)
     RETURNING id, order_number, status, items, total_amount, discount_amount, gift_box, gift_box_price,
       shipping_amount, final_amount, shipping_address, notes, payment_method, created_at`,
    [
      id,
      userId,
      orderNumber,
      status,
      JSON.stringify(payload.items),
      payload.totalAmount,
      payload.discountAmount ?? 0,
      Boolean(payload.giftBox),
      payload.giftBoxPrice ?? 0,
      payload.shippingAmount,
      payload.finalAmount,
      JSON.stringify(payload.shippingAddress),
      (payload.notes ?? "").slice(0, 500),
      payload.paymentMethod.slice(0, 80),
    ]
  );
  return mapOrderRow(res.rows[0]);
}

export function isValidOrderPayload(value: unknown): value is OrderPayload {
  if (!value || typeof value !== "object") return false;
  const body = value as OrderPayload;
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 40) return false;
  if (!body.items.every((item) =>
    item &&
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    item.quantity <= 99 &&
    Number.isInteger(item.unitPrice) &&
    item.unitPrice >= 0
  )) return false;
  const money = [body.totalAmount, body.shippingAmount, body.finalAmount];
  if (money.some((amount) => !Number.isInteger(amount) || amount < 0 || amount > 1_000_000_000)) return false;
  const address = body.shippingAddress;
  if (!address || typeof address.postalCode !== "string" || !/^\d{10}$/.test(address.postalCode)) return false;
  if ([address.fullName, address.phone, address.province, address.city, address.address].some((field) => typeof field !== "string" || field.trim().length < 2)) {
    return false;
  }
  if (typeof body.paymentMethod !== "string" || body.paymentMethod.trim().length < 2) return false;
  return true;
}
