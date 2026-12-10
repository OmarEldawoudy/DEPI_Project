// src/pages/admin/Suppliers/AdminSuppliers.jsx
import { useEffect, useState, useCallback } from 'react'
import { FaPlus, FaSearch, FaEdit, FaTrash, FaTimes } from 'react-icons/fa'
import { toast } from 'react-toastify'

import api, { getError } from '../../../services/api'

import '../Categories/AdminCategories.css'
import '../Orders/AdminOrders.css'

const empty = { name: '', contactPerson: '', phone: '', email: '', address: '' }

function AdminSuppliers() {
    const [suppliers, setSuppliers] = useState([])
    const [search, setSearch] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [editing, setEditing] = useState(null)
    const [form, setForm] = useState(empty)

    const load = useCallback(async () => {
        try {
            const { data } = await api.get('/api/Suppliers')
            setSuppliers(data)
        } catch (e) { toast.error(getError(e)) }
    }, [])

    useEffect(() => { load() }, [load])

    const filtered = suppliers.filter((s) =>
        `${s.name} ${s.contactPerson || ''} ${s.phone}`.toLowerCase().includes(search.toLowerCase())
    )

    const openAdd = () => { setEditing(null); setForm(empty); setShowForm(true) }
    const openEdit = (s) => {
        setEditing(s)
        setForm({ name: s.name, contactPerson: s.contactPerson || '', phone: s.phone, email: s.email || '', address: s.address || '' })
        setShowForm(true)
    }
    const change = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

    const submit = async (e) => {
        e.preventDefault()
        try {
            if (editing) await api.put(`/api/Suppliers/${editing.id}`, { ...form, isActive: editing.isActive })
            else await api.post('/api/Suppliers', form)
            toast.success('Supplier saved.')
            setShowForm(false)
            load()
        } catch (err) { toast.error(getError(err)) }
    }

    const remove = async (id) => {
        if (!window.confirm('Delete this supplier?')) return
        try { await api.delete(`/api/Suppliers/${id}`); load() }
        catch (err) { toast.error(getError(err)) }
    }

    return (
        <div className="admin-orders-page">
            <div className="admin-categories-heading">
                <div>
                    <span>STORE MANAGEMENT</span>
                    <h1>Suppliers</h1>
                    <p>Manage the companies you buy stock from.</p>
                </div>
                <button className="add-category-btn" onClick={openAdd}><FaPlus /> Add Supplier</button>
            </div>

            <div className="orders-management-toolbar">
                <div className="orders-search">
                    <FaSearch />
                    <input type="text" placeholder="Search suppliers..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
            </div>

            <div className="admin-orders-table-container">
                <div className="admin-orders-table-heading"><h3>All Suppliers</h3><span>{filtered.length} Suppliers</span></div>
                <div className="admin-orders-table-scroll">
                    <table className="admin-orders-table">
                        <thead><tr><th>Name</th><th>Contact</th><th>Phone</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {filtered.map((s) => (
                                <tr key={s.id}>
                                    <td className="admin-order-id">{s.name}</td>
                                    <td>{s.contactPerson || '-'}</td>
                                    <td>{s.phone}</td>
                                    <td>{s.email || '-'}</td>
                                    <td><span className={`admin-order-status ${s.isActive ? 'completed' : 'cancelled'}`}>{s.isActive ? 'Active' : 'Inactive'}</span></td>
                                    <td>
                                        <div className="admin-row-actions">
                                            <button className="category-edit-btn" onClick={() => openEdit(s)} aria-label="Edit supplier" title="Edit supplier"><FaEdit /></button>
                                            <button className="category-delete-btn" onClick={() => remove(s.id)} aria-label="Delete supplier" title="Delete supplier"><FaTrash /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filtered.length === 0 && <div className="orders-empty"><h3>No Suppliers Found</h3></div>}
                </div>
            </div>

            {showForm && (
                <div className="category-modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="category-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="category-modal-heading">
                            <h2>{editing ? 'Edit Supplier' : 'Add Supplier'}</h2>
                            <button onClick={() => setShowForm(false)}><FaTimes /></button>
                        </div>
                        <form onSubmit={submit}>
                            <label>Name</label>
                            <input name="name" value={form.name} onChange={change} required />
                            <label>Contact Person</label>
                            <input name="contactPerson" value={form.contactPerson} onChange={change} />
                            <label>Phone</label>
                            <input name="phone" value={form.phone} onChange={change} required />
                            <label>Email</label>
                            <input type="email" name="email" value={form.email} onChange={change} />
                            <label>Address</label>
                            <textarea name="address" rows="3" value={form.address} onChange={change} />
                            <div className="category-modal-actions">
                                <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
                                <button type="submit">{editing ? 'Save Changes' : 'Create Supplier'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminSuppliers
