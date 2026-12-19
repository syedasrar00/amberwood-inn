import {afterEach,expect,it,vi} from 'vitest';
const mocks=vi.hoisted(()=>({send:vi.fn(),insert:vi.fn()}));
vi.mock('server-only',()=>({}));
vi.mock('@/lib/supabase/server',()=>({privilegedClient:()=>({from:()=>({insert:mocks.insert})})}));
vi.mock('resend',()=>({Resend:class {emails={send:mocks.send};}}));
import {sendHotelEmail} from '../../src/lib/email';
afterEach(()=>{vi.unstubAllEnvs();vi.clearAllMocks()});
it('records transport failures without throwing after the enquiry was persisted',async()=>{
 vi.stubEnv('RESEND_API_KEY','test');
 vi.stubEnv('EMAIL_FROM','hotel@example.com');
 mocks.send.mockRejectedValueOnce(new Error('Transport error'));
 await expect(sendHotelEmail('acknowledgement','guest@example.com','Received','Saved',{reservation_id:'record'})).resolves.toBeUndefined();
 expect(mocks.insert).toHaveBeenCalledWith({reservation_id:'record',kind:'acknowledgement',status:'failed',provider_id:null});
});
it('leaves delivery unattempted when email configuration is missing',async()=>{
 vi.stubEnv('RESEND_API_KEY','');
 await sendHotelEmail('acknowledgement','guest@example.com','Received','Saved',{reservation_id:'record'});
 expect(mocks.send).not.toHaveBeenCalled();
 expect(mocks.insert).not.toHaveBeenCalled();
});

it('sends text and escaped HTML and records the provider ID on success',async()=>{
 vi.stubEnv('RESEND_API_KEY','test');
 vi.stubEnv('EMAIL_FROM','hotel@example.com');
 mocks.send.mockResolvedValueOnce({data:{id:'mail-123'},error:null});
 await sendHotelEmail('contact','team@example.com','New enquiry','Stay <request> & details',{contact_id:'record'});
 expect(mocks.send).toHaveBeenCalledWith({
  from:'hotel@example.com',to:'team@example.com',subject:'New enquiry',
  text:'Stay <request> & details',html:expect.stringContaining('Stay &lt;request&gt; &amp; details')
 },{idempotencyKey:'contact/record'});
 expect(mocks.insert).toHaveBeenCalledWith({contact_id:'record',kind:'contact',status:'sent',provider_id:'mail-123'});
});
