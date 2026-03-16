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

const initialState = {
  loading: false,
  services: [],
  serviceDetails: null,
  sellerServices: [],
  error: null
};

export default function serviceReducer(state = initialState, action) {
  switch (action.type) {
    case SERVICE_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case SERVICE_LIST_SUCCESS:
      return { ...state, loading: false, services: action.payload };
    case SERVICE_DETAILS_REQUEST:
      return { ...state, loading: true, error: null };
    case SERVICE_DETAILS_SUCCESS:
      return { ...state, loading: false, serviceDetails: action.payload };
    case SERVICE_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case SELLER_SERVICE_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case SELLER_SERVICE_LIST_SUCCESS:
      return { ...state, loading: false, sellerServices: action.payload };
    case SELLER_SERVICE_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case SERVICE_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}
