import { combineReducers } from "redux";
import authReducer from "./authReducer";
import serviceReducer from "./serviceReducer";

const rootReducer = combineReducers({
  auth: authReducer,
  serviceList: serviceReducer
});

export default rootReducer;
