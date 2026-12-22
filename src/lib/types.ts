export type Stage = 'New Lead'|'Enriched'|'Qualified'|'Outreach'|'Engaged'|'Meeting Booked'|'Opportunity'|'Won'|'Lost';
export interface Company { id:string; name:string; website:string; industry:string; size:string; location:string; fundingStage:string; techStack:string[]; description:string; synthetic:boolean }
export interface Lead { id:string; name:string; email:string; title:string; companyId:string; source:string; stage:Stage; score:number|null; consent:boolean; createdAt:string; synthetic:boolean }
export interface Message { id:string; leadId:string; channel:'email'|'sms'; subject?:string; body:string; status:'draft'|'pending_approval'|'approved'|'sent'|'simulated'|'failed'; createdAt:string }
export interface Activity { id:string; leadId:string; type:string; detail:string; createdAt:string }
export interface Signal { id:string; companyId:string; type:string; detail:string; source:string; date:string; confidence:number }
export interface Meeting { id:string; leadId:string; title:string; startsAt:string; brief?:string }
export interface Integration { name:string; status:'Connected'|'Configuration Required'|'Authentication Expired'|'Failed'|'Test Mode'; envVar:string }
