import API from "./api";

export const getBodegas = () => API.get("bodegas/");
export const createBodega = (data) => API.post("bodegas/", data);
export const deleteBodega = (id) => API.delete(`bodegas/${id}/`);
