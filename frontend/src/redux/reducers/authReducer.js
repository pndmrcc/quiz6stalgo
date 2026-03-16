import {
  AUTH_LOGIN_FAIL,
  AUTH_LOGIN_REQUEST,
  AUTH_LOGIN_SUCCESS,
  AUTH_LOGOUT,
  AUTH_ME_SUCCESS
} from "../constants/authConstants";

const initialState = {
  loading: false,
  user: null,
  error: null
};

export default function authReducer(state = initialState, action) {
  switch (action.type) {
    case AUTH_LOGIN_REQUEST:
      return { ...state, loading: true, error: null };
    case AUTH_LOGIN_SUCCESS:
      return { ...state, loading: false, user: action.payload, error: null };
    case AUTH_ME_SUCCESS:
      return { ...state, user: action.payload, loading: false, error: null };
    case AUTH_LOGIN_FAIL:
      return { ...state, loading: false, error: action.payload };
    case AUTH_LOGOUT:
      return { ...state, user: null, error: null, loading: false };
    default:
      return state;
  }
}
