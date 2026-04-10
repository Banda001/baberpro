import { getShopById } from "@/lib/firestore";
import { BookingForm } from "@/components/BookingForm";
import { notFound } from "next/navigation";
import { formatCurrency } from "@/lib/utils";

interface Props {
  params: Promise<{ shopId: string }>;
}

export default async function ShopPage({ params }: Props) {
  const { shopId } = await params;
  const shop = await getShopById(shopId);

  if (!shop) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shop Header */}
      <div className="bg-amber-500 text-white py-12 px-4 text-center">
        <div className="text-4xl mb-3">✂️</div>
        <h1 className="text-3xl font-bold">{shop.shopName}</h1>
        <p className="mt-2 text-amber-100">📍 {shop.location}</p>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Services */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Our Services</h2>
          <div className="flex flex-col gap-3">
            {shop.services.map((s, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm border border-gray-100"
              >
                <span className="font-medium text-gray-900">{s.name}</span>
                <span className="text-amber-600 font-bold">{formatCurrency(s.price)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Booking Form */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Book an Appointment</h2>
          <BookingForm shopId={shop.id} services={shop.services} />
        </div>
      </div>
    </div>
  );
}
