// Resolve only live sessions belonging to an existing account.
export function resolveSessionUser(req,db,now=Date.now()){
  const header=req.headers.authorization||'';
  const token=header.startsWith('Bearer ')?header.slice(7):req.headers['x-session-token'];
  if(typeof token!=='string'||!token||!Object.hasOwn(db.sessions,token))return null;
  const session=db.sessions[token];
  if(!session||!Number.isFinite(session.expiresAt)||session.expiresAt<=now){
    delete db.sessions[token];return null;
  }
  return db.users.find(user=>user.id===session.userId)||null;
}
