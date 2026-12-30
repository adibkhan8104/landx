import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  ConfirmDialog,
  DataTable,
  Input,
  StatTile,
  type DataTableColumn,
} from '@/components/common';

describe('reusable UI components', () => {
  it('renders StatTile with signed movement text and badge', () => {
    render(
      <StatTile
        label="MMR Residential Index"
        value="118.4"
        deltaText="+4.25%"
        direction="positive"
        badgeText="DEMO DATA"
      />
    );
    expect(screen.getByText('MMR Residential Index')).toBeInTheDocument();
    expect(screen.getByText('118.4')).toBeInTheDocument();
    expect(screen.getByText('+4.25%')).toBeInTheDocument();
    expect(screen.getByText('DEMO DATA')).toBeInTheDocument();
  });

  it('renders Input error messages accessibly', () => {
    render(<Input label="Purchase Price" error="Enter a non-negative amount" />);
    const input = screen.getByLabelText('Purchase Price');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a non-negative amount');
  });

  it('renders DataTable rows and falls back to EmptyState when empty', () => {
    interface Row {
      id: string;
      name: string;
    }
    const cols: DataTableColumn<Row>[] = [
      { key: 'name', header: 'Locality', render: (r) => r.name },
    ];

    const { rerender } = render(
      <DataTable columns={cols} data={[{ id: '1', name: 'Kurla East' }]} rowKey={(r) => r.id} />
    );
    expect(screen.getByText('Kurla East')).toBeInTheDocument();

    rerender(<DataTable columns={cols} data={[]} rowKey={(r) => r.id} emptyTitle="Nothing found" />);
    expect(screen.getByText('Nothing found')).toBeInTheDocument();
  });

  it('supports ConfirmDialog confirm and cancel callbacks', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmDialog
        open
        title="Confirm Check"
        description="Verify backend gate"
        confirmLabel="Proceed"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Proceed' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables Button when loading is true', () => {
    render(<Button loading>Submitting</Button>);
    expect(screen.getByRole('button', { name: 'Submitting' })).toBeDisabled();
  });
});
