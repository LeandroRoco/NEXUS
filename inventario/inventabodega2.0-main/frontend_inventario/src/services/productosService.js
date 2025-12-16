import api from "../api/api";

export const productosService = {
  list: (params = {}) => api.get("productos/", { params }),
  get: (id) => api.get(`productos/${id}/`),
  create: (data) => api.post("productos/", data),
  update: (id, data) => api.put(`productos/${id}/`, data),
  partialUpdate: (id, data) => api.patch(`productos/${id}/`, data),
  remove: (id) => api.delete(`productos/${id}/`),
};
