
import React,{useEffect,useMemo,useState} from 'react';
import {Routes,Route,Navigate,NavLink,useNavigate,useParams} from 'react-router-dom';
import {LayoutDashboard,Boxes,Users,SlidersHorizontal,Database,KeyRound,Activity,BrainCircuit,ChartNoAxesCombined,Terminal,BookOpen,Settings,LogOut,Plus,RefreshCw,Search,ChevronDown,Copy,Trash2,Play,ArrowUpRight,CheckCircle2,AlertCircle,Menu,X,Code2,Globe,Layers3} from 'lucide-react';
import {api,saveTokens,clearTokens,hasSession} from './api';

const cx=(...x)=>x.filter(Boolean).join(' ');

function App(){
 const [user,setUser]=useState(null);
 const [orgs,setOrgs]=useState([]);
 const [org,setOrg]=useState(null);
 const [apps,setApps]=useState([]);
 const [activeApp,setActiveApp]=useState(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [mobile,setMobile]=useState(false);
 const nav=useNavigate();

 const load=async()=>{
  try{
   const [me,a]=await Promise.all([
    api.get('/auth/me/'),
    api.get('/applications/')
   ]);
   setUser(me.data);
   setOrgs(me.data.organizations||[]);
   setOrg(me.data.organizations?.[0]||null);
   setApps(a.data||[]);
   setActiveApp(a.data?.[0]||null);
  }catch(e){
   clearTokens();
   setUser(null);
  }
 };

 useEffect(()=>{
  if(hasSession()) load();
 },[]);

 useEffect(()=>{
  if(user&&org) refreshApps();
 },[org?.id,user?.id]);

 const logout=async()=>{
  try{
   const refresh=sessionStorage.getItem('uprs_refresh');
   if(refresh) await api.post('/auth/logout/',{refresh});
  }catch{}
  clearTokens();
  setUser(null);
  setApps([]);
  setActiveApp(null);
  nav('/login');
 };

 const refreshApps=async()=>{
  const r=await api.get('/applications/',{
   params:org?{organization_id:org.id}:{}
  });
  setApps(r.data||[]);
  if(!r.data?.some(a=>a.id===activeApp?.id))
   setActiveApp(r.data?.[0]||null);
 };

 if(!user)
  return <Routes>
   <Route path="/register" element={
    <AuthPage mode="register" onSuccess={async d=>{
     saveTokens(d);
     await load();
     nav('/');
    }}/>
   }/>
   <Route path="*" element={
    <AuthPage mode="login" onSuccess={async d=>{
     saveTokens(d);
     await load();
     nav('/');
    }}/>
   }/>
  </Routes>;

 return (
  <div className="app-shell">
   <aside className={cx('sidebar',mobile&&'sidebar-open')}>
    <div className="brand">
     <div className="brand-mark"><BrainCircuit size={22}/></div>
     <div><b>UPRS</b><small>Developer Console</small></div>
     <button className="mobile-close" onClick={()=>setMobile(false)}>
      <X/>
     </button>
    </div>

    <div className="workspace">
     <span>WORKSPACE</span>
     <div className="org-switch">
      <div className="org-avatar">{(org?.name||'O').slice(0,1)}</div>
      <select value={org?.id||''} onChange={e=>
       setOrg(orgs.find(o=>String(o.id)===e.target.value))
      }>
       {orgs.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}
      </select>
      <ChevronDown size={14}/>
     </div>
    </div>

    <nav className="nav">
     <NavGroup title="OVERVIEW" items={[
      [LayoutDashboard,'Overview','/'],
      [Boxes,'Applications','/applications'],
      [Users,'Team members','/team']
     ]}/>

     <NavGroup title="APPLICATION" items={[
      [SlidersHorizontal,'Schema builder','/schemas'],
      [Database,'Content','/content'],
      [KeyRound,'API credentials','/keys'],
      [Activity,'Interactions','/interactions'],
      [BrainCircuit,'Recommendations','/recommendations'],
      [ChartNoAxesCombined,'Analytics','/analytics']
     ]}/>

     <NavGroup title="DEVELOPER TOOLS" items={[
      [Terminal,'API playground','/playground'],
      [BookOpen,'Documentation','/docs'],
      [Settings,'Settings','/settings']
     ]}/>
    </nav>

    <div className="sidebar-bottom">
     <div className="profile">
      <div className="avatar">
       {(user.name||user.email||'U').slice(0,1).toUpperCase()}
      </div>
      <div className="profile-info">
       <b>{user.name||'UPRS User'}</b>
       <small>{user.email}</small>
      </div>
      <button title="Sign out" onClick={logout}>
       <LogOut size={16}/>
      </button>
     </div>
    </div>
   </aside>

   <div className="main">
    <header className="topbar">
     <button className="mobile-menu" onClick={()=>setMobile(true)}>
      <Menu/>
     </button>
     <div className="breadcrumbs">
      Workspace <span>/</span> <b>UPRS Console</b>
     </div>
     <div className="top-actions">
      <span className="status-dot"/> All systems operational
      <button className="icon-btn" onClick={refreshApps}>
       <RefreshCw size={16}/>
      </button>
     </div>
    </header>

    <main className="page-wrap">
     <div className="page-context">
      <div>
       <div className="eyebrow">{org?.name||'YOUR WORKSPACE'}</div>
       <h1>Developer workspace</h1>
       <p>Manage applications, configure recommendations and monitor API activity.</p>
      </div>
      <button className="btn btn-primary" onClick={()=>nav('/applications')}>
       <Plus size={16}/> New application
      </button>
     </div>

     <Routes>
      <Route path="/" element={<Overview apps={apps} activeApp={activeApp} setActiveApp={setActiveApp}/>}/>
      <Route path="/applications" element={<Applications apps={apps} refresh={refreshApps} setActiveApp={setActiveApp} org={org}/>}/>
      <Route path="/team" element={<Team org={org}/>}/>
      <Route path="/schemas" element={<Schemas apps={apps} activeApp={activeApp}/>}/>
      <Route path="/content" element={<ContentPage apps={apps} activeApp={activeApp}/>}/>
      <Route path="/keys" element={<Keys apps={apps} activeApp={activeApp}/>}/>
      <Route path="/interactions" element={<Interactions apps={apps} activeApp={activeApp}/>}/>
      <Route path="/recommendations" element={<Recommendations apps={apps} activeApp={activeApp}/>}/>
      <Route path="/analytics" element={<Analytics apps={apps} activeApp={activeApp}/>}/>
      <Route path="/playground" element={<Playground apps={apps} activeApp={activeApp}/>}/>
      <Route path="/docs" element={<Docs/>}/>
      <Route path="/settings" element={<SettingsPage org={org}/>}/>
      <Route path="*" element={<Navigate to="/"/>}/>
     </Routes>

     <footer className="footer">
      UPRS V2 <span>·</span> Universal Recommendation System
      <span>·</span> Developer Preview
     </footer>
    </main>
   </div>
  </div>
 );
}

function NavGroup({title,items}){
 return (
  <div className="nav-group">
   <span>{title}</span>
   {items.map(([Icon,label,to])=>(
    <NavLink end={to==='/'} key={to} to={to}
     className={({isActive})=>cx('nav-link',isActive&&'active')}>
     <Icon size={17}/>{label}
    </NavLink>
   ))}
  </div>
 );
}

function AuthPage({mode,onSuccess}){
 const [form,setForm]=useState({
  name:'',email:'',password:'',organization_name:'',website:''
 });
 const [err,setErr]=useState('');
 const [loading,setLoading]=useState(false);
 const register=mode==='register';

 const submit=async e=>{
  e.preventDefault();
  setLoading(true);
  setErr('');
  try{
   let r;
   if(register) r=await api.post('/auth/register/',form);
   else r=await api.post('/auth/login/',{
    username:form.email,
    password:form.password
   });
   onSuccess(r.data);
  }catch(e){
   setErr(JSON.stringify(e.response?.data||{
    detail:'Unable to connect to UPRS API. Check backend URL and server.'
   }));
  }finally{
   setLoading(false);
  }
 };

 return (
  <div className="auth-screen">
   <div className="auth-art">
    <div className="auth-logo">
     <div className="brand-mark"><BrainCircuit/></div>
     <b>UPRS</b>
    </div>
    <div className="auth-copy">
     <span className="eyebrow light">UNIVERSAL RECOMMENDATION SYSTEM</span>
     <h1>One engine.<br/>Every experience.</h1>
     <p>Build personalized experiences across every website and application with one intelligent recommendation platform.</p>
     <div className="auth-pills">
      <span><Layers3 size={15}/> Multi-tenant</span>
      <span><Code2 size={15}/> API-first</span>
      <span><Activity size={15}/> Analytics</span>
     </div>
    </div>
    <div className="auth-art-foot">UPRS V2 · Developer platform</div>
   </div>

   <div className="auth-panel">
    <form className="auth-form" onSubmit={submit}>
     <div className="eyebrow">GET STARTED</div>
     <h2>{register?'Create your workspace':'Welcome back'}</h2>
     <p>{register?'Register your company and start building with UPRS.':'Sign in to manage your applications.'}</p>

     {register&&<>
      <Field label="Your name">
       <input required value={form.name}
        onChange={e=>setForm({...form,name:e.target.value})}
        placeholder="Full name"/>
      </Field>
      <Field label="Organization name">
       <input required value={form.organization_name}
        onChange={e=>setForm({...form,organization_name:e.target.value})}
        placeholder="Company or team name"/>
      </Field>
      <Field label="Website (optional)">
       <input value={form.website}
        onChange={e=>setForm({...form,website:e.target.value})}
        placeholder="https://example.com"/>
      </Field>
     </>}

     <Field label="Email address">
      <input required type="email" value={form.email}
       onChange={e=>setForm({...form,email:e.target.value})}
       placeholder="you@company.com"/>
     </Field>

     <Field label="Password">
      <input required type="password" minLength={register?10:1}
       value={form.password}
       onChange={e=>setForm({...form,password:e.target.value})}
       placeholder="••••••••••"/>
     </Field>

     {err&&<div className="alert error"><AlertCircle size={16}/>{err}</div>}

     <button className="btn btn-primary btn-full" disabled={loading}>
      {loading?'Please wait…':register?'Create account':'Sign in'}
     </button>

     <div className="auth-switch">
      {register?'Already have an account?':'New to UPRS?'}
      {' '}
      <a href={register?'/login':'/register'}>
       {register?'Sign in':'Create an account'}
      </a>
     </div>

     <small className="muted">
      Powerd by: {'UPRS-V2' || import.meta.env.VITE_UPRS_API_URL||'http://127.0.0.1:8000/api/v1'}
     </small>
    </form>
   </div>
  </div>
 );
}

function Field({label,children}){
 return <label className="field"><span>{label}</span>{children}</label>;
}

function PageTitle({title,desc,action}){
 return (
  <div className="section-heading">
   <div><h2>{title}</h2><p>{desc}</p></div>
   {action}
  </div>
 );
}

function SelectApp({apps,activeApp,setActiveApp}){
 return (
  <select className="select-app" value={activeApp?.id||''}
   onChange={e=>setActiveApp?.(apps.find(a=>String(a.id)===e.target.value))}>
   {apps.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
  </select>
 );
}

function Overview({apps,activeApp,setActiveApp}){
 const [data,setData]=useState(null);

 useEffect(()=>{
  if(activeApp)
   api.get(`/applications/${activeApp.id}/analytics/overview/`)
    .then(r=>setData(r.data))
    .catch(()=>setData(null));
 },[activeApp]);

 return (
  <>
   <div className="metric-grid">
    <Metric icon={Boxes} label="Applications" value={apps.length} note="Registered websites"/>
    <Metric icon={Database} label="Content items" value={data?.content_total??'—'} note={`${data?.content_active??0} active items`}/>
    <Metric icon={Users} label="End users" value={data?.end_users??'—'} note="Tracked application users"/>
    <Metric icon={Activity} label="Interactions" value={data?.interactions??'—'} note="Recorded events"/>
   </div>

   <div className="content-grid">
    <section className="panel span-2">
     <div className="panel-head">
      <div><h3>Your applications</h3><p>Manage each website independently.</p></div>
      <a href="/applications">View all <ArrowUpRight size={14}/></a>
     </div>

     {apps.length?
      <div className="app-list">
       {apps.map(a=>(
        <div className="app-row" key={a.id}>
         <div className="app-icon"><Globe size={19}/></div>
         <div className="app-main">
          <b>{a.name}</b>
          <small>{a.website_url||'No website URL'} · {a.industry}</small>
         </div>
         <span className={cx('pill',a.is_active?'green':'gray')}>
          {a.status||'active'}
         </span>
         <button className="text-btn" onClick={()=>setActiveApp(a)}>Select</button>
        </div>
       ))}
      </div>:
      <Empty title="No applications yet" desc="Register your first website or web application to get started."/>
     }
    </section>

    <section className="panel">
     <div className="panel-head">
      <div><h3>Application activity</h3><p>Selected application</p></div>
     </div>

     {activeApp?
      <>
       <div className="selected-app">
        <div className="app-icon large"><Globe/></div>
        <div><b>{activeApp.name}</b><small>{activeApp.website_url||'Website not set'}</small></div>
       </div>
       <div className="quick-stats">
        <div><span>Content</span><b>{data?.content_total??0}</b></div>
        <div><span>Users</span><b>{data?.end_users??0}</b></div>
        <div><span>Events</span><b>{data?.interactions??0}</b></div>
       </div>
      </>:
      <Empty title="Select an application"/>
     }
    </section>
   </div>
  </>
 );
}

function Metric({icon:Icon,label,value,note}){
 return (
  <div className="metric-card">
   <div className="metric-top">
    <span>{label}</span>
    <div className="metric-icon"><Icon size={18}/></div>
   </div>
   <strong>{value}</strong>
   <small>{note}</small>
  </div>
 );
}

function Empty({title,desc}){
 return (
  <div className="empty">
   <div className="empty-icon"><Database size={20}/></div>
   <b>{title}</b>
   {desc&&<p>{desc}</p>}
  </div>
 );
}

function Applications({apps,refresh,setActiveApp,org}){
 const [open,setOpen]=useState(false);
 const [form,setForm]=useState({
  name:'',website_url:'',industry:'ecommerce',description:''
 });
 const [key,setKey]=useState('');
 const [err,setErr]=useState('');

 const create=async e=>{
  e.preventDefault();
  try{
   const r=await api.post('/applications/',{
    ...form,organization_id:org?.id
   });
   setKey(r.data.api_key);
   setOpen(false);
   setForm({name:'',website_url:'',industry:'ecommerce',description:''});
   await refresh();
  }catch(e){
   setErr(JSON.stringify(e.response?.data||e.message));
  }
 };

 const update=async(a,action)=>{
  await api.post(`/applications/${a.id}/`,{action});
  await refresh();
 };

 return (
  <>
   <PageTitle title="Applications" desc="Register and manage the websites connected to your UPRS workspace."
    action={<button className="btn btn-primary" onClick={()=>setOpen(true)}><Plus size={16}/> Register application</button>}/>

   {err&&<div className="alert error">{err}</div>}

   {key&&
    <div className="alert success">
     <CheckCircle2 size={18}/>
     <div>
      <b>Application created. Copy your API key now.</b>
      <code>{key}</code>
      <button className="text-btn" onClick={()=>navigator.clipboard.writeText(key)}>
       <Copy size={14}/> Copy key
      </button>
      <button className="close-alert" onClick={()=>setKey('')}>×</button>
     </div>
    </div>
   }

   <div className="panel table-panel">
    <div className="table-head"><b>Registered applications</b><span>{apps.length} total</span></div>
    <div className="table-wrap">
     <table>
      <thead>
       <tr><th>APPLICATION</th><th>INDUSTRY</th><th>STATUS</th><th>CREATED</th><th>ACTIONS</th></tr>
      </thead>
      <tbody>
       {apps.map(a=>(
        <tr key={a.id}>
         <td><b>{a.name}</b><small>{a.website_url||'—'}</small></td>
         <td><span className="tag">{a.industry}</span></td>
         <td><span className={cx('pill',a.is_active?'green':'gray')}>{a.status||'active'}</span></td>
         <td>{new Date(a.created_at).toLocaleDateString()}</td>
         <td>
          <button className="text-btn" onClick={()=>setActiveApp(a)}>Use</button>
          <button className="text-btn" onClick={()=>update(a,a.is_active?'suspend':'activate')}>
           {a.is_active?'Suspend':'Activate'}
          </button>
         </td>
        </tr>
       ))}
      </tbody>
     </table>
    </div>
    {!apps.length&&<Empty title="No applications registered" desc="Use Register application to create your first client application."/>}
   </div>

   {open&&
    <Modal title="Register an application" close={()=>setOpen(false)}>
     <form onSubmit={create}>
      <Field label="Application name">
       <input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="My web application"/>
      </Field>
      <Field label="Website URL">
       <input type="url" value={form.website_url} onChange={e=>setForm({...form,website_url:e.target.value})} placeholder="https://example.com"/>
      </Field>
      <Field label="Industry">
       <select value={form.industry} onChange={e=>setForm({...form,industry:e.target.value})}>
        <option value="ecommerce">E-commerce</option>
        <option value="education">Education</option>
        <option value="entertainment">Entertainment</option>
        <option value="publishing">Blogging / Publishing</option>
        <option value="general">General</option>
       </select>
      </Field>
      <Field label="Description">
       <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
      </Field>
      <button className="btn btn-primary btn-full">Create application</button>
     </form>
    </Modal>
   }
  </>
 );
}

function Modal({title,close,children}){
 return (
  <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}>
   <div className="modal">
    <div className="modal-head">
     <h3>{title}</h3>
     <button onClick={close}><X size={18}/></button>
    </div>
    {children}
   </div>
  </div>
 );
}

function useAppData(apps,activeApp){
 const [app,setApp]=useState(activeApp||apps[0]||null);

 useEffect(()=>{
  if(activeApp) setApp(activeApp);
  else if(!app&&apps[0]) setApp(apps[0]);
 },[activeApp,apps]);

 return [app,setApp];
}

function Schemas({apps,activeApp}){
 const [app,setApp]=useAppData(apps,activeApp);
 const [templates,setTemplates]=useState([]);
 const [schemas,setSchemas]=useState([]);
 const [name,setName]=useState('Custom content schema');
 const [attrs,setAttrs]=useState([
  {key:'brand',label:'Brand',type:'text',required:false,searchable:true,weight:1}
 ]);
 const [msg,setMsg]=useState('');

 const load=()=>{
  if(app)
   Promise.all([
    api.get('/schema-templates/'),
    api.get(`/applications/${app.id}/schemas/`)
   ]).then(([t,s])=>{
    setTemplates(t.data);
    setSchemas(s.data);
   }).catch(e=>setMsg(JSON.stringify(e.response?.data||e.message)));
 };

 useEffect(()=>{
  load();
 },[app]);

 const add=()=>setAttrs([
  ...attrs,
  {key:`field_${attrs.length+1}`,label:'New field',type:'text',required:false,searchable:true,weight:1}
 ]);

 const save=async()=>{
  try{
   await api.post(`/applications/${app.id}/schemas/`,{
    name,definition:{attributes:attrs}
   });
   setMsg('New schema version saved. Publish it to make it active.');
   load();
  }catch(e){
   setMsg(JSON.stringify(e.response?.data||e.message));
  }
 };

 const publish=async id=>{
  await api.post(`/applications/${app.id}/schemas/${id}/publish/`);
  load();
 };

 const useTemplate=async key=>{
  const t=templates.find(x=>x.key===key);
  if(!t)return;
  setName(t.name);
  setAttrs(t.definition.attributes||[]);
 };

 return (
  <>
   <PageTitle title="Schema builder" desc="Combine industry templates with your own dynamic content attributes."
    action={<SelectApp apps={apps} activeApp={app} setActiveApp={setApp}/>}/>

   {msg&&<div className="alert info">{msg}</div>}

   <div className="content-grid">
    <section className="panel span-2">
     <div className="panel-head">
      <div><h3>Configure content attributes</h3><p>Define the metadata your application sends to UPRS.</p></div>
      <button className="btn btn-secondary" onClick={add}><Plus size={15}/> Add attribute</button>
     </div>

     <Field label="Schema name">
      <input value={name} onChange={e=>setName(e.target.value)}/>
     </Field>

     <div className="attribute-list">
      {attrs.map((a,i)=>(
       <div className="attribute-row" key={i}>
        <input value={a.key} onChange={e=>setAttrs(attrs.map((x,j)=>j===i?{...x,key:e.target.value}:x))} placeholder="key"/>
        <input value={a.label} onChange={e=>setAttrs(attrs.map((x,j)=>j===i?{...x,label:e.target.value}:x))} placeholder="Label"/>
        <select value={a.type} onChange={e=>setAttrs(attrs.map((x,j)=>j===i?{...x,type:e.target.value}:x))}>
         <option value="text">Text</option>
         <option value="number">Number</option>
         <option value="boolean">Boolean</option>
         <option value="date">Date</option>
         <option value="list">List</option>
        </select>
        <label className="check">
         <input type="checkbox" checked={a.required} onChange={e=>setAttrs(attrs.map((x,j)=>j===i?{...x,required:e.target.checked}:x))}/> Required
        </label>
        <label className="check">
         <input type="checkbox" checked={a.searchable} onChange={e=>setAttrs(attrs.map((x,j)=>j===i?{...x,searchable:e.target.checked}:x))}/> Searchable
        </label>
        <input className="weight-input" type="number" min="0" max="10" step="0.1" value={a.weight} onChange={e=>setAttrs(attrs.map((x,j)=>j===i?{...x,weight:Number(e.target.value)}:x))}/>
        <button className="icon-btn danger" onClick={()=>setAttrs(attrs.filter((_,j)=>j!==i))}><Trash2 size={15}/></button>
       </div>
      ))}
     </div>

     <button className="btn btn-primary" onClick={save}>Save new schema version</button>
    </section>

    <section className="panel">
     <h3>Start from a template</h3>
     <p className="muted">Choose a template, then customize its fields.</p>

     {templates.length?
      templates.map(t=>(
       <button className="template-option" key={t.key} onClick={()=>useTemplate(t.key)}>
        <div className="app-icon"><Layers3 size={17}/></div>
        <div><b>{t.name}</b><small>{t.industry}</small></div>
        <ArrowUpRight size={15}/>
       </button>
      )):
      <Empty title="No templates seeded" desc="Run the seed_demo_data command to load templates."/>
     }

     <div className="divider"/>
     <h3>Schema versions</h3>

     {schemas.map(s=>(
      <div className="version-row" key={s.id}>
       <div>
        <b>{s.name} · v{s.version}</b>
        <small>{s.attributes?.length||s.definition?.attributes?.length||0} attributes</small>
       </div>
       {s.is_active?
        <span className="pill green">Active</span>:
        <button className="text-btn" onClick={()=>publish(s.id)}>Publish</button>
       }
      </div>
     ))}
    </section>
   </div>
  </>
 );
}

function ContentPage({apps,activeApp}){
 const [app,setApp]=useAppData(apps,activeApp);
 const [items,setItems]=useState([]);
 const [activeSchema,setActiveSchema]=useState(null);
 const [metadataValues,setMetadataValues]=useState({});
 const [form,setForm]=useState({
  content_id:'',title:'',category:'',description:'',image_url:'',metadata:'{}'
 });
 const [msg,setMsg]=useState('');

 const schemaAttributes=activeSchema?.attributes?.length
  ? activeSchema.attributes
  : (activeSchema?.definition?.attributes||[]);

 const load=()=>{
  if(app)
   api.get(`/applications/${app.id}/content/`)
    .then(r=>setItems(r.data))
    .catch(e=>setMsg(JSON.stringify(e.response?.data||e.message)));
 };

 // Load the selected application's published schema for the manual-entry form only.
 useEffect(()=>{
  if(!app){setActiveSchema(null);return;}
  setActiveSchema(null);
  setMetadataValues({});
  api.get(`/applications/${app.id}/schemas/`)
   .then(r=>setActiveSchema(r.data.find(s=>s.is_active)||null))
   .catch(e=>setMsg(JSON.stringify(e.response?.data||e.message)));
 },[app]);

 // Keep the existing content catalogue loading behaviour unchanged.
 useEffect(()=>{
  load();
 },[app]);

 const setMetadataValue=(key,value)=>{
  setMetadataValues(current=>({...current,[key]:value}));
 };

 const buildMetadata=()=>{
  const metadata=JSON.parse(form.metadata||'{}');
  if(!metadata||Array.isArray(metadata)||typeof metadata!=='object'){
   throw new Error('Custom metadata must be a JSON object.');
  }
  schemaAttributes.forEach(attr=>{
   const key=attr.key;
   if(!key || !Object.prototype.hasOwnProperty.call(metadataValues,key))return;
   const raw=metadataValues[key];
   if(raw===''||raw===null||raw===undefined){
    delete metadata[key];
    return;
   }
   const type=attr.data_type||attr.type||'text';
   if(type==='number') metadata[key]=Number(raw);
   else if(type==='boolean') metadata[key]=Boolean(raw);
   else if(type==='list') metadata[key]=Array.isArray(raw)?raw:String(raw).split(',').map(v=>v.trim()).filter(Boolean);
   else metadata[key]=raw;
  });
  return metadata;
 };

 const save=async e=>{
  e.preventDefault();
  try{
   await api.post(`/applications/${app.id}/content/`,{
    ...form,metadata:buildMetadata()
   });
   setForm({content_id:'',title:'',category:'',description:'',image_url:'',metadata:'{}'});
   setMetadataValues({});
   setMsg('Content added successfully.');
   load();
  }catch(e){
   setMsg(JSON.stringify(e.response?.data||e.message));
  }
 };

 const remove=async id=>{
  await api.delete(`/applications/${app.id}/content/${encodeURIComponent(id)}/`);
  load();
 };

 const importCsv=async e=>{
  const file=e.target.files?.[0];
  if(!file)return;

  const fd=new FormData();
  fd.append('file',file);

  try{
   const r=await api.post(
    `/applications/${app.id}/content/import-csv/`,
    fd,
    {headers:{'Content-Type':'multipart/form-data'}}
   );
   setMsg(`Imported ${r.data.created} content records.`);
   load();
  }catch(err){
   setMsg(JSON.stringify(err.response?.data||err.message));
  }finally{
   e.target.value='';
  }
 };

 const renderSchemaField=attr=>{
  const key=attr.key;
  const label=attr.label||key;
  const type=attr.data_type||attr.type||'text';
  const value=metadataValues[key]??(type==='boolean'?false:'');
  const required=!!attr.required;
  return (
   <Field key={key} label={`${label}${required?' *':''}`}>
    {type==='boolean'?
     <label className="check">
      <input type="checkbox" checked={!!value} onChange={e=>setMetadataValue(key,e.target.checked)}/>
      {label}
     </label>:
     <input
      type={type==='number'?'number':type==='date'?'date':'text'}
      required={required}
      value={Array.isArray(value)?value.join(', '):value}
      onChange={e=>setMetadataValue(key,e.target.value)}
      placeholder={type==='list'?'Enter values separated by commas':`Enter ${label.toLowerCase()}`}
     />
    }
    {type==='list'&&<small className="muted">Enter multiple values separated by commas.</small>}
   </Field>
  );
 };

 return (
  <>
   <PageTitle title="Content management"
    desc="Manage the catalogue UPRS uses to generate recommendations."
    action={<SelectApp apps={apps} activeApp={app} setActiveApp={setApp}/>}/>

   {msg&&<div className="alert info">{msg}</div>}

   <div className="content-grid">
    <section className="panel">
     <h3>Add content</h3>
     <p className="muted">Enter the basic details, then fill in the fields configured for this application.</p>

     <form onSubmit={save}>
      <Field label="Content ID">
       <input required value={form.content_id} onChange={e=>setForm({...form,content_id:e.target.value})}/>
      </Field>

      <Field label="Title">
       <input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
      </Field>

      <Field label="Category">
       <input value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/>
      </Field>

      <Field label="Description">
       <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
      </Field>

      <Field label="Image URL">
       <input type="url" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})}/>
      </Field>

      {schemaAttributes.length>0?(
       <>
        <div className="divider"/>
        <h4>Additional fields for {app?.name||'this application'}</h4>
        <p className="muted">These fields come from the application's active Schema Builder configuration.</p>
        {schemaAttributes.map(renderSchemaField)}
        <details>
         <summary className="text-btn">Advanced: edit custom metadata JSON</summary>
         <Field label="Custom metadata (JSON)">
          <textarea rows="5" className="code-input" value={form.metadata} onChange={e=>setForm({...form,metadata:e.target.value})}/>
         </Field>
         <small className="muted">Values entered in the fields above take priority for matching schema keys.</small>
        </details>
       </>
      ):(
       <Field label="Custom metadata (JSON)">
        <textarea rows="5" className="code-input" value={form.metadata} onChange={e=>setForm({...form,metadata:e.target.value})}/>
       </Field>
      )}

      <button className="btn btn-primary btn-full">Add content</button>
     </form>
    </section>

    <section className="panel span-2">
     <div className="panel-head">
      <div>
       <h3>Content catalogue</h3>
       <p>{items.length} loaded records (up to 500)</p>
      </div>

      <div className="table-actions">
       <label className="btn btn-secondary upload-btn">
        Import CSV
        <input type="file" accept=".csv,text/csv" onChange={importCsv}/>
       </label>
       <button className="icon-btn" onClick={load}><RefreshCw size={16}/></button>
      </div>
     </div>

     {items.length?
      <div className="catalogue">
       {items.map(x=>(
        <div className="catalogue-row" key={x.content_id}>
         <div className="catalogue-thumb">
          {x.image_url?<img src={x.image_url}/>:<Database size={18}/>}
         </div>
         <div className="app-main">
          <b>{x.title}</b>
          <small>{x.content_id} · {x.category||'Uncategorized'}</small>
          <small className="metadata-preview">{JSON.stringify(x.metadata)}</small>
         </div>
         <span className={cx('pill',x.is_active?'green':'gray')}>
          {x.is_active?'Active':'Inactive'}
         </span>
         <button className="icon-btn danger" onClick={()=>remove(x.content_id)} title="Deactivate">
          <Trash2 size={15}/>
         </button>
        </div>
       ))}
      </div>:
      <Empty title="No content yet" desc="Add content records. Each item can include custom metadata matching your schema."/>
     }
    </section>
   </div>
  </>
 );
}

