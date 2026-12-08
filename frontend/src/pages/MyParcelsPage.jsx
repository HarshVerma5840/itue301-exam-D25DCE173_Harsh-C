import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

const INITIAL_PARCELS = [
  {
    trackingId: 'SP-1001',
    destinationCity: 'Vadodara',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    trackingId: 'SP-1002',
    destinationCity: 'Surat',
    weightKg: 3.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 120,
  },
  {
    trackingId: 'SP-1003',
    destinationCity: 'Rajkot',
    weightKg: 1.5,
    serviceType: 'standard',
    status: 'out-for-delivery',
    charge: 80,
  },
  {
    trackingId: 'SP-1004',
    destinationCity: 'Ahmedabad',
    weightKg: 4,
    serviceType: 'express',
    status: 'delivered',
    charge: 195,
  },
];

// MyParcelsPage: Protected page (/my-parcels) that renders the customer's parcels using ParcelCard.
export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_PARCELS);

  // handleCancel: Callback passed to ParcelCard to cancel a booked parcel in local state (API PATCH added in Task 2).
  function handleCancel(trackingId) {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    );
  }

  return (
    <div className="container">
      <h2>My Parcels</h2>
      <div className="parcel-grid">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
