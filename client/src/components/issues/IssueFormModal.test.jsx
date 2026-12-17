import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IssueFormModal } from './IssueFormModal';

describe('IssueFormModal', () => {
  it('allows typing title, description, and due date when opened with lockedProject', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({});
    const onClose = vi.fn();

    render(
      <IssueFormModal
        isOpen
        onClose={onClose}
        onSubmit={onSubmit}
        lockedProject={{ id: '507f1f77bcf86cd799439099', name: 'Demo', members: [] }}
      />
    );

    const titleInput = screen.getByLabelText('Title');
    const descInput = screen.getByLabelText('Description');
    const dateInput = screen.getByLabelText('Due date');

    await user.type(titleInput, 'Fix modal input reset');
    await user.type(descInput, 'Typing should not reset fields.');
    await user.type(dateInput, '2026-12-25');

    expect(titleInput).toHaveValue('Fix modal input reset');
    expect(descInput).toHaveValue('Typing should not reset fields.');
    expect(dateInput).toHaveValue('2026-12-25');

    await user.click(screen.getByRole('button', { name: 'Create Issue' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Fix modal input reset',
        description: 'Typing should not reset fields.',
        dueDate: '2026-12-25',
        project: '507f1f77bcf86cd799439099',
      })
    );
  });
});
