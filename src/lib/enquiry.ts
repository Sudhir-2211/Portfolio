export const projectTypes = ["Business website", "E-commerce development", "Website redesign", "Full-stack web app", "Admin dashboard", "Technical SEO", "Deployment & maintenance", "Other"] as const;
export const budgets = ["Under ₹25,000", "₹25,000–₹50,000", "₹50,000–₹1,00,000", "Over ₹1,00,000", "To be discussed"] as const;

export type Enquiry = {
  name: string; email: string; phone: string; company: string; projectType: string;
  budget: string; message: string; consent: boolean; website: string;
};
export type FieldErrors = Partial<Record<keyof Enquiry, string>>;
const hasInlineControl=(value:string)=>[...value].some(char=>char.charCodeAt(0)<32 || char.charCodeAt(0)===127);

export function validateEnquiry(input: unknown): { values: Enquiry; errors: FieldErrors } {
  const record = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const field = (key: keyof Enquiry) => typeof record[key] === "string" ? record[key].trim() : "";
  const values = {
    name: field("name"), email: field("email").toLowerCase(), phone: field("phone").replace(/[ ().-]/g,""), company: field("company"),
    projectType: field("projectType"), budget: field("budget"), message: field("message"),
    consent: record.consent === true, website: field("website"),
  };
  const errors: FieldErrors = {};
  if (values.name.length < 2 || values.name.length > 100) errors.name = "Enter a name between 2 and 100 characters.";
  if (values.email.length > 254 || hasInlineControl(values.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email address.";
  if (field("phone").length > 32 || !/^\+[1-9][0-9]{7,14}$/.test(values.phone)) errors.phone = "Enter a phone number with its country code, starting with +.";
  if (values.company.length > 120) errors.company = "Use 120 characters or fewer.";
  if (!projectTypes.some(type => type === values.projectType)) errors.projectType = "Choose a project type.";
  if (values.budget && !budgets.some(budget => budget === values.budget)) errors.budget = "Choose one of the listed options.";
  if (values.message.length < 20 || values.message.length > 2500) errors.message = "Enter a message between 20 and 2,500 characters.";
  if (!values.consent) errors.consent = "Confirm that I may use these details to reply.";
  if (values.message.includes("\u0000")) errors.message = "Remove invalid characters from the project details.";
  if (hasInlineControl(values.name)) errors.name = "Remove invalid characters from your name.";
  if (hasInlineControl(values.company)) errors.company = "Remove invalid characters from your company name.";
  return { values, errors };
}

