export type Prediction={classId:number;label:string;name:string;confidence:number;symptoms:string;prevention:string};
export type Result={model:string;benchmarkAccuracy:number;prediction:Prediction;alternatives:Prediction[];uncertain:boolean;warning:string};
export type Scan=Result & {id:string;date:string};
export async function predict(file:File,model:string):Promise<Result>{
 const data=new FormData();data.append('image',file);data.append('model',model);
 const res=await fetch(`${import.meta.env.VITE_API_URL||''}/api/predict`,{method:'POST',body:data});
 const body=await res.json();if(!res.ok)throw new Error(body.error||'Prediction failed');return body;
}
