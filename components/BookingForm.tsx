"use client";

import { useState } from "react";
import { createBooking, upsertCustomer } from "@/lib/firestore";
import type { Service } from "@/lib/types";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import toast from "react-hot-toast";

interface Props {
  shopId: string;
  services: Service[];
}

export function BookingForm({ shopId, services }: Props) {
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    service: services[0]?.name || "",
    datetime: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const set = (key: string, value: string) =>
    setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.datetime) {
      toast.error("Please select a date and time");
      return;
    }
    setLoading(true);
    try {
      await createBooking({
        shopId,
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        service: form.service,
        datetime: new Date(form.datetime),
        status: "pending",
      });
      await upsertCustomer(shopId, form.customerName.trim(), form.customerPhone.trim());
      setSuccess(true);
      toast.success("Booking confirmed!");
    } catch {
      toast.error("Failed to book. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm border border-gray-100 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h3 className="text-xl font-bold text-gray-900">You&apos;re booked!</h3>
        <p className="mt-2 text-gray-500">
          We&apos;ll see you soon, {form.customerName}. Your appointment is pending confirmation.
        </p>
        <button
          onClick={() => {
            setSuccess(false);
            setForm({ customerName: "", customerPhone: "", service: services[0]?.name || "", datetime: "" });
          }}
          className="mt-6 text-sm text-amber-500 hover:underline"
        >
          Book another appointment
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 flex flex-col gap-4"
    >
      <Input
        label="Your name"
        value={form.customerName}
        onChange={(e) => set("customerName", e.target.value)}
        placeholder="John Doe"
        required
        autoComplete="name"
      />
      <Input
        label="Phone number"
        type="tel"
        value={form.customerPhone}
        onChange={(e) => set("customerPhone", e.target.value)}
        placeholder="+1 555 000 0000"
        required
        autoComplete="tel"
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="service" className="text-sm font-medium text-gray-700">
          Service
        </label>
        <select
          id="service"
          value={form.service}
          onChange={(e) => set("service", e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          required
        >
          {services.map((s) => (
            <option key={s.name} value={s.name}>
              {s.name} — ${s.price}
            </option>
          ))}
        </select>
      </div>
      <Input
        label="Date & time"
        type="datetime-local"
        value={form.datetime}
        onChange={(e) => set("datetime", e.target.value)}
        required
        min={new Date().toISOString().slice(0, 16)}
      />
      <Button type="submit" loading={loading} className="w-full mt-2">
        Book appointment
      </Button>
    </form>
  );
}
