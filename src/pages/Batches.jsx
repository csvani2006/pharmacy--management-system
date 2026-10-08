import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'

function getExpiryStatus(expiryDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const expiry = new Date(`${expiryDate}T00:00:00`)
  if (expiry < today) {
    return 'Expired'
  }

  if (expiry.getTime() === today.getTime()) {
    return 'Expires Today'
  }

  const thirtyDaysFromToday = new Date(today)
  thirtyDaysFromToday.setDate(today.getDate() + 30)

  if (expiry <= thirtyDaysFromToday) {
    return 'Expiring Soon'
  }

  return 'Valid'
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function Batches() {
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    async function fetchBatches() {
      if (!supabase) {
        setError('Medicine batches could not be loaded. Check the Supabase configuration.')
        setLoading(false)
        return
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('batches')
          .select(
            'id, medicine_id, batch_number, manufacturing_date, expiry_date, quantity, medicine:medicines(name)',
          )

        if (fetchError) {
          setError('Medicine batches could not be loaded. Please try again later.')
          return
        }

        const sortedBatches = [...(data ?? [])].sort(
          (firstBatch, secondBatch) =>
            new Date(firstBatch.expiry_date) - new Date(secondBatch.expiry_date),
        )
        setBatches(sortedBatches)
      } catch {
        setError('Medicine batches could not be loaded. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }

    fetchBatches()
  }, [])

  const expiredCount = batches.filter(
    (batch) => getExpiryStatus(batch.expiry_date) === 'Expired',
  ).length
  const expiringSoonCount = batches.filter(
    (batch) => getExpiryStatus(batch.expiry_date) === 'Expiring Soon',
  ).length
  const validCount = batches.filter(
    (batch) => getExpiryStatus(batch.expiry_date) === 'Valid',
  ).length

  const filteredBatches = batches.filter(
    (batch) =>
      statusFilter === 'All' || getExpiryStatus(batch.expiry_date) === statusFilter,
  )

  return (
    <div className="batches-page">
      <section className="page-intro">
        <p className="eyebrow">Inventory</p>
        <h1 className="page-heading">Medicine Batches</h1>
        <p className="page-note">
          Track medicine quantities and expiry dates across individual batches.
        </p>
      </section>

      {loading ? (
        <p aria-live="polite" className="batch-message">
          Loading medicine batches...
        </p>
      ) : error ? (
        <p className="batch-message batch-message-error" role="alert">
          {error}
        </p>
      ) : batches.length === 0 ? (
        <p className="batch-message">No medicine batches available.</p>
      ) : (
        <>
          <section className="batch-summary" aria-label="Batch expiry summary">
            <article className="batch-summary-card">
              <p>Total Batches</p>
              <strong>{batches.length}</strong>
            </article>
            <article className="batch-summary-card summary-expired">
              <p>Expired</p>
              <strong>{expiredCount}</strong>
            </article>
            <article className="batch-summary-card summary-expiring">
              <p>Expiring Soon</p>
              <strong>{expiringSoonCount}</strong>
            </article>
            <article className="batch-summary-card summary-valid">
              <p>Valid</p>
              <strong>{validCount}</strong>
            </article>
          </section>

          <div className="batch-filter">
            <label htmlFor="batch-status-filter">Filter by status</label>
            <select
              id="batch-status-filter"
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              <option>All</option>
              <option>Expired</option>
              <option>Expiring Soon</option>
              <option>Valid</option>
            </select>
          </div>

          <div className="batch-table-wrapper">
            <table className="batch-table">
              <thead>
                <tr>
                  <th scope="col">Medicine Name</th>
                  <th scope="col">Batch Number</th>
                  <th scope="col">Manufacturing Date</th>
                  <th scope="col">Expiry Date</th>
                  <th scope="col">Quantity</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredBatches.length === 0 ? (
                  <tr>
                    <td className="batch-empty-row" colSpan="6">
                      No batches match this status.
                    </td>
                  </tr>
                ) : (
                  filteredBatches.map((batch) => {
                    const status = getExpiryStatus(batch.expiry_date)
                    const statusClass = status
                      .toLowerCase()
                      .replaceAll(' ', '-')

                    return (
                      <tr key={batch.id}>
                        <td className="batch-medicine-name">
                          {batch.medicine?.name ?? 'Unknown medicine'}
                        </td>
                        <td>{batch.batch_number}</td>
                        <td>{formatDate(batch.manufacturing_date)}</td>
                        <td>{formatDate(batch.expiry_date)}</td>
                        <td>{batch.quantity} units</td>
                        <td>
                          <span className={`batch-status status-${statusClass}`}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default Batches