function Keys({apps,activeApp}){
 const [app,setApp]=useAppData(apps,activeApp);
 const [keys,setKeys]=useState([]);
 const [newKey,setNewKey]=useState('');
 const [label,setLabel]=useState('Website backend');
 const [msg,setMsg]=useState('');

 const load=()=>{
  if(app)
   api.get(`/applications/${app.id}/keys/`)
    .then(r=>setKeys(r.data))
    .catch(e=>setMsg(JSON.stringify(e.response?.data||e.message)));
 };

 useEffect(()=>{
  load();
 },[app]);

 const create=async()=>{
  try{
   const r=await api.post(`/applications/${app.id}/keys/`,{label});
   setNewKey(r.data.api_key);
   load();
  }catch(e){
   setMsg(JSON.stringify(e.response?.data||e.message));
  }
 };

 const revoke=async id=>{
  await api.delete(`/applications/${app.id}/keys/${id}/`);
  load();
 };

 return (
  <>
   <PageTitle title="API credentials"
    desc="Create, rotate and revoke credentials for your application servers."
    action={<SelectApp apps={apps} activeApp={app} setActiveApp={setApp}/>}/>

   {msg&&<div className="alert info">{msg}</div>}

   {newKey&&
    <div className="alert success">
     <CheckCircle2/>
     <div>
      <b>Copy this key now. It will not be shown again.</b>
      <code>{newKey}</code>
      <button className="text-btn" onClick={()=>navigator.clipboard.writeText(newKey)}>
       <Copy size={14}/> Copy
      </button>
     </div>
     <button className="close-alert" onClick={()=>setNewKey('')}>×</button>
    </div>
   }

   <div className="panel">
    <div className="panel-head">
     <div>
      <h3>Application keys</h3>
      <p>Keep secret keys on your server. Never put them in frontend JavaScript.</p>
     </div>
    </div>

    <div className="key-create">
     <Field label="Key label">
      <input value={label} onChange={e=>setLabel(e.target.value)}/>
     </Field>
     <button className="btn btn-primary" onClick={create}>
      <Plus size={15}/> Generate key
     </button>
    </div>

    {keys.map(k=>(
     <div className="key-row" key={k.id}>
      <div className="key-icon"><KeyRound size={18}/></div>
      <div className="app-main">
       <b>{k.label}</b>
       <small><code>{k.prefix}••••••••</code> · Created {new Date(k.created_at).toLocaleString()}</small>
       <small>{k.last_used_at?`Last used ${new Date(k.last_used_at).toLocaleString()}`:'Not used yet'}</small>
      </div>
      <span className={cx('pill',k.revoked_at?'gray':'green')}>
       {k.revoked_at?'Revoked':'Active'}
      </span>
      {!k.revoked_at&&
       <button className="text-btn danger-text" onClick={()=>revoke(k.id)}>Revoke</button>
      }
     </div>
    ))}
   </div>
  </>
 );
}

