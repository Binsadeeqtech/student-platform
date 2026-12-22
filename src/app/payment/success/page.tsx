'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reference = searchParams.get('merchant_reference') || searchParams.get('reference');
  const [credits, setCredits] = useState<number | null>(null);
  const [verifying, setVerifying] = useState(true);
  const [message, setMessage] = useState('Verifying your payment...');

  useEffect(() => {
    const verifyPayment = async () => {
      if (reference) {
        try {
          const res = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ merchantReference: reference }),
          });
          const data = await res.json();
          if (data.success) {
            setMessage('Payment confirmed! Credits added.');
          } else {
            setMessage(data.message || 'Payment is still processing...');
          }
        } catch (err) {
          setMessage('Could not verify payment automatically.');
        }
      }

      fetch('/api/user')
        .then((res) => res.json())
        .then((data) => {
          if (data.user) setCredits(data.user.credits);
        });

      setVerifying(false);
    };

    verifyPayment();
  }, [reference]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-md max-w-md w-full text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
        <p className="text-gray-600 mb-6">{message}</p>

        {verifying ? (
          <p className="text-sm text-gray-500 mb-6">Please wait while we confirm your payment...</p>
        ) : (
          credits !== null && (
            <p className="text-lg font-semibold text-blue-600 mb-6">
              New Credit Balance: {credits}
            </p>
          )
        )}

        <button
          onClick={() => router.push('/dashboard')}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50">Loading...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}