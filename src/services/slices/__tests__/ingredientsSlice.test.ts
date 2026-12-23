import ingredientsReducer, { fetchIngredients } from '../ingredientsSlice';

import type { TIngredientsState } from '../ingredientsSlice';
import type { TIngredient } from '@utils/types';

const mockIngredients: TIngredient[] = [
  {
    _id: '643d69a5c3f7b9001cfa093c',
    name: 'Краторная булка N-200i',
    type: 'bun',
    proteins: 80,
    fat: 24,
    carbohydrates: 53,
    calories: 420,
    price: 1255,
    image: 'https://code.s3.yandex.net/react/code/bun-02.png',
    image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
    image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png',
  },
  {
    _id: '643d69a5c3f7b9001cfa0941',
    name: 'Биокотлета из марсианской Магнолии',
    type: 'main',
    proteins: 420,
    fat: 142,
    carbohydrates: 242,
    calories: 4242,
    price: 424,
    image: 'https://code.s3.yandex.net/react/code/meat-01.png',
    image_mobile: 'https://code.s3.yandex.net/react/code/meat-01-mobile.png',
    image_large: 'https://code.s3.yandex.net/react/code/meat-01-large.png',
  },
];

describe('ingredientsSlice reducer', () => {
  const initialState: TIngredientsState = {
    items: [],
    isLoading: false,
    error: null,
  };

  test('возвращает начальное состояние при вызове с undefined и неизвестным экшеном', () => {
    const state = ingredientsReducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  test('обрабатывает fetchIngredients.pending', () => {
    const prevState: TIngredientsState = {
      items: [],
      isLoading: false,
      error: { message: 'Предыдущая ошибка' },
    };

    const action = { type: fetchIngredients.pending.type };
    const state = ingredientsReducer(prevState, action);

    expect(state).toEqual({
      items: [],
      isLoading: true,
      error: null,
    });
  });

  test('обрабатывает fetchIngredients.fulfilled', () => {
    const prevState: TIngredientsState = {
      items: [],
      isLoading: true,
      error: null,
    };

    const action = {
      type: fetchIngredients.fulfilled.type,
      payload: mockIngredients,
    };
    const state = ingredientsReducer(prevState, action);

    expect(state).toEqual({
      items: mockIngredients,
      isLoading: false,
      error: null,
    });
  });

  test('обрабатывает fetchIngredients.rejected с payload', () => {
    const prevState: TIngredientsState = {
      items: [],
      isLoading: true,
      error: null,
    };

    const action = {
      type: fetchIngredients.rejected.type,
      payload: 'Ошибка сети',
    };
    const state = ingredientsReducer(prevState, action);

    expect(state).toEqual({
      items: [],
      isLoading: false,
      error: { message: 'Ошибка сети' },
    });
  });

  test('обрабатывает fetchIngredients.rejected с дефолтным сообщением без payload', () => {
    const prevState: TIngredientsState = {
      items: [],
      isLoading: true,
      error: null,
    };

    const action = {
      type: fetchIngredients.rejected.type,
      payload: undefined,
    };
    const state = ingredientsReducer(prevState, action);

    expect(state).toEqual({
      items: [],
      isLoading: false,
      error: { message: 'Ошибка загрузки ингредиентов' },
    });
  });
});
