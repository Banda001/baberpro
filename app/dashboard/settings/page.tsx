"use client";

import { useEffect, useState } from "react";
import { useAuthContext } from "@/context/AuthContext";
import { getShopByOwner, updateShop } from "@/lib/firestore";
import type { Shop, Service } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { user } = useAuthContext();
  const [shop, setShop] = useState<Shop | null>(null);
  const [shopName, setShopName] = useState("");
  const [location, setLocation] = useState("");
  const [services, setServices] = useState<Service[]>([]);
  const [newService, setNewService] = useState({ name: "", price: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getShopByOwner(user.uid).then((s) => {
      if (s) {
        setShop(s);
        setShopName(s.shopName);
        setLocation(s.location);
        setServices(s.services);
      }
    });
  }, [user]);

  const handleSave = async () => {
    if (!shop) return;
    setSaving(true);
    try {
      await updateShop(shop.id, { shopName, location, services });
      toast.success("Shop updated");
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const addService = () => {
    if (!newService.name || !newService.price) return;
    setServices((prev) => [
      ...prev,
      { name: newService.name, price: parseFloat(newService.price) },
    ]);
    setNewService({ name: "", price: "" });
  };

  const removeService = (index: number) => {
    setServices((prev) => prev.filter((_, i) => i !== index));
  };

  if (!shop) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 rounded-full border-4 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Shop Settings</h1>

      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Shop Profile</h2>
        <div className="flex flex-col gap-4">
          <Input
            label="Shop name"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
          />
          <Input
            label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Services</h2>
        <div className="flex flex-col gap-2 mb-4">
          {services.map((s, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
              <span className="font-medium text-gray-900">{s.name}</span>
              <div className="flex items-center gap-3">
                <span className="text-amber-600 font-medium">{formatCurrency(s.price)}</span>
                <button
                  onClick={() => removeService(i)}
                  className="text-red-400 hover:text-red-600 text-sm"
                  aria-label={`Remove ${s.name}`}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Service name"
            value={newService.name}
            onChange={(e) => setNewService((p) => ({ ...p, name: e.target.value }))}
            className="flex-1"
          />
          <Input
            placeholder="Price"
            type="number"
            value={newService.price}
            onChange={(e) => setNewService((p) => ({ ...p, price: e.target.value }))}
            className="w-24"
          />
          <Button variant="secondary" onClick={addService}>
            Add
          </Button>
        </div>
      </Card>

      <Button onClick={handleSave} loading={saving} className="self-start px-8">
        Save changes
      </Button>
    </div>
  );
}
