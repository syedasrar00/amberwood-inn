'use client';
import {Bar,BarChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
export function Trends({data}:{data:{month:string;enquiries:number}[]}){return <div style={{width:'100%',height:250}} role="img" aria-label={'Monthly enquiries: '+data.map(row=>row.month+' '+row.enquiries).join(', ')}><ResponsiveContainer><BarChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="enquiries" fill="#385340"/></BarChart></ResponsiveContainer></div>;}

