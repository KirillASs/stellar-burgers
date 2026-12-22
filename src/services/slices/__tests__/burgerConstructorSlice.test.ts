import burgerConstructorReducer, {
  addIngredient,
  clearConstructor,
  moveIngredient,
  removeIngredient,
} from '../burgerConstructorSlice';

import type { TConstructorState, TIngredient } from '@utils/types';

const bunMock: TIngredient = {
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
};

const mainMock1: TIngredient = {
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
};

const sauceMock2: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0942',
  name: 'Соус Spicy-X',
  type: 'sauce',
  proteins: 30,
  fat: 20,
  carbohydrates: 40,
  calories: 30,
  price: 90,
  image: 'https://code.s3.yandex.net/react/code/sauce-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/sauce-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/sauce-02-large.png',
};

describe('burgerConstructorSlice reducer', () => {
  const initialState: TConstructorState = {
    bun: null,
    ingredients: [],
  };

  test('возвращает начальное состояние при вызове с undefined и неизвестным экшеном', () => {
    const state = burgerConstructorReducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  test('добавляет булку в bun и заменяет её при добавлении другой булки', () => {
    const firstState = burgerConstructorReducer(initialState, addIngredient(bunMock));
    expect(firstState.bun).toMatchObject({
      _id: bunMock._id,
      name: bunMock.name,
      type: 'bun',
    });
    expect(firstState.bun?.id).toEqual(expect.any(String));
    expect(firstState.ingredients).toEqual([]);

    const replacementBun: TIngredient = {
      ...bunMock,
      _id: '643d69a5c3f7b9001cfa093d',
      name: 'Флюоресцентная булка R2-D3',
    };

    const secondState = burgerConstructorReducer(
      firstState,
      addIngredient(replacementBun)
    );
    expect(secondState.bun).toMatchObject({
      _id: replacementBun._id,
      name: replacementBun.name,
    });
  });

  test('добавляет начинки/соусы в массив ingredients с уникальным id', () => {
    const stateAfterFirst = burgerConstructorReducer(
      initialState,
      addIngredient(mainMock1)
    );
    const stateAfterSecond = burgerConstructorReducer(
      stateAfterFirst,
      addIngredient(sauceMock2)
    );

    expect(stateAfterSecond.ingredients).toHaveLength(2);
    expect(stateAfterSecond.ingredients[0]).toMatchObject({
      _id: mainMock1._id,
      name: mainMock1.name,
    });
    expect(stateAfterSecond.ingredients[1]).toMatchObject({
      _id: sauceMock2._id,
      name: sauceMock2.name,
    });
    expect(stateAfterSecond.ingredients[0].id).toEqual(expect.any(String));
    expect(stateAfterSecond.ingredients[1].id).toEqual(expect.any(String));
    expect(stateAfterSecond.ingredients[0].id).not.toBe(
      stateAfterSecond.ingredients[1].id
    );
  });

  test('удаляет ингредиент из массива ingredients по id', () => {
    const populatedState: TConstructorState = {
      bun: null,
      ingredients: [
        { ...mainMock1, id: 'id-1' },
        { ...sauceMock2, id: 'id-2' },
      ],
    };

    const state = burgerConstructorReducer(populatedState, removeIngredient('id-1'));

    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0].id).toBe('id-2');
  });

  test('перемещает ингредиент внутри массива ingredients', () => {
    const populatedState: TConstructorState = {
      bun: null,
      ingredients: [
        { ...mainMock1, id: 'id-1' },
        { ...sauceMock2, id: 'id-2' },
      ],
    };

    const state = burgerConstructorReducer(
      populatedState,
      moveIngredient({ fromIndex: 0, toIndex: 1 })
    );

    expect(state.ingredients.map((item) => item.id)).toEqual(['id-2', 'id-1']);
  });

  test('очищает конструктор через clearConstructor', () => {
    const filledState: TConstructorState = {
      bun: { ...bunMock, id: 'bun-id-1' },
      ingredients: [{ ...mainMock1, id: 'id-1' }],
    };

    const state = burgerConstructorReducer(filledState, clearConstructor());

    expect(state).toEqual(initialState);
  });
});
