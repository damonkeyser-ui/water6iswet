// Read-only provider summaries. Never return credentials or raw provider responses.
const repo='damonkeyser-ui/water6iswet';
export function createServiceInsights(){
  let cached=null, pending=null, expires=0;
  async function json(url,options={}){
    const r=await fetch(url,{...options,signal:AbortSignal.timeout(7000)});
    if(!r.ok)throw Error('Provider returned '+r.status);
    return r.json();
  }
  const bearer=key=>({Authorization:'Bearer '+key});
  const result=(name,state,metrics={},detail='')=>({name,state,metrics,detail});
  async function github(){
    const headers={Accept:'application/vnd.github+json','User-Agent':'water6iswet-dashboard'};
    if(process.env.W6_GITHUB_READ_TOKEN)Object.assign(headers,bearer(process.env.W6_GITHUB_READ_TOKEN));
    const data=await json('https://api.github.com/repos/'+repo,{headers});
    return result('GitHub','available',{ 'Open issues / PRs':data.open_issues_count, Stars:data.stargazers_count, Forks:data.forks_count },'Public repository statistics');
  }
  async function cloudflare(){
    const token=process.env.CLOUDFLARE_API_TOKEN,account=process.env.CLOUDFLARE_ACCOUNT_ID,zone=process.env.CLOUDFLARE_ZONE_ID;
    if(!token||(!account&&!zone))return result('Cloudflare','not configured',{},'Set a scoped analytics token and account or zone ID.');
    const metrics={};
    if(account){
      const p=await json('https://api.cloudflare.com/client/v4/accounts/'+encodeURIComponent(account)+'/pages/projects/water6iswet',{headers:bearer(token)});
      if(!p.success)throw Error('Cloudflare API error');
      metrics['Latest deployment']=p.result?.latest_deployment?.latest_stage?.status||'Unknown';
    }
    if(zone){
      const end=new Date(),start=new Date(end-86400000);
      const query='query($zone:String!,$start:Date!,$end:Date!){viewer{zones(filter:{zoneTag:$zone}){httpRequests1dGroups(limit:2,filter:{date_geq:$start,date_leq:$end}){sum{requests bytes threats}}}}}';
      const d=await json('https://api.cloudflare.com/client/v4/graphql',{method:'POST',headers:{...bearer(token),'Content-Type':'application/json'},body:JSON.stringify({query,variables:{zone,start:start.toISOString().slice(0,10),end:end.toISOString().slice(0,10)}})});
      if(d.errors)throw Error('Cloudflare analytics unavailable');
      const rows=d.data?.viewer?.zones?.[0]?.httpRequests1dGroups||[];
      metrics['Zone requests · 2 calendar days']=rows.reduce((a,x)=>a+(x.sum?.requests||0),0);
      metrics['Threats · 2 calendar days']=rows.reduce((a,x)=>a+(x.sum?.threats||0),0);
    }
    return result('Cloudflare','available',metrics,zone?'Zone analytics':'Pages deployment status. Zone analytics requires a custom domain.');
  }
  async function stitch(){
    return result('Stitch','on hold',{},'Recurring payment integration is on hold.');
  }
  async function bird(){
    const key=process.env.BIRD_API_KEY,region=key?.match(/^bk_(us1|eu1)_/)?.[1];
    if(!key||!region)return result('Bird','not configured',{},'Requires a regional Bird key with email read access.');
    const d=await json('https://'+region+'.platform.bird.com/v1/email/stats/summary',{headers:bearer(key)});
    const metrics={};
    for(const [label,k] of [['Delivered','delivered'],['Bounced','bounced'],['Complaints','complained']])if(typeof d[k]==='number')metrics[label]=d[k];
    if(!Object.keys(metrics).length)return result('Bird','available',{},'Stats endpoint responded; check the provider dashboard for details.');
    return result('Bird','available',metrics,'Provider default reporting window.');
  }
  async function resend(){
    const key=process.env.RESEND_API_KEY;
    if(!key)return result('Resend','not configured',{},'Legacy email provider is not configured.');
    const d=await json('https://api.resend.com/emails?limit=100',{headers:bearer(key)});
    const rows=Array.isArray(d.data)?d.data:[],counts={};
    for(const row of rows){const status=String(row.last_event||'unknown');if(['delivered','bounced','complained','sent','delivery_delayed','failed','unknown'].includes(status))counts[status]=(counts[status]||0)+1;}
    return result('Resend','available',counts,'Latest up to 100 email records; requires read permission.');
  }
  async function snapshot(){
    if(cached&&Date.now()<expires)return cached;
    if(!pending)pending=Promise.all([['GitHub',github],['Cloudflare',cloudflare],['Stitch',stitch],['Bird',bird],['Resend',resend]].map(async ([name,fn])=>{
      try{return await fn()}catch{return result(name,'unavailable',{},'Check provider permissions or service availability.');}
    })).then(services=>{cached={updatedAt:Date.now(),services};expires=Date.now()+300000;return cached}).finally(()=>{pending=null});
    return pending;
  }
  // Lightweight connection checks for the in-app operations monitor.
  async function health(){
    async function resendHealth(){
      const key=process.env.RESEND_API_KEY;if(!key)return result('Resend','not configured');
      await json('https://api.resend.com/emails?limit=1',{headers:bearer(key)});
      return result('Resend','available');
    }
    return Promise.all([['GitHub',github],['Cloudflare',cloudflare],['Stitch',stitch],['Bird',bird],['Resend',resendHealth]].map(async([name,fn])=>{
      try{return await fn()}catch{return result(name,'unavailable');}
    }));
  }
  return {snapshot,health};
}
