import { PROFILE_FAIL, PROFILE_REQUEST, PROFILE_SUCCESS } from "../constants/profileConstants";

const initialState = {
  loading: false,
  profile: null,
  error: null
};

export default function profileReducer(state = initialState, action) {
  switch (action.type) {
    case PROFILE_REQUEST:
      return { ...state, loading: true, error: null };
    case PROFILE_SUCCESS:
      return { ...state, loading: false, profile: action.payload, error: null };
    case PROFILE_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}
