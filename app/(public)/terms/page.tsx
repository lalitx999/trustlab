import { importantNotice, serviceTermsThai } from '@/lib/service-terms';
export default function TermsPage() {
  return <main className="mx-auto max-w-4xl space-y-8 px-6 py-16"><header><h1 className="text-2xl font-bold">เงื่อนไขและข้อตกลงการให้บริการ</h1><p className="mt-2 text-lg">Terms and Conditions of Service</p></header><section lang="en"><h2 className="mb-4 text-xl font-semibold">IMPORTANT NOTICE</h2><ul className="list-disc space-y-5 pl-6 leading-relaxed">{importantNotice.map(text => <li key={text}>{text}</li>)}</ul></section><hr /><section lang="th"><h2 className="mb-4 text-xl font-semibold">ข้อความสำคัญ</h2><ul className="list-disc space-y-5 pl-6 leading-relaxed">{serviceTermsThai.map(text => <li key={text}>{text}</li>)}</ul></section></main>;
}
