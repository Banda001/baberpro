import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm text-amber-700 mb-6">
          <span>✂️</span> Built for barber shop owners
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
          Run your shop smarter
          <br />
          <span className="text-amber-500">with BarberPro</span>
        </h1>
        <p className="mt-6 text-lg text-gray-500 max-w-2xl mx-auto">
          Manage bookings, track customers, and grow your barber business — all from one clean dashboard.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/register">
            <Button className="px-8 py-3 text-base">Start for free</Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary" className="px-8 py-3 text-base">
              Sign in
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {[
            {
              icon: "📅",
              title: "Smart Bookings",
              desc: "Let customers book online 24/7. Get notified instantly.",
            },
            {
              icon: "👥",
              title: "Customer Tracking",
              desc: "Know your regulars. Track visit history and preferences.",
            },
            {
              icon: "📊",
              title: "Analytics",
              desc: "See your busiest days, top services, and revenue at a glance.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100 text-center"
            >
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 text-center">
        <div className="rounded-3xl bg-amber-500 px-8 py-16">
          <h2 className="text-3xl font-bold text-white">Ready to level up your shop?</h2>
          <p className="mt-3 text-amber-100">Join hundreds of barbers already using BarberPro.</p>
          <Link href="/register" className="mt-8 inline-block">
            <Button variant="secondary" className="px-8 py-3 text-base">
              Create your free account
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} BarberPro. All rights reserved.
      </footer>
    </div>
  );
}
