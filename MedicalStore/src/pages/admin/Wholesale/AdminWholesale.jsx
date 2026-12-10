// src/pages/admin/Wholesale/AdminWholesale.jsx
import { useEffect, useState, useCallback } from 'react'
import { FaCheck, FaTimes } from 'react-icons/fa'
import { toast } from 'react-toastify'

import api, { getError } from '../../../services/api'

import '../Orders/AdminOrders.css'
import '../Categories/AdminCategories.css'

function AdminWholesale() {
    const [requests, setRequests] = useState([])

    const load = useCallback(async () => {
        try {
            const { data } = await api.get('/api/Wholesale/pending')
            setRequests(data)
        } catch (e) { toast.error(getError(e)) }
    }, [])

    useEffect(() => { load() }, [load])

    // WholesaleApprovalStatus: 2 = Approved, 3 = Rejected
    const review = async (id, approvalStatus) => {
        try {
            await api.patch(`/api/Wholesale/${id}/review`, { approvalStatus })
            toast.success(approvalStatus === 2 ? 'Wholesale account approved.' : 'Request rejected.')
            load()
        } catch (e) { toast.error(getError(e)) }
    }

    return (
        <div className="admin-orders-page">
            <div className="admin-categories-heading">
                <div>
                    <span>STORE MANAGEMENT</span>
                    <h1>Wholesale Requests</h1>
                    <p>Approve businesses that want wholesale prices.</p>
                </div>
            </div>

            <div className="admin-orders-table-container">
                <div className="admin-orders-table-heading"><h3>Pending Requests</h3><span>{requests.length} Requests</span></div>
                <div className="admin-orders-table-scroll">
                    <table className="admin-orders-table">
                        <thead><tr><th>Business</th><th>Customer</th><th>Email</th><th>Address</th><th>Tax No.</th><th>Actions</th></tr></thead>
                        <tbody>
                            {requests.map((r) => (
                                <tr key={r.id}>
                                    <td className="admin-order-id">{r.businessName}</td>
                                    <td>{r.userName}</td>
                                    <td>{r.email}</td>
                                    <td>{r.businessAddress}</td>
                                    <td>{r.taxNumber || '-'}</td>
                                    <td>
                                        <div className="admin-row-actions">
                                            <button className="category-edit-btn" onClick={() => review(r.id, 2)} aria-label="Approve" title="Approve"><FaCheck /></button>
                                            <button className="category-delete-btn" onClick={() => review(r.id, 3)} aria-label="Reject" title="Reject"><FaTimes /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {requests.length === 0 && <div className="orders-empty"><h3>No Pending Requests</h3></div>}
                </div>
            </div>
        </div>
    )
}

export default AdminWholesale
