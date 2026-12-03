import { LoginUI } from '@ui-pages';
import { useState } from 'react';

import { clearUserError, loginUser, selectUserError } from '@services/slices/userSlice';
import { useDispatch, useSelector } from '@services/store';

import type { SyntheticEvent } from 'react';

// пометка
export const Login = (): React.JSX.Element => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const errorText = useSelector(selectUserError) ?? '';

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    dispatch(clearUserError());
    void dispatch(loginUser({ email, password }))
      .unwrap()
      .catch((err) => console.error('Ошибка логина:', err));
  };

  return (
    <LoginUI
      errorText={errorText}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};
