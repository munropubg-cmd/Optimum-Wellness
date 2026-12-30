import { Link } from "react-router-dom";
import { Eyebrow } from "../components/ui";

export function NotFound() {
  return (
    <main className="flex min-h-[80svh] flex-col items-center justify-center px-5 pt-32 text-center">
      <Eyebrow>Page not found</Eyebrow>
      <h1 className="mt-7 display text-[clamp(2.6rem,6vw,5.5rem)] text-navy">We can't find that page.</h1>
      <Link
        to="/"
        className="mt-10 inline-flex h-12 items-center rounded-full bg-navy px-7 text-[12px] font-medium font-label font-medium uppercase tracking-[0.08em] text-cloud transition-colors duration-500 hover:bg-cobalt"
      >
        Go to the homepage
      </Link>
    </main>
  );
}
