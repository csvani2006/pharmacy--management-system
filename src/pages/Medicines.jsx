import { useEffect, useState } from 'react'
import MedicineCard from '../components/MedicineCard.jsx'
import { supabase } from '../supabase.js'

function Medicines() {
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedMedicine, setSelectedMedicine] = useState(null)

  useEffect(() => {
    async function fetchMedicines() {
      if (!supabase) {
        setError('Medicines could not be loaded. Check the Supabase configuration.')
        setLoading(false)
        return
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('medicines')
          .select(
            'id, name, category, description, manufacturer, price, stock, dosage, prescription_required',
          )

        if (fetchError) {
          setError('Medicines could not be loaded. Please try again later.')
          return
        }

        const medicineRecords = (data ?? []).map((medicine) => ({
          ...medicine,
          price: Number(medicine.price),
          prescriptionRequired: medicine.prescription_required,
        }))

        setMedicines(medicineRecords)
      } catch {
        setError('Medicines could not be loaded. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }

    fetchMedicines()
  }, [])

  return (
    <div className="medicines-page">
      <section className="page-intro">
        <p className="eyebrow">Medicine catalog</p>
        <h1 className="page-heading">Available Medicines</h1>
        <p className="page-note">
          Browse medicine information and current stock availability.
        </p>
      </section>

      {loading ? (
        <p aria-live="polite" className="medicine-load-message">
          Loading medicines...
        </p>
      ) : error ? (
        <p className="medicine-load-error" role="alert">
          {error}
        </p>
      ) : medicines.length === 0 ? (
        <p className="medicine-load-message">No medicines available.</p>
      ) : (
        <div className="medicine-grid">
          {medicines.map((medicine) => (
            <MedicineCard
              key={medicine.id}
              medicine={medicine}
              onViewDetails={setSelectedMedicine}
            />
          ))}
        </div>
      )}

      {selectedMedicine && (
        <div className="medicine-details-overlay">
          <section
            aria-labelledby="medicine-details-title"
            aria-modal="true"
            className="medicine-details"
            role="dialog"
          >
            <div className="medicine-details-heading">
              <div>
                <p className="eyebrow">Medicine details</p>
                <h2 id="medicine-details-title">{selectedMedicine.name}</h2>
              </div>
              <button
                className="secondary-button"
                onClick={() => setSelectedMedicine(null)}
                type="button"
              >
                Close
              </button>
            </div>

            <dl className="medicine-details-grid">
              <div className="medicine-detail-item">
                <dt>Medicine ID</dt>
                <dd>{selectedMedicine.id}</dd>
              </div>
              <div className="medicine-detail-item">
                <dt>Category</dt>
                <dd>{selectedMedicine.category}</dd>
              </div>
              <div className="medicine-detail-item medicine-detail-description">
                <dt>Description</dt>
                <dd>{selectedMedicine.description}</dd>
              </div>
              <div className="medicine-detail-item">
                <dt>Manufacturer</dt>
                <dd>{selectedMedicine.manufacturer}</dd>
              </div>
              <div className="medicine-detail-item">
                <dt>Price</dt>
                <dd>${selectedMedicine.price.toFixed(2)}</dd>
              </div>
              <div className="medicine-detail-item">
                <dt>Available Stock</dt>
                <dd>{selectedMedicine.stock} units</dd>
              </div>
              <div className="medicine-detail-item">
                <dt>Dosage</dt>
                <dd>{selectedMedicine.dosage}</dd>
              </div>
              <div className="medicine-detail-item">
                <dt>Prescription Required</dt>
                <dd>{selectedMedicine.prescriptionRequired ? 'Yes' : 'No'}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </div>
  )
}

export default Medicines