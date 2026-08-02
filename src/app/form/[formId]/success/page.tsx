import { Suspense } from 'react';
import SuccessClient from './SuccessClient';

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div style={{
        minHeight: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(160deg, #F0FDF4 0%, #ECFDF5 35%, #EFF6FF 100%)',
        fontFamily: 'Inter, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '60px', height: '60px', borderRadius: '50%',
            border: '4px solid #E2E8F0', borderTopColor: '#059669',
            animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem'
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: '#64748B', fontSize: '1.1rem', fontWeight: 600 }}>Loading...</p>
        </div>
      </div>
    }>
      <SuccessClient />
    </Suspense>
  );
}
