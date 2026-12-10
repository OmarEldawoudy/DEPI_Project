// src/components/customer/ProductReviews/ProductReviews.jsx
import { useEffect, useState, useCallback } from 'react'
import { FaStar } from 'react-icons/fa'
import { toast } from 'react-toastify'

import api, { getError } from '../../../services/api'
import { useAuth } from '../../../context/AuthContext'
import { useProducts } from '../../../context/ProductsContext'

function ProductReviews({ productId }) {
    const { user, isAdmin } = useAuth()
    const { reloadProducts } = useProducts()
    const [reviews, setReviews] = useState([])
    const [rating, setRating] = useState(5)
    const [comment, setComment] = useState('')

    const load = useCallback(async () => {
        try {
            const { data } = await api.get(`/api/products/${productId}/reviews`)
            setReviews(data)
        } catch (e) { toast.error(getError(e)) }
    }, [productId])

    useEffect(() => { load() }, [load])

    const submit = async (e) => {
        e.preventDefault()
        try {
            await api.post(`/api/products/${productId}/reviews`, { rating, comment: comment.trim() || null })
            toast.success('Thanks for your review!')
            setComment('')
            setRating(5)
            load()
            reloadProducts() // refresh the rating and count shown at the top of the page
        } catch (err) { toast.error(getError(err)) }
    }

    const remove = async (id) => {
        if (!window.confirm('Delete this review?')) return
        try { await api.delete(`/api/ProductReviews/${id}`); load(); reloadProducts() }
        catch (err) { toast.error(getError(err)) }
    }

    // One review per user: the API refuses a second one.
    const myReview = user ? reviews.find((r) => r.userId === user.id) : null

    const average = reviews.length
        ? (reviews.reduce((t, r) => t + r.rating, 0) / reviews.length).toFixed(1)
        : null

    return (
        <div className="mt-5">
            <h3>Customer Reviews {average && <small>({average} / 5 from {reviews.length})</small>}</h3>

            {reviews.length === 0 && <p>No reviews yet.</p>}

            {reviews.map((r) => (
                <div key={r.id} className="border-bottom py-3">
                    <div className="d-flex justify-content-between align-items-center">
                        <strong>{r.userName}</strong>
                        <span>
                            {[1, 2, 3, 4, 5].map((n) => (
                                <FaStar key={n} color={n <= r.rating ? '#f5b301' : '#d0d5dd'} />
                            ))}
                        </span>
                    </div>
                    {r.comment && <p className="mb-1 mt-2">{r.comment}</p>}
                    <small className="text-muted">{new Date(r.createdAtUtc).toLocaleDateString('en-US')}</small>
                    {(isAdmin || r.userId === user?.id) && (
                        <button type="button" className="btn btn-link btn-sm text-danger" onClick={() => remove(r.id)}>Delete</button>
                    )}
                </div>
            ))}

            {user && myReview ? (
                <p className="mt-3">You already reviewed this product. Delete your review to write a new one.</p>
            ) : user ? (
                <form onSubmit={submit} className="mt-4">
                    <label className="form-label">Your rating</label>
                    <div className="mb-2">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button key={n} type="button" className="btn btn-link p-0 me-1" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                                <FaStar size={22} color={n <= rating ? '#f5b301' : '#d0d5dd'} />
                            </button>
                        ))}
                    </div>
                    <textarea className="form-control mb-2" rows="3" placeholder="Write your review (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
                    <button type="submit" className="btn btn-dark">Submit Review</button>
                </form>
            ) : (
                <p className="mt-3">Sign in to write a review.</p>
            )}
        </div>
    )
}

export default ProductReviews
