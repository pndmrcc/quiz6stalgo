import api from "../../api";
import {
  AUTH_LOGIN_FAIL,
  AUTH_LOGIN_REQUEST,
  AUTH_LOGIN_SUCCESS,
  AUTH_LOGOUT,
  AUTH_ME_SUCCESS
} from "../constants/authConstants";

export const login = (username, password) => async (dispatch) => {
  dispatch({ type: AUTH_LOGIN_REQUEST });
  try {
    const { data } = await api.post("/auth/login/", { username, password });
    localStorage.setItem("accessToken", data.tokens.access);
    localStorage.setItem("refreshToken", data.tokens.refresh);
    dispatch({ type: AUTH_LOGIN_SUCCESS, payload: data.user });
  } catch (error) {
    dispatch({
      type: AUTH_LOGIN_FAIL,
      payload: error.response?.data?.detail || "Login failed"
    });
  }
};

export const register = (payload) => async (dispatch) => {
  dispatch({ type: AUTH_LOGIN_REQUEST });
  try {
    await api.post("/auth/register/", payload);
    await dispatch(login(payload.username, payload.password));
  } catch (error) {
    dispatch({
      type: AUTH_LOGIN_FAIL,
      payload: error.response?.data?.detail || "Registration failed"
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
