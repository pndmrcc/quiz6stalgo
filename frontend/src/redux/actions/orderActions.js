import api from "../../api";
import {
  ORDER_HISTORY_FAIL,
  ORDER_HISTORY_REQUEST,
  ORDER_HISTORY_SUCCESS
} from "../constants/orderConstants";

export const fetchOrderHistory = () => async (dispatch) => {
  dispatch({ type: ORDER_HISTORY_REQUEST });
  try {
    const { data } = await api.get("/orders/history/");
    dispatch({ type: ORDER_HISTORY_SUCCESS, payload: data });
  } catch (error) {
    dispatch({
      type: ORDER_HISTORY_FAIL,
      payload: error.response?.data?.detail || "Failed to load orders"
    });
  }
};
