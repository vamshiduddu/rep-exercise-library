import type {Metadata} from 'next';
import Link from 'next/link';
import './styles.css';

export const metadata:Metadata={title:{default:'Rep Library — Train with intent.',template:'%s | Rep Library'},description:'A visual exercise library for identifying and organizing your gym movements.'};

export default function Layout({children}:{children:React.ReactNode}) {
return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><header className="top"><div className="shell topInner"><Link href="/" className="brand"><span className="logo" aria-hidden="true">↗</span><span>REP<span className="brandLight"> LIBRARY</span></span></Link><nav aria-label="Product"><Link href="/">Training</Link><Link href="/diet">Diet <span className="soon">SOON</span></Link></nav></div></header>{children}<footer className="shell footer"><div className="brand"><span className="logo mini" aria-hidden="true">↗</span> REP LIBRARY</div><span>Reference, not a workout prescription. Your notes stay on this device.</span></footer></body></html>
}
