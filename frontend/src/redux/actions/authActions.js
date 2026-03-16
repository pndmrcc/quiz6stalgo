import api from "../../api";
import {
  AUTH_LOGIN_FAIL,
  AUTH_LOGIN_REQUEST,
  AUTH_LOGIN_SUCCESS,
  AUTH_LOGOUT,
  AUTH_ME_SUCCESS
} from "../constants/authConstants";

function getApiErrorMessage(error, fallbackMessage) {
  const data = error?.response?.data;

  if (!data) return fallbackMessage;
  if (typeof data === "string") return data;
  if (typeof data.detail === "string") return data.detail;

  const firstKey = Object.keys(data)[0];
  if (!firstKey) return fallbackMessage;

  const firstValue = data[firstKey];
  if (Array.isArray(firstValue) && firstValue.length > 0) {
    return `${firstKey}: ${firstValue[0]}`;
  }
  if (typeof firstValue === "string") {
    return `${firstKey}: ${firstValue}`;
  }

  return fallbackMessage;
}

export const login = (email, password) => async (dispatch) => {
  dispatch({ type: AUTH_LOGIN_REQUEST });
  try {
    const { data } = await api.post("/auth/login/", { email, password });
    localStorage.setItem("accessToken", data.tokens.access);
    localStorage.setItem("refreshToken", data.tokens.refresh);
    dispatch({ type: AUTH_LOGIN_SUCCESS, payload: data.user });
  } catch (error) {
    dispatch({
      type: AUTH_LOGIN_FAIL,
      payload: getApiErrorMessage(error, "Login failed")
    });
  }
};

export const register = (payload) => async (dispatch) => {
  dispatch({ type: AUTH_LOGIN_REQUEST });
  try {
    await api.post("/auth/register/", payload);
    await dispatch(login(payload.email, payload.password));
  } catch (error) {
    dispatch({
      type: AUTH_LOGIN_FAIL,
      payload: getApiErrorMessage(error, "Registration failed")
    });
  }
};

export const loadMe = () => async (dispatch) => {
  const accessToken = localStorage.getItem("accessToken");
  if (!accessToken) return;

  try {
    const { data } = await api.get("/auth/me/");
    dispatch({ type: AUTH_ME_SUCCESS, payload: data });
  } catch (_error) {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    dispatch({ type: AUTH_LOGOUT });
  }
};

export const logout = () => (dispatch) => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  dispatch({ type: AUTH_LOGOUT });
};
