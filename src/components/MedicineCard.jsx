function getStockStatus(stock) {
  if (stock === 0) {
    return 'Out of Stock'
  }

  if (stock > 0 && stock <= 10) {
    return 'Low Stock'
  }

  return 'In Stock'
}

function MedicineCard({ medicine, onViewDetails }) {
  const stockStatus = getStockStatus(medicine.stock)
  const stockStatusClass = stockStatus.toLowerCase().replaceAll(' ', '-')

  return (
    <article className="medicine-card">
      <div className="medicine-card-heading">
        <div>
          <p className="medicine-category">{medicine.category}</p>
          <h2>{medicine.name}</h2>
        </div>
        <p className="medicine-price">${medicine.price.toFixed(2)}</p>
      </div>

      <p className="medicine-description">{medicine.description}</p>

      <dl className="medicine-card-meta">
        <div>
          <dt>Manufacturer</dt>
          <dd>{medicine.manufacturer}</dd>
        </div>
        <div>
          <dt>Dosage</dt>
          <dd>{medicine.dosage}</dd>
        </div>
        <div>
          <dt>Prescription Required</dt>
          <dd>{medicine.prescriptionRequired ? 'Yes' : 'No'}</dd>
        </div>
      </dl>

      <div className="medicine-card-footer">
        <div className="medicine-stock">
          <span className={`stock-status stock-${stockStatusClass}`}>
            {stockStatus}
          </span>
          <span className="stock-quantity">Available Stock: {medicine.stock}</span>
        </div>
        <button
          className="details-button"
          onClick={() => onViewDetails(medicine)}
          type="button"
        >
          View Details
        </button>
      </div>
    </article>
  )
}

export default MedicineCard