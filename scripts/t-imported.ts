import { getPayload } from "payload";
import config from "../src/payload/payload.config";
const p = await getPayload({ config });
const r = await p.find({ collection: "imported-items", where: { and: [ { visibility: { equals: "public" } }, { moderationState: { equals: "approved" } }, { isEvent: { equals: false } }, { source: { in: [2] } } ] }, limit: 3, depth: 0, pagination: false });
console.log("docs", r.docs.length, r.totalDocs);
