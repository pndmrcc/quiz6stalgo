import {
  SERVICE_LIST_FAIL,
  SERVICE_LIST_REQUEST,
  SERVICE_LIST_SUCCESS
} from "../constants/serviceConstants";

const initialState = {
  loading: false,
  services: [],
  error: null
};

export default function serviceReducer(state = initialState, action) {
  switch (action.type) {
    case SERVICE_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case SERVICE_LIST_SUCCESS:
      return { ...state, loading: false, services: action.payload };
    case SERVICE_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}
