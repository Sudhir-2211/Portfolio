export const enquiryStatuses = ["new","contacted","ongoing","converted","closed"] as const;
export type EnquiryStatus = (typeof enquiryStatuses)[number];

export function isEnquiryStatus(value: unknown): value is EnquiryStatus {
  return enquiryStatuses.some(status=>status===value);
}

export const statusLabels: Record<EnquiryStatus,string> = {
  new:"New enquiries",contacted:"Contacted clients",ongoing:"Ongoing discussions",converted:"Converted clients",closed:"Closed enquiries",
};

export type AdminEnquirySummary = {
  id:string; client_name:string; email:string; phone:string; company:string | null;
  project_type:string; submitted_at:string; status:EnquiryStatus;
};

export type AdminEnquiry = AdminEnquirySummary & {
  budget:string | null; project_description:string; consent:boolean; internal_notes:string;
};

export type AdminEnquiryList = {
  counts:Record<"total" | EnquiryStatus,number>; matched:number; items:AdminEnquirySummary[];
};

export const enquiryPageSize=20;

