import React, {useEffect,useState} from 'react';
import {freemiumEnabled} from '../firebaseConfig';
import {LegacyLoginPage} from './LegacyLoginPage';
import {homepageCopy} from '../utils/homepageExperiment';
import {landingStatisticsAllowed,setLandingStatisticsAllowed,trackLandingTotal} from '../services/landingTotals';
import {experiment,setExperimentConsent,trackExperiment,markLandingView} from '../services/experiment';
import {loginWithEmail,signupWithEmail,loginWithGoogle,sendPasswordReset} from '../services/firebase';
import {LeadershipExplainer} from './LeadershipExplainer';
import {PilotFeedback} from './PilotFeedback';
import {PublicPlans} from './PublicPlans';
import {PrivacyModal,ContactModal} from './LegalModals';
import {GoogleIcon} from './icons/GoogleIcon';
import type {PaidPlan} from '../functions/src/billingDomain';
const primary='inline-flex items-center justify-center rounded-xl bg-indigo-600 text-white px-6 py-3 font-semibold hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600';
const secondary='inline-flex items-center justify-center rounded-xl border border-gray-300 px-6 py-3 font-semibold hover:bg-gray-50';
function CommercialEntry() {
  const [path,setPath]=useState(location.pathname);
  const [state,setState]=useState(experiment);
  const [landingStats,setLandingStats]=useState(landingStatisticsAllowed);
  const [mode,setMode]=useState(location.pathname==='/signup'?'signup':location.pathname==='/reset-password'?'reset':'login');
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
  const [privacy,setPrivacy]=useState(false),[contact,setContact]=useState(false);
  const copy=homepageCopy[state.shownVariant];
  const account=['/login','/signup','/reset-password'].includes(path);
  useEffect(()=>{const pop=()=>{setPath(location.pathname);setMode(location.pathname==='/signup'?'signup':location.pathname==='/reset-password'?'reset':'login');};window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop);},[]);
  useEffect(()=>{if(!account){markLandingView();trackLandingTotal('visit');}},[account]);
  const navigate=(next:string)=>{history.pushState({},'',next+location.search);setPath(next);if(next==='/signup')void trackExperiment('registration_started');setMode(next==='/signup'?'signup':next==='/reset-password'?'reset':'login');setError('');setNotice('');window.scrollTo(0,0);};
  const choose=(plan?:PaidPlan)=>{if(!plan)trackLandingTotal('cta');try{if(plan)sessionStorage.setItem('skillBuilderPlan',plan);else sessionStorage.removeItem('skillBuilderPlan');}catch{}void trackExperiment(plan?'plan_selected':'primary_cta');void trackExperiment('registration_started');navigate('/signup');};
  const submit=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setError('');try{if(mode==='reset'){await sendPasswordReset(email);setNotice('Check your inbox for a password reset link.');}else if(mode==='signup'){await signupWithEmail(email,password);}else await loginWithEmail(email,password);}catch(e:any){setError(e.message || 'Please try again.');}finally{setBusy(false);}};
  const google=async()=>{setBusy(true);setError('');try{await loginWithGoogle();}catch(e:any){setError(e.message || 'Google sign-in could not be completed.');}finally{setBusy(false);}};
  return <div className="bg-white text-gray-900">
    <PrivacyModal isOpen={privacy} onClose={()=>setPrivacy(false)}/><ContactModal isOpen={contact} onClose={()=>setContact(false)}/>
    <header className="border-b border-gray-100"><nav aria-label="Public navigation" className="max-w-6xl mx-auto px-6 py-5 flex gap-4 items-center justify-between"><a href={'/'+location.search} onClick={e=>{e.preventDefault();navigate('/');}} className="font-bold tracking-tight">Leadership Skill Builder</a><button className="text-sm font-semibold underline underline-offset-4" onClick={()=>navigate(account?'/':'/login')}>{account?'Explore Skill Builder':'Log in'}</button></nav></header>
    {state.qa&&<aside className="max-w-6xl mx-auto px-6 pt-5 text-sm text-indigo-700">Preview {state.shownVariant.toUpperCase()}. Excluded from experiment results. <a className="underline ml-3" href="?variant=a">View A</a><a className="underline ml-3" href="?variant=b">View B</a></aside>}
    {account ? <main className="max-w-md mx-auto px-6 py-14 sm:py-20"><button onClick={()=>navigate('/')} className="text-sm text-gray-600 underline mb-8">Back to Skill Builder</button><h1 className="text-3xl font-bold tracking-tight">{mode==='signup'?'Create your account':mode==='reset'?'Reset your password':'Welcome back'}</h1><p className="text-gray-600 mt-3 mb-7">{mode==='signup'?'Start with one scenario and up to three relevant micro skills. No card required.':mode==='reset'?'We’ll send a reset link to your email address.':'Sign in to continue your learning.'}</p>
      <form onSubmit={submit} className="space-y-5"><div><label htmlFor="account-email" className="block text-sm font-semibold mb-2">Email address</label><input id="account-email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required className="border border-gray-300 rounded-xl p-3 w-full"/></div>{mode!=='reset'&&<div><label htmlFor="account-password" className="block text-sm font-semibold mb-2">{mode==='signup'?'Create a password':'Password'}</label><input id="account-password" type="password" autoComplete={mode==='signup'?'new-password':'current-password'} minLength={mode==='signup'?6:undefined} value={password} onChange={e=>setPassword(e.target.value)} required className="border border-gray-300 rounded-xl p-3 w-full"/></div>}{error&&<p role="alert" className="text-rose-700 text-sm">{error}</p>}{notice&&<p role="status" className="text-indigo-700 text-sm">{notice}</p>}<button disabled={busy} className={primary+' w-full disabled:opacity-50'}>{busy?'Please wait…':mode==='signup'?'Create account':mode==='reset'?'Send reset link':'Log in'}</button></form>
      {mode!=='reset'&&<><p className="text-center text-sm text-gray-500 my-5">or</p><button disabled={busy} onClick={()=>void google()} className={secondary+' w-full gap-3 disabled:opacity-50'}><GoogleIcon className="w-5 h-5"/>Continue with Google</button></>}
      <div className="flex flex-wrap gap-5 text-sm mt-7"><button className="underline" onClick={()=>navigate(mode==='signup'?'/login':'/signup')}>{mode==='signup'?'Already registered? Log in':'Create an account'}</button>{mode!=='reset'&&<button className="underline" onClick={()=>navigate('/reset-password')}>Forgot password?</button>}</div>
    </main> : <main>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-16 sm:pt-24 sm:pb-24"><p className="text-indigo-700 text-xs sm:text-sm font-bold uppercase tracking-widest">{copy.eyebrow}</p><h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight max-w-4xl mt-6">{copy.heading}</h1><p className="mt-7 text-xl sm:text-2xl leading-relaxed text-gray-600 max-w-3xl">{copy.detail}</p><div className="mt-9 flex flex-wrap gap-4"><button className={primary} onClick={()=>choose()}>Try a free scenario</button><a className={secondary} href="#how-it-works">See how it works</a></div><div className="max-w-3xl mt-10 text-gray-600 leading-relaxed space-y-4">{copy.supporting.map(t=><p key={t}>{t}</p>)}</div></section>
      <section className="bg-indigo-50 border-y border-indigo-100"><div className="max-w-6xl mx-auto px-6 py-14 sm:py-16"><div className="max-w-3xl"><h2 className="text-3xl font-bold tracking-tight">{copy.freeHeading}</h2><div className="mt-5 space-y-4 text-gray-700 leading-relaxed">{copy.freeCopy.map(t=><p key={t}>{t}</p>)}</div><p className="mt-5 font-semibold">No card required. Your free scenario choice is permanent.</p><p className="mt-2 text-sm text-gray-600">The micro skills are recommended from your scenario assessment. You can return to your scenario and repeat practice in your included skills.</p><button className={primary+' mt-7'} onClick={()=>choose()}>Try a free scenario</button></div></div></section>
      <section id="how-it-works" className="scroll-mt-8 max-w-6xl mx-auto px-6 py-16 sm:py-24"><h2 className="text-3xl sm:text-4xl font-bold tracking-tight max-w-3xl">{copy.benefitsHeading}</h2><LeadershipExplainer/><ol className="grid sm:grid-cols-2 gap-6 mt-10">{copy.stages.map(([title,text],i)=><li key={title} className="p-7 rounded-2xl border border-gray-200"><span className="text-indigo-600 font-bold text-sm">0{i+1}</span><h3 className="text-xl font-semibold mt-4">{title}</h3><p className="text-gray-600 leading-relaxed mt-3">{text}</p></li>)}</ol></section>
      <PilotFeedback/>
      <section className="bg-gray-50 border-y border-gray-100"><div className="max-w-6xl mx-auto px-6 py-16 sm:py-24"><h2 className="text-3xl sm:text-4xl font-bold tracking-tight">{copy.paidHeading}</h2><p className="text-gray-600 leading-relaxed mt-5 mb-10 max-w-3xl">{copy.paidCopy}</p><PublicPlans onPlan={choose}/></div></section>
      <section className="max-w-6xl mx-auto px-6 py-14 flex flex-wrap gap-6 items-center justify-between"><div><h2 className="text-xl font-semibold">Ready to put your judgement into practice?</h2><p className="mt-2 text-gray-600">Start free, or return to your account.</p></div><div className="flex flex-wrap gap-3"><button className={primary} onClick={()=>choose()}>Try a free scenario</button><button className={secondary} onClick={()=>navigate('/login')}>Log in</button></div></section>
    </main>}
    {!state.qa && state.consent===null && <aside aria-label="Optional journey analytics" className="border-t border-gray-200 bg-gray-50"><div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap items-center gap-4"><p className="text-sm text-gray-600 flex-1 min-w-56">May we link this visit to later learning milestones to improve these pages? We do not include assessment responses or coaching content.</p>{[true,false].map(allow=><button key={String(allow)} className="text-sm underline font-semibold" onClick={()=>{setExperimentConsent(allow);setState(experiment());setLandingStats(landingStatisticsAllowed());}}>{allow?'Allow analytics':'No thanks'}</button>)}</div></aside>}
    <footer className="max-w-6xl mx-auto px-6 py-7 flex flex-wrap gap-6 text-sm text-gray-500"><button className="underline" onClick={()=>setPrivacy(true)}>Privacy</button><button className="underline" onClick={()=>setContact(true)}>Contact</button>{!state.qa&&<button className="underline" onClick={()=>{setExperimentConsent(!state.consent);setState(experiment());setLandingStats(landingStatisticsAllowed());}}>{state.consent?'Turn off journey analytics':'Allow journey analytics'}</button>}
      {!state.qa&&<button className="underline" onClick={()=>{
        setLandingStatisticsAllowed(!landingStats);
        setLandingStats(!landingStats);
        if(!account && !landingStats)trackLandingTotal('visit');
      }}>{landingStats?'Turn off page statistics':'Allow page statistics'}</button>}
    </footer>
  </div>;
}
export const LoginPage:React.FC=()=>freemiumEnabled?<CommercialEntry/>:<LegacyLoginPage/>;
