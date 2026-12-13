import axios from 'axios';
const base=('https://uprs-v2-backend.onrender.com/api/v1'||import.meta.env.VITE_UPRS_API_URL||'http://127.0.0.1:8000/api/v1').replace(/\/$/,'');
export const api=axios.create({baseURL:base,headers:{'Content-Type':'application/json'}});
api.interceptors.request.use(
    config=>{
        const token=sessionStorage.getItem('uprs_access');
        if(token)config.headers.Authorization=`Bearer ${token}`;
        return config;
    }
);
api.interceptors.response.use(
    r=>r,async error=>{
    const original=error.config;
    if(error.response?.status===401&&original&&!original._retry&&sessionStorage.getItem('uprs_refresh'))
        {
            original._retry=true;
            try{
                const r=await axios.post(`${base}/auth/token/refresh/`,{refresh:sessionStorage.getItem('uprs_refresh')});
                sessionStorage.setItem('uprs_access',r.data.access);
                if(r.data.refresh)sessionStorage.setItem('uprs_refresh',r.data.refresh);
                original.headers.Authorization=`Bearer ${r.data.access}`;
                return api(original);
            }catch{sessionStorage.clear();}
        }return Promise.reject(error);
    }
);
export const saveTokens=data=>{sessionStorage.setItem('uprs_access',data.access);
    if(data.refresh)sessionStorage.setItem('uprs_refresh',data.refresh);
};
export const clearTokens=()=>{
    sessionStorage.removeItem('uprs_access');sessionStorage.removeItem('uprs_refresh');
};
export const hasSession=()=>!!sessionStorage.getItem('uprs_access');
