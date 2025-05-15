import React from 'react';
import LoginScreen from '@/app/login';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';

test('Login working correctly', async () => {
  const { getByText, getByPlaceholderText, getByTestId } = render(<LoginScreen />);

  await act(async () => {
    fireEvent.changeText(
      getByPlaceholderText('Ingrese su correo electrónico'),
      'admin',
    );

    fireEvent.changeText(
      getByPlaceholderText('Ingrese su contraseña'),
      '1234',
    );

    fireEvent.press(getByText('Iniciar sesión'));
  });

  await waitFor(() => {
    const responseText = getByTestId('response-text');
    expect(responseText).toHaveTextContent('Error');
  });
});