import type { Metadata } from "next";
import { WishlistView } from "@/components/products/WishlistView";

export const metadata: Metadata = { title: "Wishlist", description: "Your saved engine heads and components." };

export default function WishlistPage() {
  return <WishlistView />;
}
