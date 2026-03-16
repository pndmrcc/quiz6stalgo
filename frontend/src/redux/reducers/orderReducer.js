import {
  ORDER_HISTORY_FAIL,
  ORDER_HISTORY_REQUEST,
  ORDER_HISTORY_SUCCESS
} from "../constants/orderConstants";

const initialState = {
  loading: false,
  orders: [],
  error: null
};

export default function orderReducer(state = initialState, action) {
  switch (action.type) {
    case ORDER_HISTORY_REQUEST:
      return { ...state, loading: true, error: null };
    case ORDER_HISTORY_SUCCESS:
      return { ...state, loading: false, orders: action.payload, error: null };
    case ORDER_HISTORY_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}
