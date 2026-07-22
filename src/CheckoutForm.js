import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import API from './api';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

function CheckoutInner({ orderId }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);

    try {
      // Create PaymentIntent on server
      const res = await API.createPaymentIntent(orderId);
      const clientSecret = res.clientSecret;

      const card = elements.getElement(CardElement);
      const confirm = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card },
      });

      if (confirm.error) {
        setMessage(confirm.error.message);
      } else if (confirm.paymentIntent && confirm.paymentIntent.status === 'succeeded') {
        setMessage('Payment successful — thank you!');
      } else {
        setMessage('Payment processing. Check order status later.');
      }
    } catch (err) {
      console.error('Checkout error', err);
      setMessage('Payment failed. Please try again.');
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardElement />
      <button type="submit" disabled={!stripe || loading}>
        {loading ? 'Processing...' : 'Pay'}
      </button>
      {message && <div>{message}</div>}
    </form>
  );
}

export default function CheckoutForm({ orderId }) {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutInner orderId={orderId} />
    </Elements>
  );
}
