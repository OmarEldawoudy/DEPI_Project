// src/pages/customer/Wholesale/WholesaleApply.jsx
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import api, { getError } from '../../../services/api'

// reuse existing form styles
import '../../admin/Categories/AdminCategories.css'

const STATUS = { 1: 'Pending review', 2: 'Approved', 3: 'Rejected' }

function WholesaleApply() {
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [form, setForm] = useState({ businessName: '', businessAddress: '', taxNumber: '' })

    const load = async () => {
        try {
            const { data } = await api.get('/api/Wholesale/me')
            setProfile(data)
        } catch (e) {
            if (e.response?.status !== 404) toast.error(getError(e))
            setProfile(null)
        } finally { setLoading(false) }
    }

    useEffect(() => { load() }, [])

    const change = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

    const submit = async (e) => {
        e.preventDefault()
        try {
            await api.post('/api/Wholesale/apply', { ...form, taxNumber: form.taxNumber || null })
            toast.success('Request sent. We will review it soon.')
            load()
        } catch (err) { toast.error(getError(err)) }
    }

    if (loading) return null

    const status = profile?.approvalStatus
    const canApply = !profile || status === 3 || status === 'Rejected'

    return (
        <div className="container py-5" style={{ maxWidth: 560 }}>
            <h2>Wholesale Account</h2>
            <p>Apply to buy in bulk at wholesale prices.</p>

            {profile && (
                <p>
                    <strong>{profile.businessName}</strong>: {STATUS[status] || status}
                </p>
            )}

            {canApply && (
                <form onSubmit={submit} className="category-modal" style={{ boxShadow: 'none', padding: 0 }}>
                    <label>Business Name</label>
                    <input name="businessName" value={form.businessName} onChange={change} required />
                    <label>Business Address</label>
                    <input name="businessAddress" value={form.businessAddress} onChange={change} required />
                    <label>Tax Number (optional)</label>
                    <input name="taxNumber" value={form.taxNumber} onChange={change} />
                    <div className="category-modal-actions">
                        <button type="submit">Send Request</button>
                    </div>
                </form>
            )}
        </div>
    )
}

export default WholesaleApply
