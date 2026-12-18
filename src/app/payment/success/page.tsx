'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PaymentSuccess() {
  const router = useRouter();
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetch('/api/user')
        .then((res) => res.json())
        .then((data) => {
          if (data.user) setCredits(data.user.credits);
        });
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-md max-w-md w-full text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Received!</h1>
        <p className="text-gray-600 mb-6">
          Your credits have been added to your account.
        </p>
        {credits !== null && (
          <p className="text-lg font-semibold text-blue-600 mb-6">
            New Credit Balance: {credits}
          </p>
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