import type {Metadata} from 'next';
import Link from 'next/link';
import './styles.css';
import { ProductNav } from './product-nav';
import { PwaRuntime } from './pwa-runtime';

export const metadata:Metadata={appleWebApp:{capable:true,title:'Rep Library',statusBarStyle:'default'},icons:{apple:'/pwa/apple-touch-icon.png'},title:{default:'Rep Library — Train with intent.',template:'%s | Rep Library'},description:'A visual exercise library for identifying and organizing your gym movements.'};

export const viewport = { themeColor: '#151311' };

export default function Layout({children}:{children:React.ReactNode}) {
return <html lang="en"><body><PwaRuntime /><a className="skip" href="#main">Skip to content</a><header className="top"><div className="shell topInner"><Link href="/" className="brand"><span className="logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="68%" height="68%" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 15v-6m3 8V7m12 10V7m3 8v-6M6 12h12"/></svg></span><span>REP<span className="brandLight"> LIBRARY</span></span></Link><ProductNav /></div></header>{children}<footer className="shell footer"><div className="brand"><span className="logo mini" aria-hidden="true"><svg viewBox="0 0 24 24" width="68%" height="68%" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 15v-6m3 8V7m12 10V7m3 8v-6M6 12h12"/></svg></span> REP LIBRARY</div><span>Training reference, not a prescription. Your logs stay in this browser.</span></footer></body></html>
}
