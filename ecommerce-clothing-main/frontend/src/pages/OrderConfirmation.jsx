import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import API from '../api/axios';
import './OrderConfirmation.css';

export default function OrderConfirmation() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get(`/orders/${id}/`)
            .then(res => setOrder(res.data))
            .catch(err => console.error("Could not fetch order data:", err))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="loading-page"><div className="spinner"></div></div>;

    return (
        <div className="confirmation-page">
            <div className="confirmation-card">
                <div className="success-icon-container">
                    <div className="success-icon">✓</div>
                </div>
                
                <h1>Thanks for shopping!</h1>
                <p className="confirmation-message">
                    Your order has been placed successfully and is now being processed.
                </p>
                
                {order && (
                    <div className="order-summary-box">
                        <div className="summary-row">
                            <span>Order Number</span>
                            <strong>#{order.id}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Date</span>
                            <strong>{new Date(order.created_at).toLocaleDateString('en-US')}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Total Amount</span>
                            <strong className="total-amount">₹{parseFloat(order.total_amount).toFixed(2)}</strong>
                        </div>
                    </div>
                )}
                
                <div className="confirmation-actions">
                    <Link to={`/orders/${id}`} className="btn-primary">View Order Details</Link>
                    <Link to="/products" className="btn-secondary">Continue Shopping</Link>
                </div>
            </div>
        </div>
    );
}
