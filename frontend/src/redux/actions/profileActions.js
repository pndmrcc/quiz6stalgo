import api from "../../api";
import { PROFILE_FAIL, PROFILE_REQUEST, PROFILE_SUCCESS } from "../constants/profileConstants";

export const fetchProfile = () => async (dispatch) => {
  dispatch({ type: PROFILE_REQUEST });
  try {
    const { data } = await api.get("/users/profile/");
    dispatch({ type: PROFILE_SUCCESS, payload: data });
  } catch (error) {
    dispatch({
      type: PROFILE_FAIL,
      payload: error.response?.data?.detail || "Failed to load profile"
    });
  }
};
