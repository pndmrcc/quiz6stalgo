import { combineReducers } from "redux";
import authReducer from "./authReducer";
import orderReducer from "./orderReducer";
import profileReducer from "./profileReducer";
import serviceReducer from "./serviceReducer";

const rootReducer = combineReducers({
  auth: authReducer,
  serviceList: serviceReducer,
  profile: profileReducer,
  orders: orderReducer
});

export default rootReducer;