function Interactions({apps,activeApp}){
 const [app,setApp]=useAppData(apps,activeApp);
 const [rows,setRows]=useState([]);
 const [msg,setMsg]=useState('');

 const load=()=>{
  if(app)
   api.get(`/applications/${app.id}/interactions/`)
    .then(r=>setRows(r.data))
    .catch(e=>setMsg(e.message));
 };

 useEffect(()=>{
  load();
 },[app]);

 return (
  <>
   <PageTitle title="Interactions"
    desc="Inspect views, searches, likes and saves recorded by your application."
    action={<SelectApp apps={apps} activeApp={app} setActiveApp={setApp}/>}/>

   {msg&&<div className="alert info">{msg}</div>}

   <div className="panel table-panel">
    <div className="table-head">
     <b>Recent interactions</b><span>Latest 200 events</span>
    </div>
    <table>
     <thead>
      <tr><th>USER</th><th>CONTENT</th><th>EVENT</th><th>WEIGHT</th><th>TIME</th></tr>
     </thead>
     <tbody>
      {rows.map(x=>(
       <tr key={x.id}>
        <td>{x.user_id}</td>
        <td>{x.content_id}</td>
        <td><span className="tag">{x.event_type}</span></td>
        <td>{x.weight}</td>
        <td>{new Date(x.timestamp).toLocaleString()}</td>
       </tr>
      ))}
     </tbody>
    </table>
    {!rows.length&&<Empty title="No interactions recorded" desc="Connect a website and send events to see user activity here."/>}
   </div>
  </>
 );
}

