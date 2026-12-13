import type { Metadata } from "next";
import { AdminPortal } from "@/components/admin/AdminPortal";

export const metadata: Metadata = {
  title: "Admin Control Panel",
  description: "Manage products, repair enquiries, tracking jobs, services, gallery, reviews, and business settings.",
};

export default function AdminPage() {
  return <AdminPortal />;
}
