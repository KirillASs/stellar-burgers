import { RegisterUI } from '@ui-pages';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  clearUserError,
  registerUser,
  selectUserError,
} from '@services/slices/userSlice';
import { useDispatch, useSelector } from '@services/store';

import type { SyntheticEvent } from 'react';

// пометка
export const Register = (): React.JSX.Element => {
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const errorText = useSelector(selectUserError) ?? '';

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    dispatch(clearUserError());
    void dispatch(registerUser({ name: userName, email, password }))
      .unwrap()
      .then(() => {
        void navigate('/', { replace: true });
      })
      .catch(() => undefined);
  };

  return (
    <RegisterUI
      errorText={errorText}
      email={email}
      userName={userName}
      password={password}
      setEmail={setEmail}
      setPassword={setPassword}
      setUserName={setUserName}
      handleSubmit={handleSubmit}
    />
  );
};
