// Bird transactional email. Credentials and sender configuration stay on the server.
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function emailConfigured(){
  return /^bk_(us1|eu1)_[A-Za-z0-9_-]+$/.test(process.env.BIRD_API_KEY||'') && !!process.env.AUTH_EMAIL_FROM;
}
export async function sendTransactionalEmail({to,subject,text,html}){
  if(!emailConfigured()||typeof to!=='string'||to.length>254||!emailPattern.test(to))
    throw Error('Email is not configured.');
  const key=process.env.BIRD_API_KEY;
  const region=key.split('_')[1];
  const response=await fetch('https://'+region+'.platform.bird.com/v1/email/messages',{
    method:'POST',redirect:'error',
    headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify({from:process.env.AUTH_EMAIL_FROM,to:[to],subject,category:'transactional',...(text?{text}:{}),...(html?{html}:{})}),
    signal:AbortSignal.timeout(10000)
  });
  if(!response.ok)throw Error('Email delivery is temporarily unavailable.');
}
