// src/components/customer/AccountExtras/ChangePasswordSection.jsx
import { useState } from 'react'
import { toast } from 'react-toastify'

import api, { getError } from '../../../services/api'

function ChangePasswordSection() {
    const [open, setOpen] = useState(false)
    const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' })

    const change = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

    const submit = async (e) => {
        e.preventDefault()
        if (form.newPassword.length < 8) { toast.error('New password must be at least 8 characters.'); return }
        try {
            await api.put('/api/Users/me/change-password', form)
            toast.success('Password changed.')
            setForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
            setOpen(false)
        } catch (err) { toast.error(getError(err)) }
    }

    if (!open) {
        return <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setOpen(true)}>Change Password</button>
    }

    return (
        <form onSubmit={submit} style={{ maxWidth: 360 }}>
            <input className="form-control mb-2" type="password" name="currentPassword" placeholder="Current password" value={form.currentPassword} onChange={change} required />
            <input className="form-control mb-2" type="password" name="newPassword" placeholder="New password (8+ characters)" value={form.newPassword} onChange={change} required />
            <input className="form-control mb-2" type="password" name="confirmNewPassword" placeholder="Confirm new password" value={form.confirmNewPassword} onChange={change} required />
            <button type="submit" className="btn btn-dark btn-sm me-2">Save</button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setOpen(false)}>Cancel</button>
        </form>
    )
}

export default ChangePasswordSection
