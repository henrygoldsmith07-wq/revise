import Link from "next/link";

// A bad link should read as Revise, not as the framework's default error
// page. Honest about what happened, specific about what is safe (the
// local-first store means a bad link loses nothing), and one obvious way
// back. Renders inside AppShell's main landmark, so no landmark of its own.
export default function NotFound() {
  return (
    <div className="min-h-[60dvh] grid place-items-center p-6">
      <section className="card p-6 max-w-md w-full space-y-4 text-center" aria-labelledby="not-found-title">
        {/* eslint-disable-next-line @next/next/no-img-element -- 30px static icon; next/image adds setup cost with no benefit here */}
        <img src="/logo.svg" alt="" width={30} height={30} aria-hidden="true" className="mx-auto" />
        <h1 id="not-found-title" className="text-xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="text-sm text-ink2">
          This link does not go anywhere in Revise. Your revision is still on this device; nothing was lost.
        </p>
        <p>
          <Link href="/" className="btn btn-primary inline-flex min-h-12 px-6">
            Back to Today
          </Link>
        </p>
      </section>
    </div>
  );
}
