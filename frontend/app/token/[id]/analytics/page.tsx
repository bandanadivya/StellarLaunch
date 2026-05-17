'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function Analytics() {
  const params = useParams();
  const contractId = params.id as string;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">📊</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Coming Soon</h1>
        <p className="text-gray-600 mb-8">
          Token analytics dashboard will be available in a future update.
        </p>
        <Link href={`/token/${contractId}`}>
          <button className="btn-primary">
            Back to Token
          </button>
        </Link>
      </div>
    </div>
  );
}