import { ownerApi } from "./ownerClient";
import { createUserApi } from "./userManagement";

export interface Invite {
  id: number;
  email: string;
  status: "pending" | "used" | "revoked" | "expired";
  expires_at: string;
  created_at: string;
}

export interface InviteCreated extends Invite {
  code: string;
  emailed: boolean;
}

export interface AdminAccount {
  id: number;
  email: string;
  created_at: string;
}

export interface Review {
  id: number;
  lab_id: number;
  lab_title: string;
  topic: string;
  rating: number;
  comment: string;
  user_email: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityDay {
  date: string;
  total_users: number;
  new_users: number;
  active_users: number;
  interactions: number;
}

export interface Activity {
  bucket: "day" | "week" | "month";
  days: ActivityDay[];
  total_users: number;
  active_users: number;
  interactions: number;
}

export const getActivity = (days: number) =>
  ownerApi.get<Activity>("/owner/activity", { params: { days } }).then((r) => r.data);

// Fetched through axios (not a plain link) so the owner's login token is sent with the request.
export const downloadActivityExcel = async (days: number) => {
  const res = await ownerApi.get<Blob>("/owner/activity/export", { params: { days }, responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `activity-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export const listReviews = () => ownerApi.get<Review[]>("/owner/reviews").then((r) => r.data);

export const ownerUserApi = createUserApi(ownerApi);

export const listInvites = () => ownerApi.get<Invite[]>("/owner/invites").then((r) => r.data);

export const createInvite = (email: string) =>
  ownerApi.post<InviteCreated>("/owner/invites", { email }).then((r) => r.data);

export const revokeInvite = (id: number) => ownerApi.delete(`/owner/invites/${id}`);

export const listAdmins = () => ownerApi.get<AdminAccount[]>("/owner/admins").then((r) => r.data);

export const revokeAdmin = (id: number) => ownerApi.delete(`/owner/admins/${id}`);

export { errorMessage } from "./userManagement";
