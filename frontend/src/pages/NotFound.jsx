import { ArrowLeft, Home } from 'lucide-react';
import Button from '../components/Button';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 640, textAlign: 'center' }}>
        <div className="panel" style={{ padding: '40px 24px', display: 'grid', gap: 16, justifyItems: 'center' }}>
          <span className="section-eyebrow">404</span>
          <h1 className="section-title" style={{ margin: 0 }}>Page not found</h1>
          <p className="text-muted" style={{ margin: 0 }}>
            The page you requested does not exist or may have moved. Use the links below to continue exploring Atish Renewables.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
            <Button to="/" variant="primary">
              <Home size={16} aria-hidden="true" />
              Back to Home
            </Button>
            <Button to="/calculator" variant="secondary">
              <ArrowLeft size={16} aria-hidden="true" />
              Solar Calculator
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
