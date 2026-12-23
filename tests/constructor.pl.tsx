import path from 'node:path';

import { expect, test, type Page } from '@playwright/test';

const harPath = path.resolve('tests/hars/api.har');

const addIngredientByName = async (page: Page, name: string): Promise<void> => {
  const card = page.getByRole('listitem').filter({ hasText: name });
  await card.getByRole('button', { name: /добавить/i }).click();
};

test.describe('stellar burger constructor e2e', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR(harPath, {
      url: /\/api\/(ingredients|auth\/user|orders)(\?.*)?$/,
      update: false,
    });

    await page.goto('/');
  });

  test('добавление булки и начинок в конструктор', async ({ page }) => {
    await addIngredientByName(page, 'Краторная булка N-200i');
    await addIngredientByName(page, 'Биокотлета из марсианской Магнолии');

    const constructorSection = page.getByTestId('constructor');

    await expect(
      constructorSection.getByText(/Краторная булка N-200i \(верх\)/i)
    ).toBeVisible();
    await expect(
      constructorSection.getByText(/Краторная булка N-200i \(низ\)/i)
    ).toBeVisible();
    await expect(
      constructorSection.getByText('Биокотлета из марсианской Магнолии')
    ).toBeVisible();
  });

  test('открытие и закрытие модального окна ингредиента по крестику и оверлею', async ({
    page,
  }) => {
    await page
      .getByRole('listitem')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' })
      .click();

    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    await expect(modal.getByText('Биокотлета из марсианской Магнолии')).toBeVisible();
    await expect(modal.getByText('4242', { exact: true })).toBeVisible();
    await expect(modal.getByText('420', { exact: true })).toBeVisible();
    await expect(modal.getByText('142', { exact: true })).toBeVisible();
    await expect(modal.getByText('242', { exact: true })).toBeVisible();

    await page.getByTestId('modal-close').click();
    await expect(modal).toBeHidden();

    await page
      .getByRole('listitem')
      .filter({ hasText: 'Биокотлета из марсианской Магнолии' })
      .first()
      .click();
    await expect(modal).toBeVisible();

    await page.getByTestId('modal-overlay').click({ position: { x: 10, y: 10 } });
    await expect(modal).toBeHidden();
  });

  test('создание заказа авторизованным пользователем и очистка конструктора', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('refreshToken', 'mock-refresh-token');
      document.cookie = 'accessToken=Bearer%20mock-access-token; path=/';
    });

    await page.reload();

    await addIngredientByName(page, 'Краторная булка N-200i');
    await addIngredientByName(page, 'Биокотлета из марсианской Магнолии');

    await page.getByRole('button', { name: /оформить заказ/i }).click();

    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    await expect(modal.getByText('77742')).toBeVisible();

    await page.getByTestId('modal-close').click();
    await expect(modal).toBeHidden();

    await expect(page.getByText(/Выберите булки/i)).toHaveCount(2);
    await expect(page.getByText(/Выберите начинку/i)).toBeVisible();
  });
});
