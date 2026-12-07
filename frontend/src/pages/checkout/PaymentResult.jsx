// frontend/src/pages/checkout/PaymentResult.jsx
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import paymentService from '../../services/paymentService';
import Button from '../../components/common/Button';
import './PaymentResult.css';

const PaymentResult = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('processing');
  const [message, setMessage] = useState('Verifying your payment with Chapa...');

  useEffect(() => {
    const txRef = searchParams.get('tx_ref');
    if (txRef) {
      paymentService.verify(txRef)
        .then(res => {
          if (res.status === 'success') {
            setStatus('success');
            setMessage('Payment successful! Your orders have been sent to the respective shops.');
          } else {
            setStatus('failed');
            setMessage('Payment could not be verified or was cancelled. Please check your order history.');
          }
        })
        .catch(err => {
          setStatus('failed');
          setMessage(err.response?.data?.message || 'An error occurred during verification.');
        });
    } else {
      setStatus('failed');
      setMessage('No transaction reference found.');
    }
  }, [searchParams]);

  return (
    <div className="payment-result-container">
      <div className="result-card">
        {status === 'processing' && <div className="loader">Processing...</div>}
        {status === 'success' && <h1 className="text-success">✅ Payment Successful</h1>}
        {status === 'failed' && <h1 className="text-error">❌ Payment Issue</h1>}
        <p>{message}</p>
        <Link to="/orders"><Button variant="primary">View My Orders</Button></Link>
      </div>
    </div>
  );
};

export default PaymentResult;