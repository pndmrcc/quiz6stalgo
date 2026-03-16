import api from "../../api";
import {
  SERVICE_LIST_FAIL,
  SERVICE_LIST_REQUEST,
  SERVICE_LIST_SUCCESS
} from "../constants/serviceConstants";

export const listServices = () => async (dispatch) => {
  dispatch({ type: SERVICE_LIST_REQUEST });
  try {
    const { data } = await api.get("/services/");
    dispatch({ type: SERVICE_LIST_SUCCESS, payload: data });
  } catch (error) {
    dispatch({
      type: SERVICE_LIST_FAIL,
      payload: error.response?.data?.detail || "Failed to load services"
    });
  }
};
