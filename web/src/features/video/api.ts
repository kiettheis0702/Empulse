import {useQuery} from '@tanstack/react-query'
import {api} from '../../shared/api'

export interface Version {
 id:string
 name:string
 kind:string
 duration:number
 width:number
 height:number
 size_mb:number|null
 updated:number|null
 url:string
 poster:string|null
 srt:string|null
}
export const stamp=(x:Version)=>x.id+":"+x.updated
export const labels={done:'Đã xong',draft:'Bản nháp',todo:'Chưa dựng'}
export interface Video {
 key:string
 title:string
 channel:string
 slug:string|null
 status:keyof typeof labels
 building:boolean
 aspect:string|null
 updated:number|null
 versions:Version[]
}
interface Library {
 items: Video[]
 refreshing:boolean
 error:string|null
}
export function useLibrary(){
 return useQuery({queryKey:['videos-library'],queryFn:()=>api<Library>('videos-library')})
}

const pad=(n:number)=>String(n).padStart(2,'0')
export function clock(seconds:number){
 const total=Math.round(seconds)
 return Math.floor(total/60)+':'+pad(total%60)
}
export function date(updated:number|null){
 if(updated===null)return '—'
 const d=new Date(updated*1000)
 return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()+' '+pad(d.getHours())+':'+pad(d.getMinutes())
}