function Recommendations({apps,activeApp}){
 const [app,setApp]=useAppData(apps,activeApp);
 const [strategy,setStrategy]=useState('personalized');
 const [userId,setUserId]=useState('demo-user-1');
 const [contentId,setContentId]=useState('');
 const [topK,setTopK]=useState(8);
 const [results,setResults]=useState(null);
 const [err,setErr]=useState('');

 const run=async()=>{
  try{
   const params={strategy,top_k:topK};
   if(strategy==='personalized') params.user_id=userId;
   if(strategy==='similar') params.content_id=contentId;
   if(strategy==='category') params.category=contentId;

   const r=await api.get(
    `/applications/${app.id}/recommendations/test/`,
    {params}
   );
   setResults(r.data);
   setErr('');
  }catch(e){
   setErr(JSON.stringify(e.response?.data||e.message));
  }
 };

 return (
  <>
   <PageTitle title="Recommendations"
    desc="Test recommendation strategies against your application's actual content and interaction history."
    action={<SelectApp apps={apps} activeApp={app} setActiveApp={setApp}/>}/>

   <div className="panel">
    <div className="recommend-form">
     <Field label="Strategy">
      <select value={strategy} onChange={e=>setStrategy(e.target.value)}>
       <option value="personalized">Personalized</option>
       <option value="similar">Similar content</option>
       <option value="popular">Popular</option>
       <option value="recent">Recent</option>
       <option value="category">Category</option>
      </select>
     </Field>

     {strategy==='personalized'&&
      <Field label="External user ID">
       <input value={userId} onChange={e=>setUserId(e.target.value)}/>
      </Field>
     }

     {strategy==='similar'&&
      <Field label="Content ID">
       <input value={contentId} onChange={e=>setContentId(e.target.value)}/>
      </Field>
     }

     {strategy==='category'&&
      <Field label="Category">
       <input value={contentId} onChange={e=>setContentId(e.target.value)} placeholder="Category name"/>
      </Field>
     }

     <Field label="Results">
      <input type="number" min="1" max="50" value={topK} onChange={e=>setTopK(Number(e.target.value))}/>
     </Field>

     <button className="btn btn-primary" onClick={run}>
      <Play size={15}/> Test recommendations
     </button>
    </div>

    {err&&<div className="alert error">{err}</div>}
   </div>

   {results&&
    <div className="panel result-panel">
     <div className="panel-head">
      <div>
       <h3>Recommendation results</h3>
       <p>Strategy returned: <b>{results.strategy}</b> · {results.count} items</p>
      </div>
      <span className="pill green">Live API response</span>
     </div>

     {results.results?.map((x,i)=>(
      <div className="result-row" key={x.content_id}>
       <span className="rank">{i+1}</span>
       <div className="app-main">
        <b>{x.title}</b>
        <small>{x.content_id} · {x.category}</small>
       </div>
       <b className="score">{Number(x.score||0).toFixed(4)}</b>
      </div>
     ))}
    </div>
   }
  </>
 );
}

