import type { Metadata } from "next";
import { CartView } from "@/components/products/CartView";

export const metadata: Metadata = { title: "Shopping Cart", description: "Your demo shopping cart at Chamunda Head Reparing." };

export default function CartPage() {
  return <CartView />;
}
