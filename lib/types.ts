export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "barber";
  subscriptionStatus: "active" | "inactive";
  createdAt: Date;
}

export interface Service {
  name: string;
  price: number;
}

export interface Shop {
  id: string;
  ownerId: string;
  shopName: string;
  location: string;
  services: Service[];
  createdAt: Date;
}

export interface Booking {
  id: string;
  shopId: string;
  customerName: string;
  customerPhone: string;
  service: string;
  datetime: Date;
  status: "pending" | "confirmed" | "completed";
}

export interface Customer {
  id: string;
  shopId: string;
  name: string;
  phone: string;
  lastVisit: Date;
}
