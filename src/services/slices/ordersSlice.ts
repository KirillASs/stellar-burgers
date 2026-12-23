import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import {
  getFeedsApi,
  getOrderByNumberApi,
  getOrdersApi,
  orderBurgerApi,
} from '@utils/burger-api';

import type { RootState } from '@services/store';
import type { TOrder } from '@utils/types';

export type TOrdersSliceState = {
  feedOrders: TOrder[];
  total: number;
  totalToday: number;
  isFeedLoading: boolean;
  userOrders: TOrder[];
  isUserOrdersLoading: boolean;
  orderModalData: TOrder | null;
  orderModalName: string | null;
  isOrderRequest: boolean;
  selectedOrder: TOrder | null;
  isOrderDetailsLoading: boolean;
  error: string | null;
};

type TCreateOrderResult = {
  order: TOrder;
  name: string;
};

const initialState: TOrdersSliceState = {
  feedOrders: [],
  total: 0,
  totalToday: 0,
  isFeedLoading: false,
  userOrders: [],
  isUserOrdersLoading: false,
  orderModalData: null,
  orderModalName: null,
  isOrderRequest: false,
  selectedOrder: null,
  isOrderDetailsLoading: false,
  error: null,
};

export const createOrder = createAsyncThunk<
  TCreateOrderResult,
  string[],
  { rejectValue: string }
>('orders/createOrder', async (ingredientIds, { rejectWithValue }) => {
  try {
    const response = await orderBurgerApi(ingredientIds);
    return {
      order: response.order,
      name: response.name,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Не удалось оформить заказ';
    return rejectWithValue(message);
  }
});

export const fetchFeeds = createAsyncThunk<
  { orders: TOrder[]; total: number; totalToday: number },
  void,
  { rejectValue: string }
>('orders/fetchFeeds', async (_, { rejectWithValue }) => {
  try {
    const response = await getFeedsApi();
    return {
      orders: response.orders,
      total: response.total,
      totalToday: response.totalToday,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Не удалось загрузить ленту заказов';
    return rejectWithValue(message);
  }
});

export const fetchUserOrders = createAsyncThunk<TOrder[], void, { rejectValue: string }>(
  'orders/fetchUserOrders',
  async (_, { rejectWithValue }) => {
    try {
      return await getOrdersApi();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Не удалось загрузить историю заказов';
      return rejectWithValue(message);
    }
  }
);

export const fetchOrderByNumber = createAsyncThunk<
  TOrder | null,
  number,
  { rejectValue: string }
>('orders/fetchOrderByNumber', async (orderNumber, { rejectWithValue }) => {
  try {
    const response = await getOrderByNumberApi(orderNumber);
    return response.orders[0] ?? null;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Не удалось загрузить данные заказа';
    return rejectWithValue(message);
  }
});

export const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderModalData: (state): void => {
      state.orderModalData = null;
      state.orderModalName = null;
    },
    clearSelectedOrder: (state): void => {
      state.selectedOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.isOrderRequest = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.isOrderRequest = false;
        state.orderModalData = action.payload.order;
        state.orderModalName = action.payload.name;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isOrderRequest = false;
        state.error = action.payload ?? 'Ошибка оформления заказа';
      })
      .addCase(fetchFeeds.pending, (state) => {
        state.isFeedLoading = true;
        state.error = null;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        state.isFeedLoading = false;
        state.feedOrders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        state.isFeedLoading = false;
        state.error = action.payload ?? 'Ошибка загрузки ленты заказов';
      })
      .addCase(fetchUserOrders.pending, (state) => {
        state.isUserOrdersLoading = true;
        state.error = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.isUserOrdersLoading = false;
        state.userOrders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.isUserOrdersLoading = false;
        state.error = action.payload ?? 'Ошибка загрузки истории заказов';
      })
      .addCase(fetchOrderByNumber.pending, (state) => {
        state.isOrderDetailsLoading = true;
        state.error = null;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        state.isOrderDetailsLoading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        state.isOrderDetailsLoading = false;
        state.error = action.payload ?? 'Ошибка загрузки заказа';
      });
  },
});

export const { clearOrderModalData, clearSelectedOrder } = ordersSlice.actions;

export const selectFeedOrders = (state: RootState): TOrder[] => state.orders.feedOrders;
export const selectFeedTotal = (state: RootState): number => state.orders.total;
export const selectFeedTotalToday = (state: RootState): number =>
  state.orders.totalToday;
export const selectIsFeedLoading = (state: RootState): boolean =>
  state.orders.isFeedLoading;
export const selectUserOrders = (state: RootState): TOrder[] => state.orders.userOrders;
export const selectIsUserOrdersLoading = (state: RootState): boolean =>
  state.orders.isUserOrdersLoading;
export const selectOrderModalData = (state: RootState): TOrder | null =>
  state.orders.orderModalData;
export const selectOrderModalName = (state: RootState): string | null =>
  state.orders.orderModalName;
export const selectIsOrderRequest = (state: RootState): boolean =>
  state.orders.isOrderRequest;
export const selectSelectedOrder = (state: RootState): TOrder | null =>
  state.orders.selectedOrder;
export const selectIsOrderDetailsLoading = (state: RootState): boolean =>
  state.orders.isOrderDetailsLoading;
export const selectOrdersError = (state: RootState): string | null => state.orders.error;

export default ordersSlice.reducer;
