import { OrderInfoUI, Preloader } from '@ui';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { selectIngredients } from '@services/slices/ingredientsSlice';
import {
  fetchOrderByNumber,
  selectFeedOrders,
  selectSelectedOrder,
  selectUserOrders,
} from '@services/slices/ordersSlice';
import { useDispatch, useSelector } from '@services/store';

import type { TIngredient, TOrder } from '@utils/types';

export const OrderInfo = (): React.JSX.Element => {
  const { number } = useParams<{ number: string }>();
  const dispatch = useDispatch();

  const ingredients = useSelector(selectIngredients);
  const feedOrders = useSelector(selectFeedOrders);
  const userOrders = useSelector(selectUserOrders);
  const selectedOrder = useSelector(selectSelectedOrder);

  const orderNumber = Number(number);

  const orderData: TOrder | null = useMemo(() => {
    if (selectedOrder?.number === orderNumber) {
      return selectedOrder;
    }
    return (
      feedOrders.find((item) => item.number === orderNumber) ??
      userOrders.find((item) => item.number === orderNumber) ??
      null
    );
  }, [feedOrders, userOrders, selectedOrder, orderNumber]);

  useEffect(() => {
    if (!orderData && Number.isFinite(orderNumber) && orderNumber > 0) {
      void dispatch(fetchOrderByNumber(orderNumber));
    }
  }, [dispatch, orderData, orderNumber]);

  /* Готовим данные для отображения */
  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (!orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
