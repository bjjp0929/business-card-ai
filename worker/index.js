import { DurableObject } from "cloudflare:workers";
import handler, { UsageBudget } from "./handler.js";

export default handler;

export class AiBudget extends DurableObject {
  constructor(context, env) {
    super(context, env);
    this.budget = new UsageBudget(context.storage.sql);
  }

  fetch(request) {
    return this.budget.fetch(request);
  }
}
