import type { Metadata } from "next";
import { PageHero } from "@/components/common/PageHero";
import { LoginView } from "@/components/forms/LoginView";

export const metadata: Metadata = {
  title: "Customer Login & Account",
  description: "Sign in or create an account at Chamunda Head Reparing to manage your engine head wishlist, cart, and repair tracking.",
};

export default function LoginPage() {
  return (
    <>
      <PageHero
        eyebrow="Account Access"
        title={["SIGN IN TO", "CHAMUNDA."]}
        text="Access your saved engine heads, wishlist, and repair status tools."
        image="/images/workshop-bench.jpg"
        crumbs={[{ label: "Login" }]}
      />
      <section className="px-5 py-16 sm:px-8">
        <LoginView />
      </section>
    </>
  );
}
