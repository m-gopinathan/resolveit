import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../context/authContextValue';
import { LoginPage } from './LoginPage';

describe('LoginPage', () => {
  it('submits email and password to AuthContext.login', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue({ id: '1', name: 'Jane' });

    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ login }}>
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Email address'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'Password123!');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(login).toHaveBeenCalledWith({
      email: 'jane@example.com',
      password: 'Password123!',
    });
  });

  it('displays server error message when login fails', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockRejectedValue({
      response: { data: { message: 'Invalid email or password.' } },
    });

    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ login }}>
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Email address'), 'jane@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });
});
