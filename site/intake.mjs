const aliases = {
  "Plumbing booking": "Book a service",
  "Customer feedback": "Feedback",
  "Service complaint": "Complaint",
  "Talent pool application": "Career interest",
  "Apprenticeship interest": "Career interest"
};
export const allowedRequestTypes = new Set([
  "Book a service","Request a quote","Request an assessment","Commercial enquiry",
  "RILL Care enquiry","General enquiry","Repair or emergency","Project or renovation",
  "RILL360 maintenance","Estate or commercial client","Partner enquiry","Career interest",
  "Feedback","Complaint","Ask a Plumber","Estate tenant fault report","Waitlist"
]);
export function normaliseRequestType(requestType, division) {
  if (division && division !== "Plumbing") return "Waitlist";
  const value = aliases[requestType] || requestType || "General enquiry";
  if (!allowedRequestTypes.has(value)) throw new Error("Unsupported RILL enquiry type: " + value);
  return value;
}
