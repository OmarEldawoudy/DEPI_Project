// src/components/customer/AccountExtras/AddressesSection.jsx
// Replaces the "No saved address yet" placeholder card in MyAccount.
import { useEffect, useState, useCallback } from 'react'
import { FaMapMarkerAlt } from 'react-icons/fa'
import { toast } from 'react-toastify'

import api, { getError } from '../../../services/api'

const empty = { addressLabel: '', fullAddress: '', city: '', state: '', postalCode: '', isDefault: false }

function AddressesSection() {
    const [addresses, setAddresses] = useState([])
    const [form, setForm] = useState(empty)
    const [editingId, setEditingId] = useState(null)
    const [open, setOpen] = useState(false)

    const load = useCallback(async () => {
        try {
            const { data } = await api.get('/api/Addresses')
            setAddresses(data)
        } catch (e) { toast.error(getError(e)) }
    }, [])

    useEffect(() => { load() }, [load])

    const change = (e) => {
        const { name, value, type, checked } = e.target
        setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
    }

    const edit = (a) => {
        setEditingId(a.id)
        setForm({ addressLabel: a.addressLabel, fullAddress: a.fullAddress, city: a.city, state: a.state || '', postalCode: a.postalCode || '', isDefault: a.isDefault })
        setOpen(true)
    }

    const submit = async (e) => {
        e.preventDefault()
        try {
            if (editingId) await api.put(`/api/Addresses/${editingId}`, form)
            else await api.post('/api/Addresses', form)
            toast.success('Address saved.')
            setOpen(false); setEditingId(null); setForm(empty)
            load()
        } catch (err) { toast.error(getError(err)) }
    }

    const remove = async (id) => {
        if (!window.confirm('Delete this address?')) return
        try { await api.delete(`/api/Addresses/${id}`); load() }
        catch (err) { toast.error(getError(err)) }
    }

    return (
        <>
            {addresses.length === 0 && (
                <div className="account-address-card">
                    <div className="address-card-icon"><FaMapMarkerAlt /></div>
                    <div className="address-card-info">
                        <strong>No saved address yet</strong>
                        <p>Add one to speed up checkout.</p>
                    </div>
                </div>
            )}

            {addresses.map((a) => (
                <div className="account-address-card" key={a.id}>
                    <div className="address-card-icon"><FaMapMarkerAlt /></div>
                    <div className="address-card-info">
                        <strong>{a.addressLabel}{a.isDefault ? ' (Default)' : ''}</strong>
                        <p>{a.fullAddress}, {a.city}{a.state ? `, ${a.state}` : ''}</p>
                        <button type="button" className="btn btn-link btn-sm p-0 me-3" onClick={() => edit(a)}>Edit</button>
                        <button type="button" className="btn btn-link btn-sm p-0 text-danger" onClick={() => remove(a.id)}>Delete</button>
                    </div>
                </div>
            ))}

            {!open && (
                <button type="button" className="btn btn-outline-dark btn-sm mt-2" onClick={() => { setEditingId(null); setForm(empty); setOpen(true) }}>
                    Add Address
                </button>
            )}

            {open && (
                <form onSubmit={submit} className="mt-3">
                    <input className="form-control mb-2" name="addressLabel" placeholder="Label (Home, Work...)" value={form.addressLabel} onChange={change} required />
                    <input className="form-control mb-2" name="fullAddress" placeholder="Full address" value={form.fullAddress} onChange={change} required />
                    <input className="form-control mb-2" name="city" placeholder="City" value={form.city} onChange={change} required />
                    <input className="form-control mb-2" name="state" placeholder="State (optional)" value={form.state} onChange={change} />
                    <input className="form-control mb-2" name="postalCode" placeholder="Postal code (optional)" value={form.postalCode} onChange={change} />
                    <label className="d-block mb-2"><input type="checkbox" name="isDefault" checked={form.isDefault} onChange={change} /> Make default</label>
                    <button type="submit" className="btn btn-dark btn-sm me-2">Save</button>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setOpen(false)}>Cancel</button>
                </form>
            )}
        </>
    )
}

export default AddressesSection
