import { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../api/axios';
import './Payment.css';

export default function Payment() {
    const location = useLocation();
    const navigate = useNavigate();
    const { cart, loading: cartLoading, fetchCart } = useCart();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const [paymentMethod, setPaymentMethod] = useState('card');
    
    // Form data for payment (mocked for UI purposes)
    const [paymentForm, setPaymentForm] = useState({
        nameOnCard: '',
        cardNumber: '',
        expiry: '',
        cvv: ''
    });

    const shippingForm = location.state?.form;

    if (cartLoading) {
        return <div className="loading-page"><div className="spinner"></div></div>;
    }

    // Redirect back to checkout if shipping info is missing
    if (!cartLoading && (!shippingForm || cart.items.length === 0)) {
        return <Navigate to="/checkout" replace />;
    }

    const update = (field) => (e) => setPaymentForm({ ...paymentForm, [field]: e.target.value });

    // Formatting card number with spaces every 4 digits
    const handleCardNumberChange = (e) => {
        const val = e.target.value.replace(/\D/g, '');
        let formattedVal = '';
        for (let i = 0; i < val.length; i += 4) {
            if (i > 0) formattedVal += ' ';
            formattedVal += val.substring(i, i + 4);
        }
        setPaymentForm({ ...paymentForm, cardNumber: formattedVal });
    };
    
    // Formatting expiry as MM/YY
    const handleExpiryChange = (e) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length >= 2) {
            val = val.substring(0, 2) + '/' + val.substring(2, 4);
        }
        setPaymentForm({ ...paymentForm, expiry: val });
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            // Simulate payment processing delay for Card and GPay
            if (paymentMethod !== 'cod') {
                await new Promise(resolve => setTimeout(resolve, 1500));
            }
            
            // Create the order in the backend with the shipping info and payment method
            const orderPayload = {
                ...shippingForm,
                payment_method: paymentMethod
            };
            
            const { data } = await API.post('/orders/create/', orderPayload);
            await fetchCart();
            
            // Show popup message
            alert("Thanks for shopping with us!");
            
            // Navigate to order confirmation
            navigate(`/order-confirmation/${data.id}`, { state: { justOrdered: true } });
        } catch (err) {
            setError(err.response?.data?.error || 'Payment failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="payment-page">
            <div className="payment-container">
                <div className="payment-header">
                    <h1>Payment Details</h1>
                    <p>Complete your purchase</p>
                </div>
                
                <div className="payment-content">
                    <form onSubmit={handlePayment} className="payment-form">
                        {error && <div className="auth-error">{error}</div>}
                        
                        <div className="payment-methods">
                            <label className={`payment-method-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
                                <input 
                                    type="radio" 
                                    name="paymentMethod" 
                                    value="card" 
                                    checked={paymentMethod === 'card'}
                                    onChange={(e) => setPaymentMethod(e.target.value)} 
                                />
                                <span className="method-name">Credit/Debit Card</span>
                            </label>
                            <label className={`payment-method-option ${paymentMethod === 'gpay' ? 'selected' : ''}`}>
                                <input 
                                    type="radio" 
                                    name="paymentMethod" 
                                    value="gpay" 
                                    checked={paymentMethod === 'gpay'}
                                    onChange={(e) => setPaymentMethod(e.target.value)} 
                                />
                                <span className="method-name">Google Pay</span>
                            </label>
                            <label className={`payment-method-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                                <input 
                                    type="radio" 
                                    name="paymentMethod" 
                                    value="cod" 
                                    checked={paymentMethod === 'cod'}
                                    onChange={(e) => setPaymentMethod(e.target.value)} 
                                />
                                <span className="method-name">Cash on Delivery</span>
                            </label>
                        </div>
                        
                        {paymentMethod === 'card' && (
                            <div className="card-details-section fade-in">
                                <div className="form-group">
                                    <label>Name on Card *</label>
                                    <input 
                                        type="text" 
                                        value={paymentForm.nameOnCard} 
                                        onChange={update('nameOnCard')} 
                                        placeholder="John Doe" 
                                        required 
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Card Number *</label>
                                    <input 
                                        type="text" 
                                        value={paymentForm.cardNumber} 
                                        onChange={handleCardNumberChange} 
                                        placeholder="0000 0000 0000 0000" 
                                        maxLength="19"
                                        required 
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Expiry Date *</label>
                                        <input 
                                            type="text" 
                                            value={paymentForm.expiry} 
                                            onChange={handleExpiryChange} 
                                            placeholder="MM/YY" 
                                            maxLength="5"
                                            required 
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>CVV *</label>
                                        <input 
                                            type="password" 
                                            value={paymentForm.cvv} 
                                            onChange={update('cvv')} 
                                            placeholder="123" 
                                            maxLength="4"
                                            required 
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {paymentMethod === 'gpay' && (
                            <div className="gpay-section fade-in">
                                <p>You will be redirected to securely complete your payment with Google Pay.</p>
                                <div className="mock-gpay-btn">Proceed with GPay</div>
                            </div>
                        )}

                        {paymentMethod === 'cod' && (
                            <div className="cod-section fade-in">
                                <p>You can pay in cash when your order arrives. Extra handling charges may apply.</p>
                            </div>
                        )}

                        <div className="payment-total">
                            <span>Amount to pay</span>
                            <strong>₹{parseFloat(cart.total_price).toFixed(2)}</strong>
                        </div>
                        
                        <button type="submit" className="btn-primary btn-pay" disabled={loading}>
                            {loading ? 'Processing...' : paymentMethod === 'cod' ? 'Confirm Order' : `Pay ₹${parseFloat(cart.total_price).toFixed(2)}`}
                        </button>
                        
                        <button type="button" className="btn-secondary btn-back" onClick={() => navigate(-1)} disabled={loading}>
                            Back to Shipping
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
