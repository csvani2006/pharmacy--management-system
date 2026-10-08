import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase.js'

const initialStatistics = {
  medicines: 0,
  batches: 0,
  expiredBatches: 0,
  expiringSoon: 0,
  orders: 0,
}

function formatDateForQuery(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function Home() {
  const [statistics, setStatistics] = useState(initialStatistics)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function fetchDashboardStatistics() {
      if (!supabase) {
        console.error(new Error('Supabase client is not configured.'))
        setError(true)
        setLoading(false)
        return
      }

      const today = new Date()
      const thirtyDaysFromToday = new Date(today)
      thirtyDaysFromToday.setDate(today.getDate() + 30)

      const todayString = formatDateForQuery(today)
      const thirtyDaysString = formatDateForQuery(thirtyDaysFromToday)

      try {
        const [medicinesResult, batchesResult, expiredResult, expiringResult, ordersResult] =
          await Promise.all([
            supabase.from('medicines').select('id', { count: 'exact', head: true }),
            supabase.from('batches').select('id', { count: 'exact', head: true }),
            supabase
              .from('batches')
              .select('id', { count: 'exact', head: true })
              .lt('expiry_date', todayString),
            supabase
              .from('batches')
              .select('id', { count: 'exact', head: true })
              .gte('expiry_date', todayString)
              .lte('expiry_date', thirtyDaysString),
            supabase.from('orders').select('id', { count: 'exact', head: true }),
          ])

        const failedResult = [
          medicinesResult,
          batchesResult,
          expiredResult,
          expiringResult,
          ordersResult,
        ].find((result) => result.error)

        if (failedResult) {
          console.error('Dashboard statistics query failed:', failedResult.error)
          setError(true)
          return
        }

        setStatistics({
          medicines: medicinesResult.count ?? 0,
          batches: batchesResult.count ?? 0,
          expiredBatches: expiredResult.count ?? 0,
          expiringSoon: expiringResult.count ?? 0,
          orders: ordersResult.count ?? 0,
        })
      } catch (queryError) {
        console.error('Dashboard statistics query failed:', queryError)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardStatistics()
  }, [])

  const statisticCards = [
    { label: 'Total Medicines', value: statistics.medicines },
    { label: 'Total Batches', value: statistics.batches },
    { label: 'Expired Batches', value: statistics.expiredBatches },
    { label: 'Expiring Soon', value: statistics.expiringSoon },
    { label: 'Total Orders', value: statistics.orders },
  ]

  return (
    <div className="dashboard-page">
      <section className="welcome-panel dashboard-welcome">
        <div className="welcome-copy">
          <p className="eyebrow">Pharmacy dashboard</p>
          <h1>Pharmacy Management System</h1>
          <p className="welcome-description">
            Manage medicines, batches, expiry dates, and customer orders from
            one place.
          </p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="art-cross">+</span>
        </div>
      </section>

      <section aria-label="Pharmacy statistics" className="dashboard-statistics">
        {loading ? (
          <p aria-live="polite" className="dashboard-message">
            Loading dashboard...
          </p>
        ) : error ? (
          <p className="dashboard-message dashboard-message-error" role="alert">
            Dashboard information could not be loaded. Please try again later.
          </p>
        ) : (
          <div className="dashboard-stat-grid">
            {statisticCards.map((card) => (
              <article className="dashboard-stat-card" key={card.label}>
                <p>{card.label}</p>
                <strong>{card.value}</strong>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="dashboard-links-title" className="dashboard-links">
        <div className="dashboard-links-heading">
          <div>
            <p className="eyebrow">Quick access</p>
            <h2 id="dashboard-links-title">Go to a module</h2>
          </div>
        </div>
        <div className="dashboard-link-list">
          <Link className="dashboard-link" to="/medicines">
            View Medicines
          </Link>
          <Link className="dashboard-link" to="/batches">
            Check Batches
          </Link>
          <Link className="dashboard-link" to="/order">
            Order Medicine
          </Link>
          <Link className="dashboard-link" to="/history">
            View Order History
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home