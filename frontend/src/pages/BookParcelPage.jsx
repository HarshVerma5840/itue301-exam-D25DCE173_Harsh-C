import { useState } from 'react';

const SAMPLE_HUBS = [
  { id: 'hub-anand', name: 'Anand Central Hub (388001)' },
  { id: 'hub-ahm', name: 'Ahmedabad West Hub (380015)' },
  { id: 'hub-surat', name: 'Surat Ring Road Hub (395002)' },
];

// BookParcelPage: Protected page (/book) with controlled inputs and a live charge estimate derived during render.
export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState(SAMPLE_HUBS[0].id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [confirmation, setConfirmation] = useState('');

  // Derived value computed during render from weightKg and serviceType (not stored in useState).
  const numericWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(numericWeight) && numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : '__';

  // handleSubmit: Validates the booking form and previews the booking summary (API POST added in Task 2).
  function handleSubmit(e) {
    e.preventDefault();
    setConfirmation(
      `Parcel to ${destinationCity} (${weightKg} kg, ${serviceType}) ready — Estimated charge: ₹${estimatedCharge}`
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Book a Parcel</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              {SAMPLE_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Vadodara"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="e.g. 2"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div className="charge-preview">
            Estimated charge: ₹{estimatedCharge}
          </div>

          <button type="submit" className="btn-primary">
            Book Parcel
          </button>
        </form>

        {confirmation && <p style={{ marginTop: '1rem', color: '#16a34a' }}>{confirmation}</p>}
      </div>
    </div>
  );
}
