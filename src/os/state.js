import {useEffect,useState} from 'react'
export function usePageVisible(){const[visible,setVisible]=useState(!document.hidden);useEffect(()=>{const update=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[]);return visible}
export function readLocal(key,fallback){try{return localStorage.getItem(key)??fallback}catch{return fallback}}
export function writeLocal(key,value){try{localStorage.setItem(key,String(value));return true}catch{return false}}
