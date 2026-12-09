import Link from 'next/link';
export const metadata = { title:'Diet' };
export default function Diet(){return <main className="shell diet" id="main"><div className="dietPanel"><p className="eyebrow"><i/> In development</p><h1>Fuel your <em>training.</em></h1><p>Diet will be the next part of Rep Library, starting with repeat meals and a simple look at your daily nutrition. No meal logging or nutrition data is stored yet.</p><Link className="primary" href="/">Back to training ↗</Link></div></main>}