function Analytics({apps,activeApp}){
 const [app,setApp]=useAppData(apps,activeApp);
 const [data,setData]=useState(null);

 useEffect(()=>{
  if(app)
   api.get(`/applications/${app.id}/analytics/overview/`)
    .then(r=>setData(r.data))
    .catch(()=>setData(null));
 },[app]);

 return (
  <>
   <PageTitle title="Analytics"
    desc="Monitor content, user activity and recommendation usage."
    action={<SelectApp apps={apps} activeApp={app} setActiveApp={setApp}/>}/>

   <div className="metric-grid">
    <Metric icon={Database} label="Total content" value={data?.content_total??'—'} note="All catalogue records"/>
    <Metric icon={CheckCircle2} label="Active content" value={data?.content_active??'—'} note="Eligible for recommendations"/>
    <Metric icon={Users} label="End users" value={data?.end_users??'—'} note="Distinct external IDs"/>
    <Metric icon={Activity} label="Interactions" value={data?.interactions??'—'} note="Total recorded events"/>
   </div>

   <div className="content-grid">
    <section className="panel">
     <h3>Events by type</h3>
     {data?.interactions_by_type?.length?
      data.interactions_by_type.map(x=>(
       <div className="bar-row" key={x.event_type}>
        <span>{x.event_type}</span>
        <div className="bar-track">
         <div className="bar-fill" style={{
          width:`${Math.max(4,x.total/Math.max(...data.interactions_by_type.map(y=>y.total))*100)}%`
         }}/>
        </div>
        <b>{x.total}</b>
       </div>
      )):
      <Empty title="No event data yet"/>
     }
    </section>

    <section className="panel">
     <h3>Top content</h3>
     {data?.top_content?.length?
      data.top_content.map((x,i)=>(
       <div className="version-row" key={x.content_id}>
        <span className="rank">{i+1}</span>
        <div className="app-main">
         <b>{x.title}</b>
         <small>{x.content_id}</small>
        </div>
        <b>{x.interaction_count}</b>
       </div>
      )):
      <Empty title="No popular content yet"/>
     }
    </section>
   </div>
  </>
 );
}

