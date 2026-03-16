import api from "../../api";
import {
  SELLER_SERVICE_LIST_FAIL,
  SELLER_SERVICE_LIST_REQUEST,
  SELLER_SERVICE_LIST_SUCCESS,
  SERVICE_DETAILS_FAIL,
  SERVICE_DETAILS_REQUEST,
  SERVICE_DETAILS_SUCCESS,
  SERVICE_LIST_FAIL,
  SERVICE_LIST_REQUEST,
  SERVICE_LIST_SUCCESS
} from "../constants/serviceConstants";

export const listServices = () => async (dispatch) => {
  dispatch({ type: SERVICE_LIST_REQUEST });
  try {
    const { data } = await api.get("/services/list/");
    const normalizedServices = Array.isArray(data) ? data : data?.results || [];
    dispatch({ type: SERVICE_LIST_SUCCESS, payload: normalizedServices });
  } catch (error) {
    dispatch({
      type: SERVICE_LIST_FAIL,
      payload: error.response?.data?.detail || "Failed to load services"
    });
  }
};

export const getServiceDetails = (id) => async (dispatch) => {
  dispatch({ type: SERVICE_DETAILS_REQUEST });
  try {
    const { data } = await api.get(`/services/${id}/`);
    dispatch({ type: SERVICE_DETAILS_SUCCESS, payload: data });
  } catch (error) {
    dispatch({
      type: SERVICE_DETAILS_FAIL,
      payload: error.response?.data?.detail || "Failed to load service details"
    });
  }
};

export const listSellerServices = () => async (dispatch) => {
  dispatch({ type: SELLER_SERVICE_LIST_REQUEST });
  try {
    const { data } = await api.get("/services/manage/");
    dispatch({ type: SELLER_SERVICE_LIST_SUCCESS, payload: data });
  } catch (error) {
    dispatch({
      type: SELLER_SERVICE_LIST_FAIL,
      payload: error.response?.data?.detail || "Failed to load seller services"
    });
  }
};
