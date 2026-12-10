import { Button } from "@/components/common/Button";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-5 pt-24 text-center">
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative">
        <p className="font-display text-[10rem] font-bold leading-none outline-text sm:text-[16rem]">404</p>
        <h1 className="font-display -mt-6 text-3xl font-bold uppercase sm:text-5xl">This head is missing.</h1>
        <p className="mx-auto mt-4 max-w-md text-mute">The page you are looking for doesn’t exist or may have been moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/">Back to Home</Button>
          <Button href="/products" variant="secondary">Shop Engine Heads</Button>
        </div>
      </div>
    </section>
  );
}