function Playground({apps,activeApp}){
 const [app,setApp]=useAppData(apps,activeApp);
 const [endpoint,setEndpoint]=useState('recommendations');
 const [params,setParams]=useState('{\n  "user_id": "demo-user-1",\n  "top_k": 8\n}');
 const [output,setOutput]=useState('');
 const [err,setErr]=useState('');

 const run=async()=>{
  try{
   const p=JSON.parse(params);
   let r;

   if(endpoint==='recommendations')
    r=await api.get(`/applications/${app.id}/recommendations/test/`,{
     params:{strategy:'personalized',...p}
    });
   else if(endpoint==='content')
    r=await api.get(`/applications/${app.id}/content/`);
   else
    r=await api.get(`/applications/${app.id}/analytics/overview/`);

   setOutput(JSON.stringify(r.data,null,2));
   setErr('');
  }catch(e){
   setErr(e.message);
   setOutput(JSON.stringify(e.response?.data||{},null,2));
  }
 };

 return (
  <>
   <PageTitle title="API Playground"
    desc="Run authenticated test requests against your selected application."
    action={<SelectApp apps={apps} activeApp={app} setActiveApp={setApp}/>}/>

   <div className="content-grid">
    <section className="panel">
     <h3>Request builder</h3>
     <Field label="Operation">
      <select value={endpoint} onChange={e=>setEndpoint(e.target.value)}>
       <option value="recommendations">Personalized recommendations</option>
       <option value="content">List content</option>
       <option value="analytics">Analytics overview</option>
      </select>
     </Field>

     <Field label="Parameters (JSON)">
      <textarea className="code-input" rows="9" value={params} onChange={e=>setParams(e.target.value)}/>
     </Field>

     <button className="btn btn-primary" onClick={run}>
      <Play size={15}/> Send request
     </button>
    </section>

    <section className="panel">
     <div className="panel-head">
      <h3>Response</h3>
      <button className="icon-btn" onClick={()=>navigator.clipboard.writeText(output)}>
       <Copy size={15}/>
      </button>
     </div>
     {err&&<div className="alert error">{err}</div>}
     <pre className="response-code">{output||'// Response will appear here.'}</pre>
    </section>
   </div>
  </>
 );
}

