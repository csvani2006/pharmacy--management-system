import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'

function formatOrderDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatCreatedAt(date) {
  return new Date(date).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function OrderHistory() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function fetchOrders() {
      if (!supabase) {
        console.error(new Error('Supabase client is not configured.'))
        setError(true)
        setLoading(false)
        return
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('orders')
          .select(
            'id, customer_name, phone, medicine_id, quantity, order_date, created_at, medicine:medicines(name)',
          )
          .order('created_at', { ascending: false })

        if (fetchError) {
          console.error(fetchError)
          setError(true)
          return
        }

        setOrders(data ?? [])
      } catch (fetchError) {
        console.error(fetchError)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  return (
    <div className="order-history-page">
      <section className="page-intro">
        <p className="eyebrow">Your activity</p>
        <h1 className="page-heading">Order History</h1>
        <p className="page-note">Review your recent medicine orders.</p>
      </section>

      {loading ? (
        <p aria-live="polite" className="batch-message">
          Loading order history...
        </p>
      ) : error ? (
        <p className="batch-message batch-message-error" role="alert">
          Order history could not be loaded.
        </p>
      ) : orders.length === 0 ? (
        <p className="batch-message">No orders found.</p>
      ) : (
        <div className="batch-table-wrapper">
          <table className="batch-table">
            <thead>
              <tr>
                <th scope="col">Order ID</th>
                <th scope="col">Customer Name</th>
                <th scope="col">Phone</th>
                <th scope="col">Medicine</th>
                <th scope="col">Quantity</th>
                <th scope="col">Order Date</th>
                <th scope="col">Ordered At</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td className="batch-medicine-name">
                    {order.customer_name}
                  </td>
                  <td>{order.phone}</td>
                  <td>{order.medicine?.name ?? 'Unknown medicine'}</td>
                  <td>{order.quantity}</td>
                  <td>{formatOrderDate(order.order_date)}</td>
                  <td>{formatCreatedAt(order.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default OrderHistory