import { FeedInfoUI } from '@ui';
import { useMemo } from 'react';

import {
  selectFeedOrders,
  selectFeedTotal,
  selectFeedTotalToday,
} from '@services/slices/ordersSlice';
import { useSelector } from '@services/store';

import type { TFeedState, TOrder } from '@utils-types';

const getOrders = (orders: TOrder[], status: string): number[] =>
  orders
    .filter((item) => item.status === status)
    .map((item) => item.number)
    .slice(0, 20);

export const FeedInfo = (): React.JSX.Element => {
  const orders = useSelector(selectFeedOrders);
  const total = useSelector(selectFeedTotal);
  const totalToday = useSelector(selectFeedTotalToday);

  const feed: TFeedState = useMemo(
    () => ({
      orders,
      total,
      totalToday,
      isLoading: false,
      error: null,
    }),
    [orders, total, totalToday]
  );

  const readyOrders = useMemo(() => getOrders(orders, 'done'), [orders]);

  const pendingOrders = useMemo(() => getOrders(orders, 'pending'), [orders]);

  return (
    <FeedInfoUI readyOrders={readyOrders} pendingOrders={pendingOrders} feed={feed} />
  );
};
