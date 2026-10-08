import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'

const initialFormData = {
  customerName: '',
  phone: '',
  medicine: '',
  quantity: '',
  orderDate: '',
}

function Order() {
  const [formData, setFormData] = useState(initialFormData)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [medicines, setMedicines] = useState([])
  const [medicinesLoading, setMedicinesLoading] = useState(true)
  const [medicinesError, setMedicinesError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function fetchMedicines() {
      if (!supabase) {
        setMedicinesError(true)
        setMedicinesLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from('medicines')
          .select('id, name, price, stock, prescription_required')

        if (error) {
          console.error('Error loading medicines:', error)
          setMedicinesError(true)
          return
        }

        setMedicines(data ?? [])
      } catch (error) {
        console.error('Error loading medicines:', error)
        setMedicinesError(true)
      } finally {
        setMedicinesLoading(false)
      }
    }

    fetchMedicines()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((currentFormData) => ({
      ...currentFormData,
      [name]: value,
    }))
    setMessage('')
    setMessageType('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (
      !formData.customerName.trim() ||
      !formData.phone.trim() ||
      !formData.medicine ||
      !formData.quantity ||
      !formData.orderDate
    ) {
      setMessage('Please fill all the details')
      setMessageType('error')
      return
    }

    if (!/^[0-9]{10}$/.test(formData.phone)) {
      setMessage('Please enter a valid 10-digit phone number')
      setMessageType('error')
      return
    }

    if (Number(formData.quantity) < 1) {
      setMessage('Quantity must be at least 1')
      setMessageType('error')
      return
    }

    if (!supabase) {
      setMessage('Unable to place your order. Please check the Supabase configuration.')
      setMessageType('error')
      return
    }

    setIsSubmitting(true)

    try {
      const { error } = await supabase.from('orders').insert([
        {
          customer_name: formData.customerName,
          phone: formData.phone,
          medicine_id: Number(formData.medicine),
          quantity: Number(formData.quantity),
          order_date: formData.orderDate,
        },
      ])

      if (error) {
        console.error('Error placing medicine order:', error)
        setMessage('Unable to place your order. Please try again.')
        setMessageType('error')
        return
      }

      setMessage('Medicine order placed successfully!')
      setMessageType('success')
      setFormData({ ...initialFormData })
    } catch (error) {
      console.error('Error placing medicine order:', error)
      setMessage('Unable to place your order. Please try again.')
      setMessageType('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="order-page">
      <section className="page-intro">
        <p className="eyebrow">Pharmacy orders</p>
        <h1 className="page-heading">Order Medicine</h1>
        <p className="page-note">Enter your details to place a medicine order.</p>
      </section>

      <form className="order-form" noValidate onSubmit={handleSubmit}>
        <div className="order-form-grid">
          <div className="order-field">
            <label htmlFor="customerName">Customer Name</label>
            <input
              autoComplete="name"
              id="customerName"
              name="customerName"
              onChange={handleChange}
              required
              type="text"
              value={formData.customerName}
            />
          </div>

          <div className="order-field">
            <label htmlFor="phone">Phone Number</label>
            <input
              autoComplete="tel"
              id="phone"
              inputMode="numeric"
              maxLength={10}
              name="phone"
              onChange={handleChange}
              required
              type="text"
              value={formData.phone}
            />
          </div>

          <div className="order-field order-field-wide">
            <label htmlFor="medicine">Select Medicine</label>
            <select
              id="medicine"
              name="medicine"
              onChange={handleChange}
              required
              value={formData.medicine}
            >
              <option disabled value="">
                {medicinesLoading
                  ? 'Loading medicines...'
                  : medicinesError
                    ? 'Medicines could not be loaded.'
                    : medicines.length === 0
                      ? 'No medicines available.'
                      : 'Select a medicine'}
              </option>
              {medicines.map((medicine) => (
                <option key={medicine.id} value={medicine.id}>
                  {medicine.name}
                </option>
              ))}
            </select>
            {medicinesLoading && (
              <p aria-live="polite" className="page-note">
                Loading medicines...
              </p>
            )}
            {medicinesError && (
              <p className="order-message order-message-error" role="alert">
                Medicines could not be loaded.
              </p>
            )}
          </div>

          <div className="order-field">
            <label htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              min="1"
              name="quantity"
              onChange={handleChange}
              required
              step="1"
              type="number"
              value={formData.quantity}
            />
          </div>

          <div className="order-field">
            <label htmlFor="orderDate">Order Date</label>
            <input
              id="orderDate"
              name="orderDate"
              onChange={handleChange}
              required
              type="date"
              value={formData.orderDate}
            />
          </div>
        </div>

        <button
          className="order-submit"
          disabled={medicinesLoading || medicinesError || medicines.length === 0 || isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>

      {message && (
        <p
          aria-live="polite"
          className={`order-message order-message-${messageType}`}
          role={messageType === 'error' ? 'alert' : 'status'}
        >
          {message}
        </p>
      )}
    </div>
  )
}

export default Order