function Docs(){
 return (
  <>
   <PageTitle title="Documentation" desc="Integrate UPRS into your website backend."/>
   <div className="panel docs">
    <h3>Authentication</h3>
    <p>Send the application API key in the <code>X-API-Key</code> header from your server. Never expose it in browser JavaScript.</p>
    <pre>{`X-API-Key: urs_xxxxxxxx.your-secret`}</pre>

    <h3>Send content</h3>
    <pre>{`POST /api/v1/content/
{
  "content_id": "PRD001",
  "title": "Cotton Saree",
  "category": "Saree",
  "description": "Traditional cotton saree",
  "metadata": {"material":"Cotton","price":1200}
}`}</pre>

    <h3>Track an interaction</h3>
    <pre>{`POST /api/v1/events/
{ "user_id":"USER101", "content_id":"PRD001", "event_type":"view" }`}</pre>

    <h3>Request recommendations</h3>
    <pre>{`GET /api/v1/recommendations/?user_id=USER101&top_k=8`}</pre>

    <p>
     Interactive API documentation:
     {' '}
     <a href="http://127.0.0.1:8000/api/docs/" target="_blank" rel="noreferrer">Swagger UI</a>
     {' · '}
     <a href="http://127.0.0.1:8000/api/redoc/" target="_blank" rel="noreferrer">ReDoc</a>
    </p>
   </div>
  </>
 );
}

