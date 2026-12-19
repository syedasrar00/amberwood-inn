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

