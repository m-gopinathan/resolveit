import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorMessage,
  Input,
  Pagination,
} from './index';

describe('Common UI Components', () => {
  it('Button renders label and handles click unless loading or disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} loading>
        Saving
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Saving' })).toBeDisabled();
  });

  it('Input renders label and accessible error message', () => {
    render(<Input label="Email" error="Email is invalid" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Email is invalid')).toBeInTheDocument();
  });

  it('Badge and EmptyState render content cleanly', () => {
    render(
      <div>
        <Badge variant="danger">Critical</Badge>
        <EmptyState title="No items" description="Create one to begin." />
      </div>
    );
    expect(screen.getByText('Critical')).toBeInTheDocument();
    expect(screen.getByText('No items')).toBeInTheDocument();
    expect(screen.getByText('Create one to begin.')).toBeInTheDocument();
  });

  it('ErrorMessage triggers onRetry when Retry is clicked', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ErrorMessage message="Network error" onRetry={onRetry} />);

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('ConfirmDialog calls onConfirm and onClose', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <ConfirmDialog
        isOpen
        title="Delete Item"
        message="Confirm deletion?"
        confirmLabel="Delete"
        onConfirm={onConfirm}
        onClose={onClose}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Pagination navigates between pages', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(<Pagination page={2} totalPages={4} total={40} onPageChange={onPageChange} />);
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 3);
  });
});