function SettingsPage({org}){
 const [form,setForm]=useState({
  name:org?.name||'',
  website:org?.website||'',
  description:org?.description||''
 });
 const [msg,setMsg]=useState('');

 useEffect(()=>{
  setForm({
   name:org?.name||'',
   website:org?.website||'',
   description:org?.description||''
  });
 },[org]);

 const save=async e=>{
  e.preventDefault();
  try{
   await api.patch(`/organizations/${org.id}/`,form);
   setMsg('Organization settings saved.');
  }catch(e){
   setMsg(JSON.stringify(e.response?.data||e.message));
  }
 };

 return (
  <>
   <PageTitle title="Workspace settings" desc="Manage your organization profile."/>
   <div className="panel narrow">
    <form onSubmit={save}>
     <Field label="Organization name">
      <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
     </Field>
     <Field label="Website">
      <input value={form.website} onChange={e=>setForm({...form,website:e.target.value})}/>
     </Field>
     <Field label="Description">
      <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
     </Field>
     <button className="btn btn-primary">Save settings</button>
     {msg&&<p className="muted">{msg}</p>}
    </form>
   </div>
  </>
 );
}

function Team({org}){
 const [members,setMembers]=useState([]);
 const [email,setEmail]=useState('');
 const [role,setRole]=useState('developer');
 const [msg,setMsg]=useState('');

 const load=()=>{
  if(org)
   api.get(`/organizations/${org.id}/members/`)
    .then(r=>setMembers(r.data))
    .catch(e=>setMsg(JSON.stringify(e.response?.data||e.message)));
 };

 // FIX: Prevent the Axios Promise from being used as an effect cleanup.
 useEffect(()=>{
  load();
 },[org]);

 const invite=async e=>{
  e.preventDefault();
  try{
   const r=await api.post(`/organizations/${org.id}/invitations/`,{
    email,role
   });
   setMsg(`Invitation created. Copy token: ${r.data.invitation_token}`);
   setEmail('');
  }catch(e){
   setMsg(JSON.stringify(e.response?.data||e.message));
  }
 };

 return (
  <>
   <PageTitle title="Team members" desc="Invite colleagues and manage workspace roles."/>

   <div className="content-grid">
    <section className="panel">
     <h3>Invite a member</h3>
     <form onSubmit={invite}>
      <Field label="Email">
       <input required type="email" value={email} onChange={e=>setEmail(e.target.value)}/>
      </Field>
      <Field label="Role">
       <select value={role} onChange={e=>setRole(e.target.value)}>
        <option value="developer">Developer</option>
        <option value="viewer">Viewer</option>
        <option value="admin">Admin</option>
       </select>
      </Field>
      <button className="btn btn-primary">Create invitation</button>
     </form>

     {msg&&<div className="alert info">{msg}</div>}
     <p className="muted">
      Email delivery requires SMTP configuration. The current endpoint returns a one-time invitation token for development/testing.
     </p>
    </section>

    <section className="panel">
     <h3>Members</h3>

     {members.map(m=>(
      <div className="version-row" key={m.id}>
       <div className="avatar">
        {(m.name||m.email).slice(0,1).toUpperCase()}
       </div>

       <div className="app-main">
        <b>{m.name||m.email}</b>
        <small>{m.email}</small>
       </div>

       <select className="role-select" value={m.role}
        onChange={async e=>{
         try{
          await api.patch(`/organizations/${org.id}/members/${m.id}/`,{
           role:e.target.value
          });
          load();
         }catch(err){
          setMsg(JSON.stringify(err.response?.data||err.message));
         }
        }}>
        <option value="admin">Admin</option>
        <option value="developer">Developer</option>
        <option value="viewer">Viewer</option>
       </select>

       <button className="icon-btn danger" title="Remove member"
        onClick={async()=>{
         if(!confirm(`Remove ${m.email} from this workspace?`))return;
         try{
          await api.delete(`/organizations/${org.id}/members/${m.id}/`);
          load();
         }catch(err){
          setMsg(JSON.stringify(err.response?.data||err.message));
         }
        }}>
        <Trash2 size={15}/>
       </button>
      </div>
     ))}
    </section>
   </div>
  </>
 );
}

export default App;
