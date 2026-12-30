export const enquiryTopics = ["general", "heritage"] as const;
export type EnquiryTopic = (typeof enquiryTopics)[number];

/** Any value other than a known topic is "general". */
export function toEnquiryTopic(value: unknown): EnquiryTopic {
  return enquiryTopics.find((t) => t === value) ?? "general";
}
