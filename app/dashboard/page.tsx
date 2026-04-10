"use client";

import { useEffect, useState } from "react";
import { useAuthContext } from "@/context/AuthContext";
import {
  getShopByOwner,
  getTodayBookings,
  getBookingsByShop,
  getCustomersByShop,
  updateBookingStatus,
  createShop,
} from "@/lib/firestore";
import type { Shop, Booking, Customer } from "@/lib/types";
import { StatCard, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import Link from "next/link";

const statusColors: Record<Booking["status"], string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
};

export default function DashboardPage() {
  const { user, profile } = useAuthContext();
  const [shop, setShop] = useState<Shop | null>(null);
  const [todayBookings, setTodayBookings] = useState<Booking[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);
  const [setupData, setSetupData] = useState({ shopName: "", location: "" });
  const [setupLoading, setSetupLoading] = useState(false);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const s = await getShopByOwner(user.uid);
      setShop(s);
      if (s) {
        const [today, all, custs] = await Promise.all([
          getTodayBookings(s.id),
          getBookingsByShop(s.id),
          getCustomersByShop(s.id),
        ]);
        setTodayBookings(today);
        setAllBookings(all);
        setCustomers(custs);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSetupLoading(true);
    try {
      await createShop({
        ownerId: user.uid,
        shopName: setupData.shopName,
        location: setupData.location,
        services: [
          { name: "Haircut", price: 25 },
          { name: "Beard Trim", price: 15 },
          { name: "Haircut + Beard", price: 35 },
        ],
        createdAt: new Date(),
      });
      toast.success("Shop created!");
      setShowSetup(false);
      loadData();
    } catch {
      toast.error("Failed to create shop");
    } finally {
      setSetupLoading(false);
    }
  };

  const handleStatusChange = async (bookingId: string, status: Booking["status"]) => {
    try {
      await updateBookingStatus(bookingId, status);
      toast.success("Status updated");
      loadData();
    } catch {
      toast.error("Failed to update status");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 rounded-full border-4 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4">✂️</div>
        <h2 className="text-2xl font-bold text-gray-900">Set up your shop</h2>
        <p className="mt-2 text-gray-500 mb-6">Create your shop profile to get started.</p>
        {!showSetup ? (
          <Button onClick={() => setShowSetup(true)}>Create my shop</Button>
        ) : (
          <form onSubmit={handleCreateShop} className="w-full max-w-sm flex flex-col gap-4 mt-4">
            <Input
              label="Shop name"
              value={setupData.shopName}
              onChange={(e) => setSetupData((p) => ({ ...p, shopName: e.target.value }))}
              placeholder="The Classic Cuts"
              required
            />
            <Input
              label="Location"
              value={setupData.location}
              onChange={(e) => setSetupData((p) => ({ ...p, location: e.target.value }))}
              placeholder="123 Main St, City"
              required
            />
            <Button type="submit" loading={setupLoading}>
              Create shop
            </Button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{shop.shopName}</h1>
          <p className="text-sm text-gray-500">
            Welcome back, {profile?.name} · {shop.location}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/shop/${shop.id}`} target="_blank">
            <Button variant="secondary">View booking page ↗</Button>
          </Link>
          <Link href="/dashboard/settings">
            <Button variant="ghost">Settings</Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Today's bookings"
          value={todayBookings.length}
          icon={<span className="text-xl">📅</span>}
        />
        <StatCard
          label="Total bookings"
          value={allBookings.length}
          icon={<span className="text-xl">📋</span>}
        />
        <StatCard
          label="Total customers"
          value={customers.length}
          icon={<span className="text-xl">👥</span>}
        />
      </div>

      {/* Today's Bookings */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Today&apos;s Bookings</h2>
        {todayBookings.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No bookings today</p>
        ) : (
          <div className="flex flex-col gap-3">
            {todayBookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-gray-100 p-4"
              >
                <div>
                  <p className="font-medium text-gray-900">{b.customerName}</p>
                  <p className="text-sm text-gray-500">
                    {b.service} · {b.customerPhone}
                  </p>
                  <p className="text-xs text-gray-400">{formatDate(b.datetime)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[b.status]}`}>
                    {b.status}
                  </span>
                  {b.status === "pending" && (
                    <Button
                      variant="secondary"
                      className="text-xs py-1"
                      onClick={() => handleStatusChange(b.id, "confirmed")}
                    >
                      Confirm
                    </Button>
                  )}
                  {b.status === "confirmed" && (
                    <Button
                      variant="secondary"
                      className="text-xs py-1"
                      onClick={() => handleStatusChange(b.id, "completed")}
                    >
                      Complete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Customers */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Customers ({customers.length})</h2>
        {customers.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No customers yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-gray-500">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Phone</th>
                  <th className="pb-3 font-medium">Last Visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 font-medium text-gray-900">{c.name}</td>
                    <td className="py-3 text-gray-500">{c.phone}</td>
                    <td className="py-3 text-gray-400">{formatDate(c.lastVisit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
