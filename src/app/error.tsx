'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <main className="wrap section"><h1 className="text-6xl">This page could not load.</h1><button className="button dark" onClick={reset}>Try again</button></main>;}

