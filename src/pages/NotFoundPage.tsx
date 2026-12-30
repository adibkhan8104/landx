import { Link } from 'react-router-dom';
import { Button, EmptyState } from '@/components/common';

export function NotFoundPage() {
  return (
    <div className="py-10">
      <EmptyState
        title="Route not found (404)"
        description="The requested LANDX terminal path does not exist. Return to the Market Dashboard or pick a destination from the sidebar."
        action={
          <Link to="/">
            <Button variant="primary">Return to Market Dashboard</Button>
          </Link>
        }
      />
    </div>
  );
}

