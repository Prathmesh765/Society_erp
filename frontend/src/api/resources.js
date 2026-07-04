import client from "./client";

// ---- Bungalows / home information ----
export const getBungalows = () => client.get("/bungalows").then((r) => r.data);
export const getBungalow = (id) => client.get(`/bungalows/${id}`).then((r) => r.data);
export const createBungalow = (payload) => client.post("/bungalows", payload).then((r) => r.data);
export const addFamilyMember = (bungalowId, payload) =>
  client.post(`/bungalows/${bungalowId}/family-members`, payload).then((r) => r.data);
export const deleteFamilyMember = (bungalowId, memberId) =>
  client.delete(`/bungalows/${bungalowId}/family-members/${memberId}`).then((r) => r.data);
export const addHouseHelp = (bungalowId, payload) =>
  client.post(`/bungalows/${bungalowId}/house-helps`, payload).then((r) => r.data);
export const deleteHouseHelp = (bungalowId, helpId) =>
  client.delete(`/bungalows/${bungalowId}/house-helps/${helpId}`).then((r) => r.data);
export const verifyHouseHelp = (bungalowId, helpId) =>
  client.patch(`/bungalows/${bungalowId}/house-helps/${helpId}/verify`).then((r) => r.data);

// ---- Finance ----
export const getInvoices = (bungalowId) =>
  client.get("/finance/invoices", { params: bungalowId ? { bungalow_id: bungalowId } : {} }).then((r) => r.data);
export const createInvoice = (payload) => client.post("/finance/invoices", payload).then((r) => r.data);
export const payInvoice = (invoiceId, payload) =>
  client.post(`/finance/invoices/${invoiceId}/pay`, payload).then((r) => r.data);
export const getFinanceSummary = () => client.get("/finance/summary").then((r) => r.data);

// ---- Requests ----
export const getRequests = () => client.get("/requests").then((r) => r.data);
export const createRequest = (payload) => client.post("/requests", payload).then((r) => r.data);
export const reviewRequest = (id, payload) => client.patch(`/requests/${id}/review`, payload).then((r) => r.data);

// ---- Notifications ----
export const getNotifications = () => client.get("/notifications").then((r) => r.data);
export const createNotification = (payload) => client.post("/notifications", payload).then((r) => r.data);
export const deleteNotification = (id) => client.delete(`/notifications/${id}`).then((r) => r.data);

// ---- Users (admin) ----
export const getUsers = () => client.get("/users").then((r) => r.data);
export const createUser = (payload) => client.post("/users", payload).then((r) => r.data);
export const changeUserRole = (id, role) =>
  client.patch(`/users/${id}/role`, null, { params: { role } }).then((r) => r.data);
export const deactivateUser = (id) => client.patch(`/users/${id}/deactivate`).then((r) => r.data);

// ---- Profile ----
export const updateMyProfile = (payload) => client.put("/users/me/profile", payload).then((r) => r.data);
