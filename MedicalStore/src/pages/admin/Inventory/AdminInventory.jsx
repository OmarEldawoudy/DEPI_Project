// src/pages/admin/Inventory/AdminInventory.jsx
import { useEffect, useState, useCallback } from 'react'
import { FaPlus, FaSearch, FaTimes, FaBoxes } from 'react-icons/fa'
import { toast } from 'react-toastify'

import api, { getError } from '../../../services/api'
import { useProducts } from '../../../context/ProductsContext'

// reuse your existing admin styles (no new CSS)
import '../Categories/AdminCategories.css'
import '../Orders/AdminOrders.css'

const MOVEMENT = { 1: 'Stock In', 2: 'Sale', 3: 'Adjustment', 4: 'Return', 5: 'Damaged', 6: 'Expired', 7: 'Damaged Return' }
const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-')

function AdminInventory() {
    const { products } = useProducts()
    const [batches, setBatches] = useState([])
    const [expiring, setExpiring] = useState([])
    const [movements, setMovements] = useState([])
    const [suppliers, setSuppliers] = useState([])
    const [search, setSearch] = useState('')
    const [modal, setModal] = useState(null) // 'batch' | 'movement' | null

    const [batchForm, setBatchForm] = useState({
        productId: '', supplierId: '', batchNumber: '', manufactureDate: '', expiryDate: '', quantityReceived: '', purchasePrice: '',
    })
    const [moveForm, setMoveForm] = useState({
        productBatchId: '', movementType: '1', quantity: '', isIncrease: 'false', notes: '',
    })

    const load = useCallback(async () => {
        try {
            const [b, m, s, x] = await Promise.all([
                api.get('/api/ProductBatches'),
                api.get('/api/StockMovements'),
                api.get('/api/Suppliers'),
                api.get('/api/ProductBatches/expiring?days=30'),
            ])
            setBatches(b.data)
            setMovements(m.data)
            setSuppliers(s.data)
            setExpiring(x.data)
        } catch (e) { toast.error(getError(e)) }
    }, [])

    useEffect(() => { load() }, [load])

    const filtered = batches.filter((b) =>
        `${b.productName} ${b.batchNumber}`.toLowerCase().includes(search.toLowerCase())
    )
    const totalAvailable = batches.reduce((t, b) => t + b.quantityAvailable, 0)

    // Expiry alerts (8 Dec): the API returns batches that still hold stock and
    // are already expired or expire within 30 days.
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const expiredBatches = expiring.filter(
        (b) => b.expiryDate && new Date(b.expiryDate) < today
    )

    const soonBatches = expiring.filter(
        (b) => b.expiryDate && new Date(b.expiryDate) >= today
    )

    const daysLeft = (date) => {
        const expiry = new Date(date)
        expiry.setHours(0, 0, 0, 0)
        return Math.round((expiry - today) / 86400000)
    }

    const saveBatch = async (e) => {
        e.preventDefault()
        try {
            await api.post('/api/ProductBatches', {
                productId: Number(batchForm.productId),
                supplierId: batchForm.supplierId ? Number(batchForm.supplierId) : null,
                batchNumber: batchForm.batchNumber.trim(),
                manufactureDate: batchForm.manufactureDate || null,
                expiryDate: batchForm.expiryDate || null,
                quantityReceived: Number(batchForm.quantityReceived),
                purchasePrice: Number(batchForm.purchasePrice),
            })
            toast.success('Batch added.')
            setModal(null)
            load()
        } catch (err) { toast.error(getError(err)) }
    }

    const saveMovement = async (e) => {
        e.preventDefault()
        try {
            await api.post('/api/StockMovements', {
                productBatchId: Number(moveForm.productBatchId),
                movementType: Number(moveForm.movementType),
                quantity: Number(moveForm.quantity),
                isIncrease: moveForm.movementType === '3' ? moveForm.isIncrease === 'true' : null,
                notes: moveForm.notes || null,
            })
            toast.success('Stock movement saved.')
            setModal(null)
            load()
        } catch (err) { toast.error(getError(err)) }
    }

    const setB = (e) => setBatchForm((p) => ({ ...p, [e.target.name]: e.target.value }))
    const setM = (e) => setMoveForm((p) => ({ ...p, [e.target.name]: e.target.value }))

    return (
        <div className="admin-orders-page">
            <div className="admin-categories-heading">
                <div>
                    <span>STORE MANAGEMENT</span>
                    <h1>Inventory</h1>
                    <p>Stock batches and stock movements.</p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button className="add-category-btn" onClick={() => setModal('movement')}>
                        <FaBoxes /> Stock Movement
                    </button>
                    <button className="add-category-btn" onClick={() => setModal('batch')}>
                        <FaPlus /> Add Batch
                    </button>
                </div>
            </div>

            <div className="orders-summary-cards">
                <div><span>Batches</span><strong>{batches.length}</strong></div>
                <div><span>Units Available</span><strong>{totalAvailable.toLocaleString('en-US')}</strong></div>
                <div><span>Movements</span><strong>{movements.length}</strong></div>
                <div><span>Expired Batches</span><strong>{expiredBatches.length}</strong></div>
                <div><span>Expiring In 30 Days</span><strong>{soonBatches.length}</strong></div>
            </div>

            {expiring.length > 0 && (
                <div className="admin-orders-table-container" style={{ marginBottom: 24 }}>
                    <div className="admin-orders-table-heading">
                        <h3>Expiry Alerts</h3>
                        <span>{expiring.length} Batches With Stock</span>
                    </div>
                    <div className="admin-orders-table-scroll">
                        <table className="admin-orders-table">
                            <thead>
                                <tr><th>Product</th><th>Batch</th><th>Expiry</th><th>Days Left</th><th>Available</th></tr>
                            </thead>
                            <tbody>
                                {expiring.slice(0, 8).map((b) => {
                                    const left = daysLeft(b.expiryDate)
                                    return (
                                        <tr key={b.id}>
                                            <td>{b.productName}</td>
                                            <td>{b.batchNumber}</td>
                                            <td>{fmt(b.expiryDate)}</td>
                                            <td>{left < 0 ? `Expired ${Math.abs(left)} days ago` : `${left} days`}</td>
                                            <td>{b.quantityAvailable}</td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                    {expiring.length > 8 && (
                        <div className="orders-empty">
                            <p>Showing the 8 soonest. The batches table below lists all of them.</p>
                        </div>
                    )}
                </div>
            )}

            <div className="orders-management-toolbar">
                <div className="orders-search">
                    <FaSearch />
                    <input type="text" placeholder="Search by product or batch..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
            </div>

            <div className="admin-orders-table-container">
                <div className="admin-orders-table-heading"><h3>Batches</h3><span>{filtered.length} Batches</span></div>
                <div className="admin-orders-table-scroll">
                    <table className="admin-orders-table">
                        <thead>
                            <tr><th>ID</th><th>Product</th><th>Batch</th><th>Supplier</th><th>Expiry</th><th>Received</th><th>Available</th><th>Cost</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                            {filtered.map((b) => (
                                <tr key={b.id}>
                                    <td className="admin-order-id">#{b.id}</td>
                                    <td>{b.productName}</td>
                                    <td>{b.batchNumber}</td>
                                    <td>{b.supplierName || '-'}</td>
                                    <td>{fmt(b.expiryDate)}</td>
                                    <td>{b.quantityReceived}</td>
                                    <td>{b.quantityAvailable}</td>
                                    <td className="admin-order-amount">{b.purchasePrice.toLocaleString('en-US')} EGP</td>
                                    <td><span className={`admin-order-status ${b.isActive ? 'completed' : 'cancelled'}`}>{b.isActive ? 'Active' : 'Inactive'}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filtered.length === 0 && <div className="orders-empty"><h3>No Batches Found</h3></div>}
                </div>
            </div>

            <div className="admin-orders-table-container" style={{ marginTop: 24 }}>
                <div className="admin-orders-table-heading"><h3>Stock Movements</h3><span>{movements.length} Movements</span></div>
                <div className="admin-orders-table-scroll">
                    <table className="admin-orders-table">
                        <thead>
                            <tr><th>Date</th><th>Product</th><th>Batch</th><th>Type</th><th>Qty</th><th>By</th><th>Notes</th></tr>
                        </thead>
                        <tbody>
                            {movements.map((m) => (
                                <tr key={m.id}>
                                    <td>{fmt(m.movementDateUtc)}</td>
                                    <td>{m.productName}</td>
                                    <td>{m.batchNumber}</td>
                                    <td>{MOVEMENT[m.movementType] || m.movementType}</td>
                                    <td>{m.quantity}</td>
                                    <td>{m.createdByUserName || '-'}</td>
                                    <td>{m.notes || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {movements.length === 0 && <div className="orders-empty"><h3>No Movements Yet</h3></div>}
                </div>
            </div>

            {modal === 'batch' && (
                <div className="category-modal-overlay" onClick={() => setModal(null)}>
                    <div className="category-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="category-modal-heading">
                            <h2>Add Batch</h2>
                            <button onClick={() => setModal(null)}><FaTimes /></button>
                        </div>
                        <form onSubmit={saveBatch}>
                            <label>Product</label>
                            <select name="productId" value={batchForm.productId} onChange={setB} required>
                                <option value="">Select product</option>
                                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                            <label>Supplier</label>
                            <select name="supplierId" value={batchForm.supplierId} onChange={setB}>
                                <option value="">No supplier</option>
                                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <label>Batch Number</label>
                            <input name="batchNumber" value={batchForm.batchNumber} onChange={setB} required />
                            <label>Manufacture Date</label>
                            <input type="date" name="manufactureDate" value={batchForm.manufactureDate} onChange={setB} />
                            <label>Expiry Date</label>
                            <input type="date" name="expiryDate" value={batchForm.expiryDate} onChange={setB} />
                            <label>Quantity Received</label>
                            <input type="number" min="1" name="quantityReceived" value={batchForm.quantityReceived} onChange={setB} required />
                            <label>Purchase Price (per unit)</label>
                            <input type="number" min="0.01" step="0.01" name="purchasePrice" value={batchForm.purchasePrice} onChange={setB} required />
                            <div className="category-modal-actions">
                                <button type="button" onClick={() => setModal(null)}>Cancel</button>
                                <button type="submit">Save Batch</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {modal === 'movement' && (
                <div className="category-modal-overlay" onClick={() => setModal(null)}>
                    <div className="category-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="category-modal-heading">
                            <h2>Stock Movement</h2>
                            <button onClick={() => setModal(null)}><FaTimes /></button>
                        </div>
                        <form onSubmit={saveMovement}>
                            <label>Batch</label>
                            <select name="productBatchId" value={moveForm.productBatchId} onChange={setM} required>
                                <option value="">Select batch</option>
                                {batches.map((b) => <option key={b.id} value={b.id}>{b.productName} - {b.batchNumber} ({b.quantityAvailable})</option>)}
                            </select>
                            <label>Type</label>
                            <select name="movementType" value={moveForm.movementType} onChange={setM}>
                                <option value="1">Stock In</option>
                                <option value="3">Adjustment</option>
                                <option value="5">Damaged</option>
                                <option value="6">Expired</option>
                            </select>
                            {moveForm.movementType === '3' && (
                                <>
                                    <label>Adjustment direction</label>
                                    <select name="isIncrease" value={moveForm.isIncrease} onChange={setM}>
                                        <option value="true">Increase stock</option>
                                        <option value="false">Decrease stock</option>
                                    </select>
                                </>
                            )}
                            <label>Quantity</label>
                            <input type="number" min="1" name="quantity" value={moveForm.quantity} onChange={setM} required />
                            <label>Notes</label>
                            <textarea name="notes" rows="3" value={moveForm.notes} onChange={setM} />
                            <div className="category-modal-actions">
                                <button type="button" onClick={() => setModal(null)}>Cancel</button>
                                <button type="submit">Save Movement</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminInventory
